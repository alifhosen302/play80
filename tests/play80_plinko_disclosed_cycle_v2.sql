\set ON_ERROR_STOP on
do $roles$
begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
end
$roles$;
create schema auth;
create schema private;
create table auth.users(
 id uuid primary key,email text,email_confirmed_at timestamptz,
 is_anonymous boolean not null default false,banned_until timestamptz,
 raw_app_meta_data jsonb not null default '{}',raw_user_meta_data jsonb not null default '{}'
);
create function auth.uid() returns uuid language sql stable as
$$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create table public.demo_wallets(
 user_id uuid primary key references auth.users(id),balance bigint not null,
 held_balance bigint not null default 0,updated_at timestamptz,
 check(balance>=held_balance and held_balance>=0)
);
create table public.wallet_transactions(
 user_id uuid,transaction_type text,delta bigint,balance_after bigint,
 operation_key text unique,description text
);
create table private.plinko_blocks(
 user_id uuid primary key references auth.users(id) on delete cascade,
 remaining integer[] not null
);
create table private.plinko_plays(
 user_id uuid not null references auth.users(id),id uuid not null,
 stake bigint not null check(stake between 1 and 1000000),
 slot integer not null check(slot between 0 and 14),
 reward bigint not null,ready_at timestamptz not null,
 paid boolean not null default false,
 primary key(user_id,id)
);
create table private.play80_plinko_windows(
 user_id uuid primary key references auth.users(id),round_id uuid not null,
 closes_at timestamptz not null,result_at timestamptz not null,next_at timestamptz not null,
 practice_slot integer not null check(practice_slot between 0 and 14),bet_id uuid
);
create function private.play80_demo_uniform(p_limit integer) returns integer
language sql volatile set search_path='' as $$ select floor(random()*p_limit)::integer $$;
create function private.play80_plinko_finish(p_user uuid) returns void
language plpgsql security definer set search_path='' as $finish$
declare r private.plinko_plays%rowtype; w public.demo_wallets%rowtype;
begin
 select * into r from private.plinko_plays where user_id=p_user and not paid for update;
 if not found or clock_timestamp()<r.ready_at then return; end if;
 if r.reward>0 then
  update public.demo_wallets set balance=balance+r.reward,updated_at=clock_timestamp()
   where user_id=p_user returning * into w;
  insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
   values(p_user,'demo_arcade_win',r.reward,w.balance,'demo-arcade-win:plinko:'||r.id,'Plinko return');
 end if;
 update private.plinko_plays set paid=true where user_id=p_user and id=r.id;
end
$finish$;
\i /work/supabase/migrations/20261207074843_play80_plinko_disclosed_cycle_v2.sql

do $test$
declare
 u uuid:=gen_random_uuid(); visit uuid:=gen_random_uuid(); visit2 uuid:=gen_random_uuid();
 rid uuid; r jsonb; repeated jsonb; slot_no integer; mult integer; total_reward bigint:=0;
 all_counts integer[]:=array[0,0,0,0]; first_counts integer[]:=array[0,0,0,0];
 second_counts integer[]:=array[0,0,0,0]; last_counts integer[]:=array[0,0,0,0];
 band integer; n integer; rejected boolean:=false;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',
  jsonb_build_object('full_name','Plinko cycle fixture','address','Fixture address',
   'phone_number','01700000000','username','plinko_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance,updated_at)
 values(u,1000,0,now());
 perform set_config('request.jwt.claim.sub',u::text,true);

 r:=public.play80_plinko_begin_visit(visit);
 assert (r->>'ok')::boolean and (r->>'reset')::boolean and (r->>'cycle_round')::int=1;

 for n in 1..100 loop
  r:=public.play80_plinko_window_v2(visit);
  assert r->>'phase'='bet' and (r->>'cycle_round')::int=n,'Wrong next round number';
  rid:=(r->>'round')::uuid;
  r:=public.play80_plinko_window_v2(visit,rid,1);
  assert r->>'stake'='1' and (r->>'cycle_round')::int=n,'Stake was not accepted in correct round';
  repeated:=public.play80_plinko_window_v2(visit,rid,1);
  assert (repeated->>'balance')::bigint=(r->>'balance')::bigint,'Duplicate stake debited twice';

  update private.play80_plinko_windows
   set closes_at=clock_timestamp()-interval '1 second',
       result_at=clock_timestamp()-interval '1 second',
       next_at=clock_timestamp()+interval '10 seconds'
   where user_id=u;
  update private.plinko_plays set ready_at=clock_timestamp()-interval '1 second'
   where user_id=u and id=rid;
  r:=public.play80_plinko_window_v2(visit);
  assert r->>'phase'='result' and (r->>'cycle_round')::int=n and (r->>'paid')::boolean,
   'Round did not settle exactly once';

  slot_no:=(r->>'slot')::integer;
  mult:=(array[5,2,0,1,5,0,1,2,5,0,1,2,0,5,0])[slot_no+1];
  total_reward:=total_reward+coalesce((r->>'reward')::bigint,0);
  band:=array_position(array[0,1,2,5],mult);
  all_counts[band]:=all_counts[band]+1;
  if n<=60 then first_counts[band]:=first_counts[band]+1;
  elsif n<=80 then second_counts[band]:=second_counts[band]+1;
  else last_counts[band]:=last_counts[band]+1;
  end if;
  update private.play80_plinko_windows set next_at=clock_timestamp()-interval '1 second' where user_id=u;
 end loop;

 assert first_counts=array[43,12,5,0],'Rounds 1-60 distribution mismatch';
 assert second_counts=array[13,4,3,0],'Rounds 61-80 distribution mismatch';
 assert last_counts=array[10,4,2,4],'Rounds 81-100 distribution mismatch';
 assert all_counts=array[66,20,10,4],'Total 100-round distribution mismatch';
 assert total_reward=60,'Equal-stake 100-round total return mismatch';
 assert (select balance from public.demo_wallets where user_id=u)=960,'Main virtual wallet settlement mismatch';
 assert (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_arcade_entry')=100;
 assert (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_arcade_win')=34;

 r:=public.play80_plinko_window_v2(visit);
 assert r->>'phase'='bet' and (r->>'cycle_round')::int=1,'Cycle did not restart after round 100';

 -- An unbet ball does not consume a position in the 100 accepted-stake cycle.
 update private.play80_plinko_windows
  set closes_at=clock_timestamp()-interval '1 second',
      result_at=clock_timestamp()-interval '1 second',
      next_at=clock_timestamp()+interval '10 seconds'
  where user_id=u;
 r:=public.play80_plinko_window_v2(visit);
 assert r->>'phase'='result' and r->>'stake' is null and (r->>'cycle_round')::int=1,'Unbet round changed cycle';
 update private.play80_plinko_windows set next_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window_v2(visit);
 assert r->>'phase'='bet' and (r->>'cycle_round')::int=1;

 -- A new visit resets the counter, but an already accepted stake is preserved and settled.
 rid:=(r->>'round')::uuid;
 r:=public.play80_plinko_window_v2(visit,rid,1);
 assert (r->>'cycle_round')::int=1;
 r:=public.play80_plinko_begin_visit(visit2);
 assert (r->>'reset')::boolean and (r->>'cycle_round')::int=1;
 rejected:=false;
 begin
  perform public.play80_plinko_window_v2(visit);
 exception when raise_exception then rejected:=true;
 end;
 assert rejected,'Stale visit token was allowed to take over the new visit';

 update private.play80_plinko_windows
  set closes_at=clock_timestamp()-interval '1 second',
      result_at=clock_timestamp()-interval '1 second',
      next_at=clock_timestamp()+interval '10 seconds'
  where user_id=u;
 update private.plinko_plays set ready_at=clock_timestamp()-interval '1 second'
  where user_id=u and id=rid;
 r:=public.play80_plinko_window_v2(visit2);
 assert r->>'phase'='result' and (r->>'cycle_round')::int=1 and (r->>'paid')::boolean,
  'Previously accepted round was not preserved across visit reset';
 update private.play80_plinko_windows set next_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window_v2(visit2);
 assert r->>'phase'='bet' and (r->>'cycle_round')::int=1,'New visit did not restart at round one';
end
$test$;
