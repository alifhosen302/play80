create table private.spin_time_blocks(
 user_id uuid primary key references auth.users(id) on delete cascade,
 bombs integer not null check(bombs between 0 and 60),
 fives integer not null check(fives between 0 and 5),
 singles integer not null check(singles between 0 and 35)
);
alter table private.spin_time_blocks enable row level security;
revoke all on private.spin_time_blocks from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.play80_demo_spin(p_round_id uuid, p_stake bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid();
declare r private.play80_demo_spin_rounds%rowtype;
declare w public.demo_wallets%rowtype;
declare bag private.spin_time_blocks%rowtype;
declare sample integer; declare idx integer; declare payout bigint; declare ending_balance bigint;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
  and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr')) then
   raise exception 'Verified demo player login required';
 end if;
 if p_round_id is null or p_stake is null or p_stake not in (1,5,50,1000) then raise exception 'Invalid demo spin'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.play80_demo_spin_rounds where user_id=u and round_id=p_round_id;
 if found then
   if r.stake<>p_stake then raise exception 'Round stake mismatch'; end if;
   return jsonb_build_object('sector',r.sector,'reward',r.reward,'stake',r.stake,'balance',w.balance-w.held_balance);
 end if;
 if w.balance-w.held_balance<p_stake then raise exception 'পর্যাপ্ত ব্যবহারযোগ্য ডেমো কয়েন নেই।'; end if;
 -- Wallet row lock serializes draws for this player; retries already returned above.
 select * into bag from private.spin_time_blocks where user_id=u;
 if not found or bag.bombs+bag.fives+bag.singles=0 then
   bag.bombs:=60; bag.fives:=5; bag.singles:=35;
 end if;
 sample:=private.play80_demo_uniform(bag.bombs+bag.fives+bag.singles);
 if sample<bag.bombs then
   bag.bombs:=bag.bombs-1; idx:=(array[0,3,6,9])[1+private.play80_demo_uniform(4)]; payout:=0;
 elsif sample<bag.bombs+bag.fives then
   bag.fives:=bag.fives-1; idx:=(array[1,4,7])[1+private.play80_demo_uniform(3)]; payout:=5*p_stake;
 else
   bag.singles:=bag.singles-1; idx:=(array[2,5,8])[1+private.play80_demo_uniform(3)]; payout:=p_stake;
 end if;
 insert into private.spin_time_blocks values(u,bag.bombs,bag.fives,bag.singles)
 on conflict(user_id) do update set bombs=excluded.bombs,fives=excluded.fives,singles=excluded.singles;
 insert into private.play80_demo_spin_rounds(user_id,round_id,stake,sector,reward) values(u,p_round_id,p_stake,idx,payout);
 -- One balance update prevents a temporary zero balance from closing turnover on a winning round.
 update public.demo_wallets set balance=balance-p_stake+payout,updated_at=now() where user_id=u returning balance into ending_balance;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(u,'demo_spin_entry',-p_stake,w.balance-p_stake,'demo-spin-entry:'||u||':'||p_round_id,'Virtual demo spin stake');
 if payout>0 then
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,case when payout>p_stake then 'demo_spin_win' else 'demo_spin_return' end,payout,ending_balance,'demo-spin-result:'||u||':'||p_round_id,'Virtual demo spin result');
 end if;
 return jsonb_build_object('sector',idx,'reward',payout,'stake',p_stake,'balance',ending_balance-w.held_balance);
end $function$
;
