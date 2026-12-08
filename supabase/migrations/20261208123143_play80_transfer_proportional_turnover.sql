-- Nonredeemable virtual points only. Owner-approved separation of transfers and simulated removal eligibility.
-- No changes to existing balances or past rows' amounts; additive accounting fields preserve original source multipliers.
alter table private.play80_turnover_items
 add column transferred_out bigint not null default 0 check(transferred_out>=0 and transferred_out<=released_used),
 add column transfer_relief bigint not null default 0 check(transfer_relief>=0 and transfer_relief<=completed);
alter table private.play80_player_transfers
 add column sender_turnover_reduction bigint not null default 0 check(sender_turnover_reduction>=0),
 add column sender_turnover_allocations jsonb not null default '[]'::jsonb check(jsonb_typeof(sender_turnover_allocations)='array');
create function private.play80_transfer_relief(p_outstanding bigint,p_principal bigint,p_send bigint)
returns bigint language sql immutable strict set search_path='' as $$
 select case when p_principal>0 and p_send between 0 and p_principal and p_outstanding>=0
 then floor(p_outstanding::numeric*p_send/p_principal)::bigint else null end
$$;
revoke all on function private.play80_transfer_relief(bigint,bigint,bigint) from public,anon,authenticated;
-- Unapproved provisional credit is not transferable. Withdrawal turnover is deliberately not consulted.
create function private.play80_transferable_coins(p_user uuid) returns bigint
language sql stable set search_path='' as $$
 select case when exists(select 1 from public.demo_wallet_requests q where q.user_id=p_user and q.instant_credited and q.status='pending')
 then 0::bigint else greatest(0,w.balance-w.held_balance) end
 from public.demo_wallets w where w.user_id=p_user
$$;
revoke all on function private.play80_transferable_coins(uuid) from public,anon,authenticated;
do $$
begin
 if private.play80_transfer_relief(1500,500,250)<>750
 or private.play80_transfer_relief(500,500,250)<>250
 or private.play80_transfer_relief(150000,30000,1000)<>5000
 or private.play80_transfer_relief(901,500,250)<>450
 or private.play80_transfer_relief(901,500,500)<>901
 or private.play80_transfer_relief(0,500,250)<>0 then
 raise exception 'Transfer proportional arithmetic regression';end if;
end $$;
create or replace function public.play80_player_transfer_directory(p_search text default '',p_after text default '') returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); enabled boolean; result jsonb; cursor_name text; term text:=lower(btrim(coalesce(p_search,'')));
begin
 if not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 select c.enabled and coalesce((select s.withdrawal_guard_enabled from private.play80_turnover_settings s where s.singleton),false)
 into enabled from private.play80_player_transfer_config c where c.singleton;
 if not coalesce(enabled,false) then return jsonb_build_object('enabled',false,'players','[]'::jsonb,'available',0); end if;
 if length(term)>24 or length(coalesce(p_after,''))>24 then raise exception 'Invalid search'; end if;
 with page as (
 select p.username from public.profiles p join public.demo_wallets w on w.user_id=p.id
 where p.id<>actor and p.username is not null and p.username<>'' and private.play80_is_transfer_player(p.id)
 and left(lower(p.username),length(term))=term and lower(p.username)>lower(coalesce(p_after,''))
 order by lower(p.username) limit 31
 ), first_page as (select username from page order by lower(username) limit 30)
 select coalesce(jsonb_agg(username order by lower(username)),'[]'::jsonb),
 case when (select count(*) from page)>30 then (array_agg(username order by lower(username) desc))[1] end
 into result,cursor_name from first_page;
 return jsonb_build_object('enabled',true,'players',result,'next_after',cursor_name,'available',coalesce(private.play80_transferable_coins(actor),0));
end $$;
revoke all on function public.play80_player_transfer_directory(text,text) from public,anon;
grant execute on function public.play80_player_transfer_directory(text,text) to authenticated;


create or replace function public.play80_transfer_player_coins(p_pin text,p_recipient text,p_amount bigint,p_operation uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid; sender_name text; target_name text;
 a_after bigint; b_after bigint; old_op private.play80_player_transfers%rowtype;
 item record; remaining bigint; take_coins bigint; relief bigint; total_relief bigint:=0;
 a_held bigint; release_room bigint; allocations jsonb:='[]'::jsonb;
begin
 if not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 if p_operation is null or p_amount is null or p_amount not between 1 and 1000000
 or p_recipient is null or length(btrim(p_recipient)) not between 1 and 24 then raise exception 'Invalid transfer'; end if;
 if not exists(select 1 from private.play80_player_transfer_config where singleton and enabled)
 or not exists(select 1 from private.play80_turnover_settings where singleton and withdrawal_guard_enabled)
 then return jsonb_build_object('ok',false,'code','disabled'); end if;
 select id,username into target,target_name from public.profiles where lower(username)=lower(btrim(p_recipient));
 select username into sender_name from public.profiles where id=actor;
 if target is null or target=actor or sender_name is null or not private.play80_is_transfer_player(target)
 then raise exception 'Verified other player required'; end if;
 -- Return, do not raise on incorrect PIN, so the existing server lockout persists.
 if not private.play80_check_login_pin(p_pin) then return jsonb_build_object('ok',false,'code','pin'); end if;
 perform 1 from public.demo_wallets where user_id in(actor,target) order by user_id for update;
 select * into old_op from private.play80_player_transfers where operation_id=p_operation;
 if found then
  if (old_op.sender_id,old_op.recipient_id,old_op.amount) is distinct from (actor,target,p_amount)
  then raise exception 'Operation mismatch'; end if;
  return jsonb_build_object('ok',true,'duplicate',true,'amount',p_amount,'turnover',p_amount*3,'sender_turnover_reduction',old_op.sender_turnover_reduction);
 end if;
 if not private.play80_is_transfer_player(target) or not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 if p_amount>coalesce(private.play80_transferable_coins(actor),0) then raise exception 'Insufficient transferable coins'; end if;
 select balance-p_amount,held_balance into a_after,a_held from public.demo_wallets where user_id=actor and balance-held_balance>=p_amount;
 select balance+p_amount into b_after from public.demo_wallets where user_id=target and balance<=9007199254740991-p_amount;
 if a_after is null or b_after is null then raise exception 'Wallet unavailable'; end if;
 insert into private.play80_player_transfers(operation_id,sender_id,recipient_id,sender_username,recipient_username,amount,sender_after,recipient_after)
 values(p_operation,actor,target,sender_name,target_name,p_amount,a_after,b_after) on conflict do nothing;
 if not found then raise exception 'Operation already used'; end if;
 -- Newest unfinished sources first. Keep original principal and multiplier intact,
 -- credit proportional remaining turnover, and audit transfer relief separately from wins.
 remaining:=p_amount;
 for item in select source,source_key,coins-released_used as available,required-completed as outstanding
 from private.play80_turnover_items
 where user_id=actor and voided_at is null and completed<required and released_used<coins
 order by created_at desc,source_key desc,source desc for update loop
  take_coins:=least(remaining,item.available);
  relief:=private.play80_transfer_relief(item.outstanding,item.available,take_coins);
  update private.play80_turnover_items
   set released_used=released_used+take_coins,transferred_out=transferred_out+take_coins,
       completed=completed+relief,transfer_relief=transfer_relief+relief
   where source=item.source and source_key=item.source_key and user_id=actor;
  total_relief:=total_relief+relief;
  allocations:=allocations||jsonb_build_array(jsonb_build_object('source',item.source,'source_key',item.source_key,'coins',take_coins,'turnover_reduction',relief));
  remaining:=remaining-take_coins; exit when remaining=0;
 end loop;
 -- Preserve released principal reserved for a pending removal. Other unheld
 -- nonredeemable points remain transferable even without a tracked source.
 release_room:=greatest(0,private.play80_released_coins(actor)-a_held);
 if remaining>0 and release_room>0 then
  for item in select source,source_key,coins-released_used as available from private.play80_turnover_items
   where user_id=actor and voided_at is null and completed=required and released_used<coins
   order by created_at desc,source_key desc,source desc for update loop
   take_coins:=least(remaining,item.available,release_room);
   update private.play80_turnover_items set released_used=released_used+take_coins,transferred_out=transferred_out+take_coins
    where source=item.source and source_key=item.source_key and user_id=actor;
   allocations:=allocations||jsonb_build_array(jsonb_build_object('source',item.source,'source_key',item.source_key,'coins',take_coins,'turnover_reduction',0));
   remaining:=remaining-take_coins;release_room:=release_room-take_coins;
   exit when remaining=0 or release_room=0;
  end loop;
 end if;
 update private.play80_player_transfers set sender_turnover_reduction=total_relief,
  sender_turnover_allocations=allocations where operation_id=p_operation;
 update public.demo_wallets set balance=a_after,updated_at=now() where user_id=actor;
 update public.demo_wallets set balance=b_after,updated_at=now() where user_id=target;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(actor,'player_transfer_sent',-p_amount,a_after,'player-transfer-out:'||p_operation::text,'Nonredeemable virtual coins sent'),
 (target,'player_transfer_received',p_amount,b_after,'player-transfer-in:'||p_operation::text,'Nonredeemable virtual coins received');
 insert into public.demo_wallet_ledger(user_id,delta,balance_after,reason)
 values(actor,-p_amount,a_after,'demo_adjustment'),(target,p_amount,b_after,'demo_adjustment');
 perform private.play80_record_turnover(target,'player_transfer',p_operation::text,p_amount);
 return jsonb_build_object('ok',true,'duplicate',false,'amount',p_amount,'turnover',p_amount*3,'sender_turnover_reduction',total_relief);
end $$;
revoke all on function public.play80_transfer_player_coins(text,text,bigint,uuid) from public,anon;
grant execute on function public.play80_transfer_player_coins(text,text,bigint,uuid) to authenticated;


-- Show net obligation and actual play progress rather than representing transfer relief as wins.
-- Existing internal withdrawal and win functions retain their effective completed/required comparison.
create or replace function public.play80_my_turnover() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'withdrawal_guard_enabled',(select withdrawal_guard_enabled from private.play80_turnover_settings where singleton),
 'withdrawable_coins',coalesce(private.play80_withdrawable_coins(auth.uid()),0),
 'items',coalesce(jsonb_agg(jsonb_build_object('source',source,'coins',coins,'required',required,'completed',completed,'created_at',created_at)
 order by created_at desc,source_key desc,source desc),'[]'::jsonb))
 from (
 select source,source_key,coins-transferred_out as coins,required-transfer_relief as required,completed-transfer_relief as completed,created_at
 from private.play80_turnover_items where user_id=auth.uid() and completed<required and voided_at is null
 union all
 select 'legacy',user_id::text,required,required,completed,'-infinity'::timestamptz
 from public.turnover_records where user_id=auth.uid() and completed<required and closed_at is null
 ) pending
$$;
revoke all on function public.play80_my_turnover() from public,anon;
grant execute on function public.play80_my_turnover() to authenticated;
