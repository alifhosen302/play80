-- Isolated PostgreSQL fixture. No real player accounts, PINs, or messages.
create schema auth;
create schema private;
do $$ begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon;end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated;end if;
end $$;
create table auth.users(id uuid primary key, email_confirmed_at timestamptz, is_anonymous boolean, banned_until timestamptz, raw_app_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
create function private.play80_check_login_pin(text) returns boolean language sql as $$select $1='123456'$$;
create table public.play80_support_messages(id uuid default gen_random_uuid(), user_id uuid, sender_id uuid, sender_role text, body text, category text);
create table public.owner_audit_log(actor_id uuid, action text, object_type text, object_id uuid, details jsonb);
\i /work/supabase/migrations/20261208125305_play80_owner_support_broadcast.sql
insert into auth.users values
('00000000-0000-4000-8000-000000000001',now(),false,null,'{"role":"owner"}'),
('00000000-0000-4000-8000-000000000002',now(),false,null,'{"role":"player"}'),
('00000000-0000-4000-8000-000000000003',null,false,null,'{"role":"player"}'),
('00000000-0000-4000-8000-000000000004',now(),false,null,'{"role":"admin"}'),
('00000000-0000-4000-8000-000000000005',now(),false,now()+interval '1 day','{"role":"player"}'),
('00000000-0000-4000-8000-000000000006',now(),true,null,'{"role":"player"}');
do $$
declare a jsonb; r jsonb; op uuid:='10000000-0000-4000-8000-000000000001';
begin
 if has_function_privilege('anon','public.play80_owner_send_broadcast(text,text,uuid,text)','execute') then raise exception 'anon execute';end if;
 if has_table_privilege('authenticated','private.play80_owner_broadcasts','insert') then raise exception 'direct insert';end if;
 perform set_config('test.uid','00000000-0000-4000-8000-000000000002',true);
 begin perform public.play80_owner_broadcast_preview();raise exception 'player preview allowed';exception when insufficient_privilege then null;end;
 begin perform public.play80_owner_send_broadcast('123456','QA',op,'x');raise exception 'player send allowed';exception when insufficient_privilege then null;end;
 perform set_config('test.uid','00000000-0000-4000-8000-000000000001',true);
 a:=public.play80_owner_broadcast_preview();
 if (a->>'count')::int<>2 then raise exception 'audience mismatch';end if;
 r:=public.play80_owner_send_broadcast('000000','QA',op,a->>'audience_key');
 if r->>'code'<>'pin' then raise exception 'PIN rejection';end if;
 r:=public.play80_owner_send_broadcast('123456','QA',op,'outdated');
 if r->>'code'<>'audience_changed' then raise exception 'stale audience';end if;
 if exists(select 1 from public.play80_support_messages) then raise exception 'sent before confirmation';end if;
 r:=public.play80_owner_send_broadcast('123456','QA',op,a->>'audience_key');
 if (r->>'count')::int<>2 or r->>'ok'<>'true' then raise exception 'send failed';end if;
 r:=public.play80_owner_send_broadcast('123456','QA',op,a->>'audience_key');
 if r->>'duplicate'<>'true' then raise exception 'retry not idempotent';end if;
 if (select count(*) from public.play80_support_messages)<>2 or (select count(*) from public.owner_audit_log)<>1 then raise exception 'duplicate or audit issue';end if;
end $$;
select 'PASS owner-only broadcast, audience, PIN, idempotency and audit';
