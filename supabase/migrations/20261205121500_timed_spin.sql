-- The wallet's spendable balance is balance minus held_balance. Reserve on bet,
-- then consume the reservation and post the award together when the wheel lands.
create table private.spin_time_live(
 user_id uuid primary key references auth.users(id) on delete cascade,
 id uuid not null, closes timestamptz not null, stake integer not null default 0,
 sector integer not null check(sector between 0 and 9), reward bigint not null default 0,
 settled boolean not null default false
);
alter table private.spin_time_live enable row level security;
revoke all on private.spin_time_live from public,anon,authenticated;
create index spin_time_pending on private.spin_time_live(closes) where stake>0 and not settled;
create function private.spin_time_draw(u uuid,p_amount integer)
returns table(sector integer,reward bigint) language plpgsql set search_path='' as $$
declare bag private.spin_time_blocks%rowtype; sample integer; idx integer; payout bigint;
begin
 select * into bag from private.spin_time_blocks where user_id=u;
 if not found or bag.bombs+bag.fives+bag.singles=0 then
   bag.bombs:=60; bag.fives:=5; bag.singles:=35;
 end if;
 sample:=private.play80_demo_uniform(bag.bombs+bag.fives+bag.singles);
 if sample<bag.bombs then
   bag.bombs:=bag.bombs-1; idx:=(array[0,3,6,9])[1+private.play80_demo_uniform(4)]; payout:=0;
 elsif sample<bag.bombs+bag.fives then
   bag.fives:=bag.fives-1; idx:=(array[1,4,7])[1+private.play80_demo_uniform(3)]; payout:=5*p_amount;
 else
   bag.singles:=bag.singles-1; idx:=(array[2,5,8])[1+private.play80_demo_uniform(3)]; payout:=p_amount;
 end if;
 insert into private.spin_time_blocks values(u,bag.bombs,bag.fives,bag.singles)
 on conflict(user_id) do update set bombs=excluded.bombs,fives=excluded.fives,singles=excluded.singles;

 return query select idx,payout;
end $$;
revoke all on function private.spin_time_draw(uuid,integer) from public,anon,authenticated;

create function private.spin_time_finish(u uuid) returns void language plpgsql security definer set search_path='' as $$
declare r private.spin_time_live%rowtype; ending bigint;
begin
 perform 1 from public.demo_wallets where user_id=u for update;
 select * into r from private.spin_time_live where user_id=u for update;
 if not found or r.settled or clock_timestamp()<r.closes+interval '4.5 seconds' then return; end if;
 if r.stake>0 then
   update public.demo_wallets set held_balance=held_balance-r.stake,balance=balance-r.stake+r.reward,updated_at=clock_timestamp()
     where user_id=u and held_balance>=r.stake returning balance-held_balance into strict ending;
   insert into private.play80_demo_spin_rounds(user_id,round_id,stake,sector,reward) values(u,r.id,r.stake,r.sector,r.reward);
   if r.reward>0 then
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,case when r.reward>r.stake then 'demo_spin_win' else 'demo_spin_return' end,r.reward,ending,'demo-spin-result:'||u||':'||r.id,'Spin Time landing');
   end if;
 end if;
 update private.spin_time_live set settled=true where user_id=u;
end $$;
revoke all on function private.spin_time_finish(uuid) from public,anon,authenticated;

create function public.play80_timed_spin(p_action text default 'read',p_round uuid default null,p_stake integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r private.spin_time_live%rowtype; w public.demo_wallets%rowtype;
 t timestamptz; idx integer; pay bigint; phase text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and
 (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')) then raise exception 'Sign in required'; end if;
 if p_action is null or p_action not in ('read','bet','next') then raise exception 'Invalid action'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.spin_time_finish(u);
 select * into r from private.spin_time_live where user_id=u;
 t:=clock_timestamp();
 if (r.id is null and p_action='read') or (p_action='next' and r.settled and p_round=r.id) then
   insert into private.spin_time_live(user_id,id,closes,sector)
   values(u,gen_random_uuid(),t+interval '6 seconds',private.play80_demo_uniform(10))
   on conflict(user_id) do update set id=excluded.id,closes=excluded.closes,sector=excluded.sector,stake=0,reward=0,settled=false returning * into r;
 end if;
 if p_action='bet' then
   if p_round is distinct from r.id or r.id is null or p_stake is null or p_stake not in(1,5,50,1000) then raise exception 'এই বেট গ্রহণ করা যায়নি'; end if;
   if r.stake>0 then
     if r.stake<>p_stake then raise exception 'এই রাউন্ডে বেট দেওয়া হয়েছে'; end if;
   else
     if t>=r.closes then raise exception 'বেটের সময় শেষ'; end if;
     if w.balance-w.held_balance<p_stake then raise exception 'পর্যাপ্ত কয়েন নেই'; end if;
     select d.sector,d.reward into idx,pay from private.spin_time_draw(u,p_stake) d;
     update private.spin_time_live set stake=p_stake,sector=idx,reward=pay where user_id=u returning * into r;
     update public.demo_wallets set held_balance=held_balance+p_stake,updated_at=t where user_id=u;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_spin_entry',-p_stake,w.balance-w.held_balance-p_stake,'demo-spin-entry:'||u||':'||r.id,'Spin Time bet');
   end if;
 end if;
 select * into strict w from public.demo_wallets where user_id=u;
 phase:=case when r.settled then 'result' when t>=r.closes then 'spin' else 'bet' end;
 return jsonb_build_object('id',r.id,'phase',phase,'stake',r.stake,'balance',w.balance-w.held_balance,
 'ms',greatest(0,extract(epoch from ((case when phase='spin' then r.closes+interval '4.5 seconds' else r.closes end)-t))*1000),
 'sector',case when phase<>'bet' then r.sector end,'reward',case when r.settled then r.reward end);
end $$;
revoke all on function public.play80_timed_spin(text,uuid,integer) from public,anon;
grant execute on function public.play80_timed_spin(text,uuid,integer) to authenticated;
do $$begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
   perform cron.schedule('play80-spin-time-settle','* * * * *',
   'select private.spin_time_finish(user_id) from private.spin_time_live where stake>0 and not settled and closes<=clock_timestamp()-interval ''4.5 seconds'' order by user_id');
 end if;
end $$;
