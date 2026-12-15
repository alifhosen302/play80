\set ON_ERROR_STOP on
create role anon;
create role authenticated;
create schema auth;
create schema private;
create table auth.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean,banned_until timestamptz,raw_app_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
create table public.demo_wallets(user_id uuid primary key,balance bigint not null,held_balance bigint not null default 0,updated_at timestamptz);
create table public.wallet_transactions(user_id uuid,transaction_type text,delta bigint,balance_after bigint,operation_key text unique,description text);
create function private.play80_demo_uniform(int) returns int language sql as $$select 0$$;
create function pg_temp.ok(value boolean,label text) returns void language plpgsql as $$begin if value is distinct from true then raise exception 'FAIL: %',label; end if; end$$;
insert into auth.users values('11111111-1111-4111-8111-111111111111',now(),false,null,'{"role":"player"}');
insert into public.demo_wallets values('11111111-1111-4111-8111-111111111111',1000,0,now());
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
\i /work/supabase/migrations/20261214092339_play80_arcade_five_v1.sql
\i /work/supabase/migrations/20261214110302_play80_wave2.sql
select pg_temp.ok(public.play80_wave2(auth.uid(),4,'start','22222222-2222-4222-8222-222222222222',1,array[]::int[])->>'status'='live','legacy start');
\i /work/docs/drafts/PLAY80_HARD_MODE.sql
select pg_temp.ok(not has_function_privilege('anon','public.play80_wave3(uuid,integer,text,uuid,bigint,integer[])','execute'),'anon denied');
select pg_temp.ok(has_function_privilege('authenticated','public.play80_wave3(uuid,integer,text,uuid,bigint,integer[])','execute'),'authenticated RPC granted');
select pg_temp.ok(not has_function_privilege('authenticated','private.play80_wave3_result(integer,integer,integer[])','execute'),'private replay denied');
select pg_temp.ok(not has_table_privilege('authenticated','private.play80_wave2','SELECT'),'private rounds denied');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'read',null,0,array[]::int[])->>'rules_version'='2','legacy rule remains');
\i /fixtures/play80-hard-replays.sql
update private.play80_wave2 set started_at=now()-interval '2 minutes';
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'finish','22222222-2222-4222-8222-222222222222',1,(select inputs from replay_v2))->>'status'='won','v2 settlement under new client');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'finish','22222222-2222-4222-8222-222222222222',1,(select inputs from replay_v2))->>'status'='won','v2 settlement idempotent');
select pg_temp.ok((select balance from public.demo_wallets)=1001,'v2 ledger');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'start','33333333-3333-4333-8333-333333333333',1,array[]::int[])->>'rules_version'='3','new round hard rules');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'start','33333333-3333-4333-8333-333333333333',1,array[]::int[])->>'status'='live','retry start');
select pg_temp.ok((select balance from public.demo_wallets)=1000,'single debit');
select pg_temp.ok(public.play80_wave2(auth.uid(),4,'read',null,0,array[]::int[])->>'status'='upgrade_required','old client cannot take hard round');
select pg_temp.ok(public.play80_wave2(auth.uid(),4,'finish','33333333-3333-4333-8333-333333333333',1,array[]::int[])->>'status'='upgrade_required','old client cannot settle hard round');
update private.play80_wave2 set started_at=now()-interval '2 minutes' where id='33333333-3333-4333-8333-333333333333';
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'finish','33333333-3333-4333-8333-333333333333',1,(select inputs from replay_v3))->>'status'='won','hard win');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'finish','33333333-3333-4333-8333-333333333333',1,(select inputs from replay_v3))->>'status'='won','hard win retry');
select pg_temp.ok((select balance from public.demo_wallets)=1002,'single reward');
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'start','44444444-4444-4444-8444-444444444444',1,array[]::int[])->>'status'='live','hard loss start');
update private.play80_wave2 set started_at=now()-interval '2 minutes' where id='44444444-4444-4444-8444-444444444444';
select pg_temp.ok(public.play80_wave3(auth.uid(),4,'finish','44444444-4444-4444-8444-444444444444',1,(select inputs from replay_loss))->>'status'='lost','hard loss');
select pg_temp.ok((select balance from public.demo_wallets)=1001,'no loss reward');
select pg_temp.ok((select count(*) from public.wallet_transactions)=5,'exact ledger rows');
do $$begin
 begin
  perform public.play80_wave3('99999999-9999-4999-8999-999999999999',4,'read',null,0,array[]::int[]);
  raise exception 'authorization test failed';
 exception when others then
  if sqlerrm<>'Verified player required' then raise; end if;
 end;
end$$;
