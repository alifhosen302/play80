-- Player-to-player nonredeemable virtual points only. Staged off pending regression and release review.
create table private.play80_player_transfer_config (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into private.play80_player_transfer_config(singleton,enabled) values(true,false);
alter table private.play80_player_transfer_config enable row level security;
revoke all on private.play80_player_transfer_config from public,anon,authenticated;

create table private.play80_player_transfers (
 operation_id uuid primary key,
 sender_id uuid not null references auth.users(id),
 recipient_id uuid not null references auth.users(id),
 sender_username text not null,
 recipient_username text not null,
 amount bigint not null check(amount between 1 and 1000000),
 sender_after bigint not null check(sender_after>=0),
 recipient_after bigint not null check(recipient_after>=0),
 created_at timestamptz not null default clock_timestamp(),
 check(sender_id<>recipient_id)
);
create index play80_player_transfer_sender_idx on private.play80_player_transfers(sender_id,created_at desc);
create index play80_player_transfer_recipient_idx on private.play80_player_transfers(recipient_id,created_at desc);
alter table private.play80_player_transfers enable row level security;
revoke all on private.play80_player_transfers from public,anon,authenticated;

-- Existing generated required expression gives all non-deposit sources 3x.
alter table private.play80_turnover_items drop constraint play80_turnover_items_source_check,
 add constraint play80_turnover_items_source_check check(source in ('deposit','first_deposit_bonus','daily_bonus','referral_bonus','player_transfer'));

create function private.play80_is_transfer_player(p_user uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u where u.id=p_user and u.email_confirmed_at is not null
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
 and coalesce(u.raw_app_meta_data->>'role','player')='player');
$$;
revoke all on function private.play80_is_transfer_player(uuid) from public,anon,authenticated;

create function public.play80_player_transfer_directory(p_search text default '',p_after text default '') returns jsonb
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
 return jsonb_build_object('enabled',true,'players',result,'next_after',cursor_name,'available',coalesce(private.play80_withdrawable_coins(actor),0));
end $$;
revoke all on function public.play80_player_transfer_directory(text,text) from public,anon;
grant execute on function public.play80_player_transfer_directory(text,text) to authenticated;

create function public.play80_player_transfer_history() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result jsonb;
begin
 if not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('direction',case when t.sender_id=actor then 'sent' else 'received' end,
 'username',case when t.sender_id=actor then t.recipient_username else t.sender_username end,
 'amount',t.amount,'created_at',t.created_at) order by t.created_at desc),'[]'::jsonb)
 into result from (select * from private.play80_player_transfers
 where sender_id=actor or recipient_id=actor order by created_at desc,operation_id limit 25) t;
 return result;
end $$;
revoke all on function public.play80_player_transfer_history() from public,anon;
grant execute on function public.play80_player_transfer_history() to authenticated;

create function public.play80_transfer_player_coins(p_pin text,p_recipient text,p_amount bigint,p_operation uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid; sender_name text; target_name text;
 a_after bigint; b_after bigint; old_op private.play80_player_transfers%rowtype;
 item record; remaining bigint; take_coins bigint;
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
  return jsonb_build_object('ok',true,'duplicate',true,'amount',p_amount);
 end if;
 if not private.play80_is_transfer_player(target) or not private.play80_is_transfer_player(actor) then raise exception 'Verified player required'; end if;
 if p_amount>coalesce(private.play80_withdrawable_coins(actor),0) then raise exception 'Insufficient transferable coins'; end if;
 select balance-p_amount into a_after from public.demo_wallets where user_id=actor and balance-held_balance>=p_amount;
 select balance+p_amount into b_after from public.demo_wallets where user_id=target and balance<=9007199254740991-p_amount;
 if a_after is null or b_after is null then raise exception 'Wallet unavailable'; end if;
 insert into private.play80_player_transfers(operation_id,sender_id,recipient_id,sender_username,recipient_username,amount,sender_after,recipient_after)
 values(p_operation,actor,target,sender_name,target_name,p_amount,a_after,b_after) on conflict do nothing;
 if not found then raise exception 'Operation already used'; end if;
 -- Consume only eligible released coins, preventing transfer from laundering locked bonus points.
 remaining:=p_amount;
 for item in select source,source_key,coins-released_used as available from private.play80_turnover_items
 where user_id=actor and voided_at is null and completed=required and released_used<coins
 order by created_at desc,source_key desc,source desc for update loop
  take_coins:=least(remaining,item.available);
  update private.play80_turnover_items set released_used=released_used+take_coins where source=item.source and source_key=item.source_key;
  remaining:=remaining-take_coins; exit when remaining=0;
 end loop;
 update public.demo_wallets set balance=a_after,updated_at=now() where user_id=actor;
 update public.demo_wallets set balance=b_after,updated_at=now() where user_id=target;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(actor,'player_transfer_sent',-p_amount,a_after,'player-transfer-out:'||p_operation::text,'Nonredeemable virtual coins sent'),
 (target,'player_transfer_received',p_amount,b_after,'player-transfer-in:'||p_operation::text,'Nonredeemable virtual coins received');
 insert into public.demo_wallet_ledger(user_id,delta,balance_after,reason)
 values(actor,-p_amount,a_after,'demo_adjustment'),(target,p_amount,b_after,'demo_adjustment');
 perform private.play80_record_turnover(target,'player_transfer',p_operation::text,p_amount);
 return jsonb_build_object('ok',true,'duplicate',false,'amount',p_amount,'turnover',p_amount*3);
end $$;
revoke all on function public.play80_transfer_player_coins(text,text,bigint,uuid) from public,anon;
grant execute on function public.play80_transfer_player_coins(text,text,bigint,uuid) to authenticated;

-- Protect new transfer items even if the general demo-removal toggle is later disabled.
-- Existing guard still owns normal request handling and released-coins consumption.
create function private.play80_transfer_turnover_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare held bigint;
begin
 if new.request_kind<>'demo_debit' then return new; end if;
 if not exists(select 1 from private.play80_turnover_items where user_id=new.user_id and source='player_transfer' and voided_at is null and completed<required) then return new; end if;
 select held_balance into held from public.demo_wallets where user_id=new.user_id for update;
 if tg_op='INSERT' and new.status='pending' and new.amount>coalesce(private.play80_withdrawable_coins(new.user_id),0)
 then raise exception 'PLAY80_TURNOVER_PENDING';
 elsif tg_op='UPDATE' and old.status='pending' and new.status='approved'
 and private.play80_released_coins(new.user_id)<new.amount+held
 then raise exception 'PLAY80_TURNOVER_PENDING'; end if;
 return new;
end $$;
revoke all on function private.play80_transfer_turnover_guard() from public,anon,authenticated;
create trigger play80_player_transfer_removal_guard before insert or update of status on public.demo_wallet_requests
for each row execute function private.play80_transfer_turnover_guard();
