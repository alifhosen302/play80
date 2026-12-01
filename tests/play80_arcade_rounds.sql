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
create function private.play80_demo_uniform(p_limit integer) returns integer
language sql volatile set search_path='' as $$ select floor(random()*p_limit)::integer $$;
\i /work/supabase/migrations/20261201233000_verified_arcade_rounds.sql

do $$
declare
  u uuid:=gen_random_uuid(); other_player uuid:=gen_random_uuid(); staff uuid:=gen_random_uuid();
  round uuid; key uuid:=gen_random_uuid(); other_key uuid:=gen_random_uuid(); reply jsonb; replay jsonb; blocked boolean;
begin
  insert into auth.users(id,email_confirmed_at) values(u,now()),(other_player,now()),(staff,now());
  update auth.users set raw_app_meta_data='{"role":"owner"}' where id=staff;
  insert into public.demo_wallets(user_id,balance,held_balance) values(u,100,0),(other_player,20,15);
  perform set_config('test.uid',u::text,true);
  reply:=public.play80_arcade_round('apples','start',p_start_key=>key);
  round:=(reply->>'id')::uuid;
  assert not (reply ? 'secret') and reply->'state'='{"tiles":{}}'::jsonb;
  assert (select balance from public.demo_wallets where user_id=u)=90;
  assert public.play80_arcade_round('apples','start',p_start_key=>key)=reply;
  assert public.play80_arcade_round('apples','start',p_start_key=>other_key)=reply;
  assert (select count(*) from public.wallet_transactions where user_id=u)=1;
  update private.play80_arcade_rounds set secret=array[2,2,2,2,2] where id=round;
  blocked:=false;
  begin perform public.play80_arcade_round('apples','pick',round,p_revision=>0,p_cell=>12);
  exception when raise_exception then blocked:=true; end;
  assert blocked,'Cannot skip rows';
  reply:=public.play80_arcade_round('apples','pick',round,p_revision=>0,p_cell=>0);
  assert reply->'state'->'tiles'->>'0'='apple';
  replay:=public.play80_arcade_round('apples','pick',round,p_revision=>0,p_cell=>0);
  assert replay=reply,'Stale move must recover without advancing';
  reply:=public.play80_arcade_round('apples','collect',round,p_revision=>1);
  assert (reply->>'reward')::integer=12;
  assert public.play80_arcade_round('apples','collect',round,p_revision=>1)=reply;
  assert public.play80_arcade_round('apples','start',p_start_key=>key)=reply;
  assert public.play80_arcade_round('apples','start',p_start_key=>other_key)=reply;
  assert (select balance from public.demo_wallets where user_id=u)=102;
  assert (select count(*) from public.wallet_transactions where user_id=u)=2;

  perform set_config('test.uid',other_player::text,true);
  assert public.play80_arcade_round('apples','read',round) is null,'Cannot read another player round';
  blocked:=false;
  begin perform public.play80_arcade_round('apples','start',p_start_key=>gen_random_uuid());
  exception when raise_exception then blocked:=true; end;
  assert blocked and (select balance from public.demo_wallets where user_id=other_player)=20,'Held coins are unavailable';
  perform set_config('test.uid',staff::text,true);
  blocked:=false;
  begin perform public.play80_arcade_round('apples','read');
  exception when raise_exception then blocked:=true; end;
  assert blocked,'Staff cannot play';
  perform set_config('test.uid',u::text,true);
  reply:=public.play80_arcade_round('mines','start',p_start_key=>gen_random_uuid());
  round:=(reply->>'id')::uuid;
  update private.play80_arcade_rounds set secret=array[0,8] where id=round;
  reply:=public.play80_arcade_round('mines','pick',round,p_revision=>0,p_cell=>0);
  assert (reply->>'reward')::integer=0 and reply->'state'->'tiles'->>'0'='bad';
  assert (select balance from public.demo_wallets where user_id=u)=92,'Loss does not debit again';

  reply:=public.play80_arcade_round('scratch','start',p_start_key=>gen_random_uuid());
  round:=(reply->>'id')::uuid;
  update private.play80_arcade_rounds set secret=array[0,0,0,0,0,1,2,3,4] where id=round;
  for i in 0..8 loop
    reply:=public.play80_arcade_round('scratch','pick',round,p_revision=>i,p_cell=>i);
    assert (reply->>'revision')::integer=i+1;
  end loop;
  assert (reply->>'reward')::integer=80;
  assert (select balance from public.demo_wallets where user_id=u)=162;

  reply:=public.play80_arcade_round('blackjack','start',p_start_key=>gen_random_uuid());
  round:=(reply->>'id')::uuid;
  assert jsonb_array_length(reply->'state'->'dealer')=1,'Hidden dealer card';
  update private.play80_arcade_rounds set secret=array[7,10],visible='{"dealer":[7],"player":[8,9]}' where id=round;
  reply:=public.play80_arcade_round('blackjack','stand',round,p_revision=>0);
  assert (reply->>'reward')::integer=10;
  assert (select balance from public.demo_wallets where user_id=u)=162;
  assert (select count(*) from public.wallet_transactions where user_id=u)=7;
  assert not has_function_privilege('anon','public.play80_arcade_round(text,text,uuid,uuid,integer,integer)','execute');
  assert not has_table_privilege('authenticated','private.play80_arcade_rounds','select');
  assert private.play80_blackjack_score(array[1,1,9])=21;
end $$;
