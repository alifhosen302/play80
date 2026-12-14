-- Jilli v1, nonredeemable virtual points only. Preserve prior games and ledger.
create table private.play80_jilli_v1_rounds (
 user_id uuid not null references auth.users(id) on delete cascade,
 round_id uuid not null,
 stake bigint not null check (stake in (1,5,10,20,50,100,1000)),
 symbol integer not null check (symbol between -1 and 7),
 created_at timestamptz not null default now(),
 primary key(user_id,round_id)
);
alter table private.play80_jilli_v1_rounds enable row level security;
revoke all on private.play80_jilli_v1_rounds from public, anon, authenticated;

create function public.play80_jilli_v1(p_user uuid,p_round_id uuid,p_stake bigint,p_check boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();
 w public.demo_wallets%rowtype;
 r private.play80_jilli_v1_rounds%rowtype;
 payout bigint;
 k text;
begin
 if u is null or u is distinct from p_user or not exists (
  select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
   and (banned_until is null or banned_until<=now())
   and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')
 ) then raise exception 'Verified player required'; end if;
 if p_round_id is null or p_check is null or p_stake is null or p_stake not in (1,5,10,20,50,100,1000)
 then raise exception 'Invalid Jilli request'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.play80_jilli_v1_rounds where user_id=u and round_id=p_round_id;
 if found then
  if r.stake<>p_stake then raise exception 'Round stake mismatch'; end if;
 else
  if p_check then return jsonb_build_object('status','unknown'); end if;
  if w.balance-w.held_balance<p_stake then
   return jsonb_build_object('status','insufficient','balance',w.balance-w.held_balance);
  end if;
  -- One independent draw per accepted round. All eight winning symbols are equiprobable.
  r.symbol:=case when private.play80_demo_uniform(5)=0 then private.play80_demo_uniform(8) else -1 end;
  insert into private.play80_jilli_v1_rounds(user_id,round_id,stake,symbol) values(u,p_round_id,p_stake,r.symbol);
  payout:=p_stake*case when r.symbol=7 then 5 when r.symbol>=0 then 2 else 0 end;
  update public.demo_wallets set balance=balance-p_stake+payout,updated_at=now()
   where user_id=u returning * into w;
  k:='jilli-v1:'||u||':'||p_round_id;
  insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_entry',-p_stake,w.balance-payout,'demo-arcade-entry:'||k,'Jilli virtual entry');
  if payout>0 then
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
    values(u,'demo_arcade_win',payout,w.balance,'demo-arcade-result:'||k,'Jilli virtual result');
  end if;
 end if;
 return jsonb_build_object('status','ok','id',p_round_id,'symbol',r.symbol,'stake',p_stake,
  'reward',p_stake*case when r.symbol=7 then 5 when r.symbol>=0 then 2 else 0 end,'balance',w.balance-w.held_balance);
end $$;
revoke all on function public.play80_jilli_v1(uuid,uuid,bigint,boolean) from public, anon, authenticated;
grant execute on function public.play80_jilli_v1(uuid,uuid,bigint,boolean) to authenticated;
