create table private.plinko_blocks(
 user_id uuid primary key references auth.users(id) on delete cascade,
 remaining integer[] not null
);
create table private.plinko_plays(
 user_id uuid not null references auth.users(id), id uuid not null,
 stake bigint not null check(stake between 1 and 1000000),
 slot integer not null check(slot between 0 and 14), reward bigint not null,
 ready_at timestamptz not null, paid boolean not null default false,
 primary key(user_id,id)
);
alter table private.plinko_blocks enable row level security;
alter table private.plinko_plays enable row level security;
revoke all on private.plinko_blocks,private.plinko_plays from public,anon,authenticated;
create unique index plinko_one_unfinished on private.plinko_plays(user_id) where not paid;
create index plinko_due on private.plinko_plays(ready_at) where not paid;

create function private.play80_plinko_finish(u uuid) returns void
language plpgsql security definer set search_path='' as $$
declare r private.plinko_plays%rowtype; b bigint;
begin
 perform 1 from public.demo_wallets where user_id=u for update;
 select * into r from private.plinko_plays where user_id=u and not paid;
 if not found or clock_timestamp()<r.ready_at then return; end if;
 if r.reward>0 then
   update public.demo_wallets set balance=balance+r.reward,updated_at=clock_timestamp() where user_id=u returning balance into strict b;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_win',r.reward,b,'demo-arcade-result:plinko:'||r.id,'Plinko payout');
 end if;
 update private.plinko_plays set paid=true where user_id=u and id=r.id;
end $$;
revoke all on function private.play80_plinko_finish(uuid) from public,anon,authenticated;

create function public.play80_plinko_play(p_id uuid default null,p_stake bigint default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r private.plinko_plays%rowtype; w public.demo_wallets%rowtype;
 counts integer[]; total integer; sample integer; band integer; slots integer[];
 multipliers constant integer[]:=array[5,2,0,1,2,0,1,5,1,0,2,1,0,2,5];
 s integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
   and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_plinko_finish(u);
 select * into strict w from public.demo_wallets where user_id=u;
 if p_id is not null then
   select * into r from private.plinko_plays where user_id=u and id=p_id;
   if found and p_stake is not null and p_stake<>r.stake then raise exception 'Stake mismatch'; end if;
 end if;
 if r.id is null then select * into r from private.plinko_plays where user_id=u and not paid; end if;
 if r.id is null and p_stake is not null then
   if p_id is null or p_stake not between 1 and 1000000 then raise exception 'Invalid bet'; end if;
   if p_stake>w.balance-w.held_balance then raise exception 'পর্যাপ্ত কয়েন নেই'; end if;
   select remaining into counts from private.plinko_blocks where user_id=u;
   select sum(n)::integer into total from unnest(counts) v(n);
   if coalesce(total,0)=0 then counts:=array[55,20,20,5];total:=100; end if;
   sample:=private.play80_demo_uniform(total);
   for i in 1..4 loop
     sample:=sample-counts[i];
     if sample<0 then band:=i;exit;end if;
   end loop;
   counts[band]:=counts[band]-1;
   select array_agg(i-1 order by i) into slots from unnest(multipliers) with ordinality as a(m,i)
   where m=(array[0,1,2,5])[band];
   s:=slots[1+private.play80_demo_uniform(cardinality(slots))];
   insert into private.plinko_blocks values(u,counts) on conflict(user_id) do update set remaining=excluded.remaining;
   insert into private.plinko_plays(user_id,id,stake,slot,reward,ready_at)
   values(u,p_id,p_stake,s,p_stake*multipliers[s+1],clock_timestamp()+interval '3.2 seconds') returning * into r;
   update public.demo_wallets set balance=balance-p_stake,updated_at=clock_timestamp() where user_id=u returning * into w;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:plinko:'||p_id,'Plinko bet');
 end if;
 if r.id is null and p_id is null then
   select * into r from private.plinko_plays where user_id=u order by ready_at desc limit 1;
 end if;
 return jsonb_build_object('id',r.id,'slot',r.slot,'stake',r.stake,'paid',r.paid,
   'reward',case when r.paid then r.reward end,'balance',w.balance-w.held_balance,
   'ms',greatest(0,extract(epoch from(r.ready_at-clock_timestamp()))*1000));
end $$;
revoke all on function public.play80_plinko_play(uuid,bigint) from public,anon;
grant execute on function public.play80_plinko_play(uuid,bigint) to authenticated;
do $$begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
   perform cron.schedule('play80-plinko-settle','* * * * *',
     'select private.play80_plinko_finish(user_id) from private.plinko_plays where not paid and ready_at<=clock_timestamp() order by user_id');
 end if;
end $$;
