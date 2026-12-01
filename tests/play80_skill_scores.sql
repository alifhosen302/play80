do $$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role; end if;
end $$;
create schema auth;
create schema private;
create table auth.users(id uuid primary key,email_confirmed_at timestamptz,is_anonymous boolean default false,banned_until timestamptz,raw_app_meta_data jsonb default '{}');
\i /work/supabase/migrations/20261202002000_verified_skill_scores.sql
do $$
declare u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); sid uuid; response jsonb; rejected boolean;
begin
 insert into auth.users(id,email_confirmed_at) values(u,now()),(v,now());
 response:=public.play80_skill_round_store(u,'temple',0,'start',null,null,0);
 sid:=(response->>'id')::uuid;
 assert (response->>'seed')::bigint between 0 and 4294967295;
 rejected:=false;
 begin perform public.play80_skill_round_store(v,'temple',0,'read',sid,null,0);
 exception when raise_exception then rejected:=true; end;
 assert rejected;
 rejected:=false;
 begin perform public.play80_skill_round_store(u,'temple',0,'finish',sid,100,600);
 exception when raise_exception then rejected:=true; end;
 assert rejected,'Cannot finish before gameplay time elapses';
 update private.play80_skill_rounds set created_at=clock_timestamp()-interval '11 seconds' where id=sid;
 response:=public.play80_skill_round_store(u,'temple',0,'finish',sid,100,600);
 assert (response->>'score')::integer=100 and (response->>'best')::integer=100;
 assert public.play80_skill_round_store(u,'temple',0,'finish',sid,999,600)=response;
 assert not has_function_privilege('authenticated','public.play80_skill_round_store(uuid,text,integer,text,uuid,integer,integer)','execute');
 assert has_function_privilege('service_role','public.play80_skill_round_store(uuid,text,integer,text,uuid,integer,integer)','execute');
 assert not has_table_privilege('authenticated','private.play80_skill_rounds','select');
end $$;
