do $$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
end $$;
create schema auth;
create schema private;
create table auth.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean default false,banned_until timestamptz,raw_app_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
create table public.demo_wallets(user_id uuid primary key,balance bigint not null,held_balance bigint not null default 0,updated_at timestamptz);
create table public.wallet_transactions(user_id uuid,transaction_type text,delta bigint,balance_after bigint,operation_key text unique,description text);
create function private.play80_demo_uniform(p_limit integer)
returns integer language plpgsql set search_path='' as $$
declare n integer;
begin
 if p_limit not between 1 and 256 then raise exception 'Invalid random bound'; end if;
 loop
  n:=get_byte(uuid_send(gen_random_uuid()),0);
  if n<256-(256%p_limit) then return n%p_limit; end if;
 end loop;
end $$;
\i /work/supabase/migrations/20261202120649_server_sky_flight_wallet.sql
\i /work/supabase/migrations/20261203200400_flight_taps.sql
\i /work/supabase/migrations/20261205160000_sky_flight_distribution.sql
\i /work/supabase/migrations/20261208054743_play80_sky_flight_minimum_100.sql
do $test$
declare u uuid:=gen_random_uuid(); rid uuid; r jsonb; counts integer[]; c integer; band integer;
begin
 insert into auth.users values(u,now(),false,null,'{}');
 insert into public.demo_wallets values(u,100,0,now());
 perform set_config('test.uid',u::text,true);
 for block in 1..2 loop
  counts:=array[0,0,0,0,0];
  for n in 1..100 loop
   r:=public.play80_flight_wallet();
   assert r->>'phase'='betting' and (r->>'cents')::int=100;
   select crash_cents into c from private.flight_sessions where user_id=u;
   band:=case when c between 201 and 2100 then 1 when c=100 then 2
      when c between 150 and 199 then 3 when c between 116 and 149 then 4 when c between 101 and 114 then 5 end;
   assert band is not null, 'Crash multiplier outside defined bands';
   counts[band]:=counts[band]+1;
   update private.flight_sessions set crash_at=clock_timestamp()-interval '3 seconds' where user_id=u;
  end loop;
  assert counts=array[10,35,33,15,7], 'Wrong 100-round distribution';
 end loop;
 r:=public.play80_flight_wallet(); rid:=(r->>'id')::uuid;
 r:=public.play80_flight_tap(gen_random_uuid(),'bet',rid,20,100);
 assert (r->>'balance')::int=80;
 assert (select auto_cents from private.flight_sessions where user_id=u)=115;
 update private.flight_sessions set launch=now()-interval '3 seconds',crash_at=now()+interval '10 seconds',crash_cents=200 where user_id=u;
 r:=public.play80_flight_wallet();
 assert (r->>'cash_pending')::boolean and (r->>'balance')::int=80 and r->>'paid' is null;
 update private.flight_sessions set crash_at=now()-interval '1 second' where user_id=u;
 r:=public.play80_flight_wallet();
 assert (r->>'balance')::int=103 and (r->>'paid')::int=23;
 perform private.play80_flight_settle(u);
 assert (select count(*) from public.wallet_transactions where user_id=u)=2;
end $test$;
