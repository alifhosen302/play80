create table private.flight_sessions(
 user_id uuid primary key references auth.users(id), id uuid not null,
 launch timestamptz not null, crash_at timestamptz not null, crash_cents integer not null,
 stake bigint not null default 0, auto_cents integer, paid bigint,
 best integer not null default 100, last_result integer
);
alter table private.flight_sessions enable row level security;
revoke all on private.flight_sessions from public,anon,authenticated;
create index flight_unsettled on private.flight_sessions(crash_at) where stake>0 and paid is null;

create function private.play80_flight_settle(u uuid, manual_id uuid default null) returns void
language plpgsql security definer set search_path='' as $$
declare r private.flight_sessions%rowtype; t timestamptz; rate integer; award bigint; bal bigint;
begin
 perform 1 from public.demo_wallets where user_id=u for update;
 select * into r from private.flight_sessions where user_id=u;
 t:=clock_timestamp();
 if r.stake is null or r.stake=0 or r.paid is not null or t<r.launch then return; end if;
 if r.auto_cents is not null and r.auto_cents<r.crash_cents and t>=r.launch+ln(r.auto_cents/100.0)::double precision*interval '6.5 seconds' then
   rate:=r.auto_cents;
 elsif t>=r.crash_at then rate:=0;
 elsif manual_id=r.id then
   rate:=least(r.crash_cents-1,floor(100*exp(extract(epoch from (t-r.launch))/6.5))::integer);
 else return;
 end if;
 award:=floor(r.stake::numeric*rate/100)::bigint;
 update private.flight_sessions set paid=award where user_id=u;
 if award>0 then
   update public.demo_wallets set balance=balance+award,updated_at=t where user_id=u returning balance into bal;
   insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(u,'demo_arcade_win',award,bal,'demo-arcade-result:flight:'||r.id,'Sky Flight cash out');
 end if;
end $$;
revoke all on function private.play80_flight_settle(uuid,uuid) from public,anon,authenticated;

create function public.play80_flight_wallet(p_action text default 'read',p_id uuid default null,p_stake bigint default null,p_auto integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.flight_sessions%rowtype;
 t timestamptz; bucket integer; c integer; phase text; mult integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 if p_action is null or p_action not in ('read','bet','cash') then raise exception 'Invalid action'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_flight_settle(u,case when p_action='cash' then p_id end);
 select * into r from private.flight_sessions where user_id=u;
 t:=clock_timestamp();
 if p_action='read' and (r.id is null or t>=r.crash_at+interval '2 seconds') then
   bucket:=private.play80_demo_uniform(100);
   c:=case when bucket<20 then 100 when bucket<62 then 101+private.play80_demo_uniform(49)
    when bucket<90 then 150+floor(random()*350)::int else 500+floor(random()*2501)::int end;
   insert into private.flight_sessions(user_id,id,launch,crash_at,crash_cents)
   values(u,gen_random_uuid(),t+interval '6 seconds',t+interval '6 seconds'+ln(c/100.0)::double precision*interval '6.5 seconds',c)
   on conflict(user_id) do update set id=excluded.id,launch=excluded.launch,crash_at=excluded.crash_at,crash_cents=excluded.crash_cents,
   best=greatest(private.flight_sessions.best,private.flight_sessions.crash_cents),last_result=private.flight_sessions.crash_cents,
   stake=0,auto_cents=null,paid=null returning * into r;
 elsif p_action='bet' then
   if p_id is distinct from r.id or p_id is null then raise exception 'রাউন্ড শেষ হয়েছে।'; end if;
   if r.stake=0 then
     if t>=r.launch then raise exception 'বেটের সময় শেষ।'; end if;
     if p_stake is null or p_stake<10 or p_stake>9007199254740991/30 or (p_auto is not null and p_auto not between 115 and 2999) then raise exception 'বেট বা গুণক সঠিক নয়।'; end if;
     if p_stake>w.balance-w.held_balance then raise exception 'ওয়ালেটে যথেষ্ট কয়েন নেই।'; end if;
     update public.demo_wallets set balance=balance-p_stake,updated_at=t where user_id=u returning * into w;
     insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:flight:'||r.id,'Sky Flight bet');
     update private.flight_sessions set stake=p_stake,auto_cents=p_auto where user_id=u returning * into r;
   end if;
 end if;
 select * into w from public.demo_wallets where user_id=u;
 phase:=case when t<r.launch then 'betting' when t<r.crash_at then 'flying' else 'crashed' end;
 mult:=case phase when 'crashed' then r.crash_cents when 'flying' then least(r.crash_cents-1,floor(100*exp(extract(epoch from(t-r.launch))/6.5))::integer) else 100 end;
 return jsonb_build_object('id',r.id,'phase',phase,'elapsed_ms',extract(epoch from(t-r.launch))*1000,'cents',mult,
 'stake',r.stake,'paid',r.paid,'best',greatest(r.best,case when phase='crashed' then mult else 100 end),
 'last',case when phase='crashed' then mult else r.last_result end,'balance',w.balance,'held_balance',w.held_balance);
end $$;
revoke all on function public.play80_flight_wallet(text,uuid,bigint,integer) from public,anon;
grant execute on function public.play80_flight_wallet(text,uuid,bigint,integer) to authenticated;
do $$ begin
 if exists(select 1 from pg_extension where extname='pg_cron') then
 perform cron.schedule('play80-settle-flight','* * * * *','select private.play80_flight_settle(user_id) from private.flight_sessions where stake>0 and paid is null and crash_at<=now() order by user_id');
 end if;
end $$;