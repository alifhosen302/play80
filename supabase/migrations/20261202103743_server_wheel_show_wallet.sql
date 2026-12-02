create table private.show_sessions (
 user_id uuid primary key references auth.users(id), round_id uuid not null,
 deadline timestamptz not null, bets jsonb not null default '{}',
 boost_spot text not null, boost_value integer not null, outcome text not null, multiplier integer not null, settled boolean not null default false
);
alter table private.show_sessions enable row level security;
revoke all on private.show_sessions from public,anon,authenticated;

create function private.play80_settle_show(u uuid) returns void language plpgsql security definer set search_path='' as $$
declare r private.show_sessions%rowtype; w public.demo_wallets%rowtype; award integer; t timestamptz:=clock_timestamp();
begin
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.show_sessions where user_id=u;
 if r.round_id is not null and t>=r.deadline and not r.settled then
   award:=coalesce((r.bets->>r.outcome)::integer,0)*r.multiplier;
   if award>0 then
     update public.demo_wallets set balance=balance+award,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_win',award,w.balance,'show-win:'||r.round_id,'PLAY80 Crazy Wheel Show');
   end if;
   update private.show_sessions set settled=true where user_id=u returning * into r;
 end if;
end $$;
revoke all on function private.play80_settle_show(uuid) from public,anon,authenticated;
create index show_due on private.show_sessions(deadline) where not settled;

create function public.play80_show_wallet(p_round uuid default null,p_spot text default null,p_chip integer default null,p_key uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.show_sessions%rowtype;
 t timestamptz; draw integer; chosen text; boost text; factor integer; mult integer; award integer:=0; op text; accepted boolean:=false;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.show_sessions where user_id=u;
 t:=clock_timestamp();
 if r.round_id is not null and t>=r.deadline and not r.settled then
   perform private.play80_settle_show(u);
   select * into r from private.show_sessions where user_id=u;
   select * into w from public.demo_wallets where user_id=u;
 end if;
 if p_spot is null and (r.round_id is null or t>=r.deadline+interval '5 seconds') then
   draw:=private.play80_demo_uniform(100);
   chosen:=case when draw<51 then '1' when draw<81 then '2' when draw<91 then '5' when draw<96 then '10' when draw=96 then 'coin' when draw=97 then 'pachinko' when draw=98 then 'gem' else 'mega' end;
   mult:=case chosen when 'coin' then (array[4,6,8,12,16])[1+private.play80_demo_uniform(5)] when 'pachinko' then (array[3,6,8,12,18,6,24,4])[1+private.play80_demo_uniform(8)] when 'gem' then (array[8,12,18,24,35])[1+private.play80_demo_uniform(5)] when 'mega' then (array[40,50,75,100,150,200])[1+private.play80_demo_uniform(6)] else chosen::integer end;
   boost:=(array['1','2','5','10'])[1+private.play80_demo_uniform(4)];
   factor:=(array[2,3,5])[1+private.play80_demo_uniform(3)];
   if chosen=boost then mult:=mult*factor; end if;
   insert into private.show_sessions(user_id,round_id,deadline,outcome,multiplier,boost_spot,boost_value) values(u,gen_random_uuid(),t+interval '6 seconds',chosen,mult,boost,factor)
   on conflict(user_id) do update set boost_spot=excluded.boost_spot,boost_value=excluded.boost_value,round_id=excluded.round_id,deadline=excluded.deadline,outcome=excluded.outcome,multiplier=excluded.multiplier,bets='{}',settled=false returning * into r;
 elsif p_spot is not null then
   if p_key is null or p_round is null or p_chip is null or p_chip not in(10,25,50,100) or p_spot not in('1','2','5','10','coin','pachinko','gem','mega') then raise exception 'Invalid bet'; end if;
   op:='show-bet:'||u||':'||p_round||':'||p_key;
   if exists(select 1 from public.wallet_transactions where user_id=u and operation_key=op) then accepted:=true;
   elsif r.round_id=p_round and t<r.deadline and w.balance-w.held_balance>=p_chip then
     update public.demo_wallets set balance=balance-p_chip,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_chip,w.balance,op,'PLAY80 Crazy Wheel Show');
     update private.show_sessions set bets=jsonb_set(bets,array[p_spot],to_jsonb(coalesce((bets->>p_spot)::integer,0)+p_chip)) where user_id=u returning * into r;
     accepted:=true;
   end if;
 end if;
 return jsonb_build_object('id',r.round_id,'ms',greatest(0,extract(epoch from (r.deadline-clock_timestamp()))*1000),'settled',r.settled,'boost',r.boost_spot,'factor',r.boost_value,'bets',r.bets,'balance',w.balance,'held_balance',w.held_balance,'accepted',accepted,'outcome',case when r.settled then r.outcome end,'multiplier',case when r.settled then r.multiplier end);
end $$;
revoke all on function public.play80_show_wallet(uuid,text,integer,uuid) from public,anon;
grant execute on function public.play80_show_wallet(uuid,text,integer,uuid) to authenticated;
-- Also finish accepted bets if the phone disconnects after placing them.
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
   perform cron.schedule('play80-settle-wheel','* * * * *','select private.play80_settle_show(user_id) from private.show_sessions where not settled and bets <> ''{}''::jsonb and deadline<=now() order by user_id');
 end if;
end $$;
