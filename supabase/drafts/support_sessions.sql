-- Additive support-session candidate. NOT deployed. Verify in isolated DB first.
-- NULL session_id = existing legacy conversation. No historical messages moved or deleted.
begin;
create table private.play80_support_sessions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(id,user_id)
);
alter table private.play80_support_sessions enable row level security;
revoke all on private.play80_support_sessions from public,anon,authenticated;
alter table public.play80_support_messages add column session_id uuid;
alter table public.play80_support_messages add constraint play80_support_session_owner_fk foreign key(session_id,user_id) references private.play80_support_sessions(id,user_id) on delete cascade;
create index play80_support_messages_session_time_idx on public.play80_support_messages(user_id,session_id,created_at desc,id desc);

create function public.play80_create_support_session(p_session uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or p_session is null or not exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null and not a.is_anonymous and (a.banned_until is null or a.banned_until<=now()) and coalesce(a.raw_app_meta_data->>'role','player') in ('player','dsr')) then raise exception 'Verified player login required'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,803));
 if not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=u) then
  if (select count(*) from private.play80_support_sessions where user_id=u and created_at>now()-interval '1 day')>=20 then raise exception 'Too many new support sessions'; end if;
  insert into private.play80_support_sessions(id,user_id) values(p_session,u) on conflict(id) do nothing;
 end if;
 if not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=u) then raise exception 'Session unavailable'; end if;
 return jsonb_build_object('id',p_session);
end $$;
create function private.play80_support_session_list(p_user uuid)
returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(s) order by s.at desc nulls last),'[]'::jsonb)
 from (
  select k.id as session_id, coalesce(m.created_at,k.created_at) as at, left(m.body,140) as preview,m.sender_role as sender,k.id is null as legacy
  from (
   select id,created_at from private.play80_support_sessions where user_id=p_user
   union all select null::uuid,null::timestamptz where exists(select 1 from public.play80_support_messages where user_id=p_user and session_id is null)
  ) k left join lateral (
   select body,created_at,sender_role from public.play80_support_messages where user_id=p_user and session_id is not distinct from k.id order by created_at desc,id desc limit 1
  ) m on true
 ) s;
$$;
revoke all on function private.play80_support_session_list(uuid) from public,anon,authenticated;
create function public.play80_my_support_sessions()
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Login required'; end if;
 return private.play80_support_session_list(auth.uid());
end $$;
create function public.play80_owner_support_sessions(p_user uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform private.play80_require_staff_read();
 return private.play80_support_session_list(p_user);
end $$;

CREATE OR REPLACE FUNCTION public.play80_send_support_session(p_session uuid, p_body text, p_category text DEFAULT 'general'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid();
declare v_id uuid;
declare v_owner uuid;
declare v_previous text;
declare v_step text;
declare v_reply text;
declare v_body text:=btrim(coalesce(p_body,''));
begin
  if v_uid is null or not exists(select 1 from auth.users u where u.id=v_uid
    and u.email_confirmed_at is not null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<=now())
    and coalesce(u.raw_app_meta_data->>'role','player') in ('player','dsr'))
    then raise exception 'Verified player login required'; end if;
  if coalesce(p_category,'') not in ('general','account_deletion') then raise exception 'Invalid category'; end if;
  if length(v_body) not between 1 and 1000 then raise exception 'Message length 1-1000'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,803));
  if p_session is not null and not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=v_uid) then raise exception 'Session not found'; end if;
  select automatic_step into v_previous from public.play80_support_messages
    where user_id=v_uid and session_id is not distinct from p_session and sender_role='owner' order by created_at desc,id desc limit 1;
  insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,created_at,session_id)
    values(v_uid,v_uid,'player',v_body,p_category,clock_timestamp(),p_session) returning id into v_id;
  if p_category='general' then
    select id into v_owner from auth.users where raw_app_meta_data->>'role'='owner'
      and email_confirmed_at is not null and not is_anonymous
      and (banned_until is null or banned_until<=now()) order by id limit 1;
    if v_owner is not null then
      if lower(v_body) in ('হ্যালো','হাই','hello','hi','hey','সালাম','আসসালামু আলাইকুম') or v_previous is null then
        v_step:='choose';
        v_reply:='হ্যালো! আপনার কী সমস্যা? নিচের একটি অপশন বেছে নিন।';
      elsif v_body='ডিপোজিট সমস্যা' and v_previous in ('choose','received') then
        v_step:='deposit';
        v_reply:='ডেমো ডিপোজিট কখন ও কয়টায় করেছেন, কী মাধ্যম ব্যবহার করেছেন, ডেমো নাম বা রেফারেন্স নম্বর এবং পরিমাণ লিখে পাঠান। PIN, OTP বা বাস্তব পেমেন্ট তথ্য পাঠাবেন না।';
      elsif v_body='উইথড্র সমস্যা' and v_previous in ('choose','received') then
        v_step:='withdraw';
        v_reply:='ডেমো উইথড্র কখন ও কয়টায় করেছেন, কোন মাধ্যমে, কত ভার্চুয়াল কয়েন এবং ডেমো রেফারেন্স নম্বর লিখে পাঠান। PIN বা OTP পাঠাবেন না।';
      elsif v_previous in ('deposit','withdraw') then
        v_step:='received';
        v_reply:='আপনার তথ্য সংরক্ষণ হয়েছে। ওনার যাচাই করে এই কথোপকথনেই উত্তর দেবেন। অনুগ্রহ করে অপেক্ষা করুন।';
      elsif v_previous='choose' then
        v_step:='choose';
        v_reply:='আপনার মেসেজ পেয়েছি। ডিপোজিট বা উইথড্র সমস্যা বেছে নিতে পারেন; ওনারও আপনার মেসেজ দেখতে পাবেন।';
      end if;
      if v_step is not null then
        insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,automatic_step,created_at,session_id)
          values(v_uid,v_owner,'owner',v_reply,'general',v_step,clock_timestamp(),p_session);
      end if;
    end if;
  end if;
  return jsonb_build_object('ok',true,'id',v_id);
end $function$;

CREATE OR REPLACE FUNCTION public.play80_my_support_session(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if auth.uid() is null then raise exception 'Login required'; end if;
  if p_session is not null and not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=auth.uid()) then raise exception 'Session not found'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'body',m.body,'category',m.category,'sender',m.sender_role,'at',m.created_at,'automatic_step',m.automatic_step) order by m.created_at desc,m.id desc)
    from public.play80_support_messages m where m.user_id=auth.uid() and m.session_id is not distinct from p_session),'[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION public.play80_owner_open_session(p_user uuid,p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform private.play80_require_staff_read();
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,803));
  if p_session is not null and not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=p_user) then raise exception 'Session not found'; end if;
  update public.play80_support_messages set owner_read_at=now()
    where user_id=p_user and session_id is not distinct from p_session and sender_role='player' and owner_read_at is null;
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at,t.id)
    from (select id,sender_role,body,category,created_at,automatic_step from public.play80_support_messages
      where user_id=p_user and session_id is not distinct from p_session order by created_at desc,id desc limit 100) t),'[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION public.play80_owner_reply_session(p_user uuid,p_session uuid,p_note text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform private.play80_require_staff_read();
  if length(btrim(coalesce(p_note,''))) not between 1 and 1000 then
    raise exception 'Enter a message 1-1000 characters';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,803));
  if not exists (select 1 from auth.users where id=p_user) then
    raise exception 'User does not exist';
  end if;
  if p_session is not null and not exists(select 1 from private.play80_support_sessions where id=p_session and user_id=p_user) then raise exception 'Session not found'; end if;
  insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,session_id)
    values(p_user,auth.uid(),'owner',btrim(p_note),'general',p_session);
  insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
    values(auth.uid(),'owner_message','user',p_user,jsonb_build_object('note',left(p_note,1000)));
  return jsonb_build_object('ok',true);
end $function$;

revoke all on function public.play80_create_support_session(uuid),public.play80_my_support_sessions(),public.play80_owner_support_sessions(uuid),public.play80_send_support_session(uuid,text,text),public.play80_my_support_session(uuid),public.play80_owner_open_session(uuid,uuid),public.play80_owner_reply_session(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.play80_create_support_session(uuid),public.play80_my_support_sessions(),public.play80_owner_support_sessions(uuid),public.play80_send_support_session(uuid,text,text),public.play80_my_support_session(uuid),public.play80_owner_open_session(uuid,uuid),public.play80_owner_reply_session(uuid,uuid,text) to authenticated;
commit;
