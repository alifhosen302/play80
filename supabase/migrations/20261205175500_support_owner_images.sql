alter table private.play80_support_screenshots add column removed_at timestamptz;
create function public.play80_owner_support_image(p_user uuid,p_note text,p_image text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare message uuid; picture bytea;
begin
 perform private.play80_require_staff_read();
 if p_image is null or length(btrim(coalesce(p_note,'')))>975 then raise exception 'Invalid attachment or caption';end if;
 picture:=private.play80_decode_demo_screenshot(p_image);
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,803));
 if not exists(select 1 from public.profiles where id=p_user) then raise exception 'User does not exist';end if;
 insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category)
 values(p_user,auth.uid(),'owner','[স্ক্রিনশট সংযুক্ত] '||btrim(coalesce(p_note,'')),'general') returning id into message;
 insert into private.play80_support_screenshots(message_id,user_id,screenshot) values(message,p_user,picture);
 insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
 values(auth.uid(),'owner_message','user',p_user,jsonb_build_object('message_id',message,'attachment',true));
 return jsonb_build_object('id',message);
end $$;
create function public.play80_owner_remove_support_image(p_user uuid,p_message uuid,p_pin text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from auth.users where id=auth.uid() and raw_app_meta_data->>'role'='owner'
   and not is_anonymous and email_confirmed_at is not null and (banned_until is null or banned_until<=now())) then raise exception 'Owner access required';end if;
 if not private.play80_check_login_pin(p_pin) then return jsonb_build_object('ok',false);end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,803));
 update private.play80_support_screenshots set removed_at=clock_timestamp()
 where user_id=p_user and message_id=p_message and removed_at is null;
 if found then
   insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
   values(auth.uid(),'owner_message','user',p_user,jsonb_build_object('message_id',p_message,'attachment_removed',true));
 end if;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.play80_owner_support_image(uuid,text,text), public.play80_owner_remove_support_image(uuid,uuid,text) from public,anon;
grant execute on function public.play80_owner_support_image(uuid,text,text), public.play80_owner_remove_support_image(uuid,uuid,text) to authenticated;
CREATE OR REPLACE FUNCTION public.play80_read_private_screenshot(p_kind text, p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid(); staff boolean; b bytea;
begin
 if v_uid is null then raise exception 'Login required'; end if;
 select exists(select 1 from auth.users where id=v_uid and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and raw_app_meta_data->>'role' in ('owner','admin')) into staff;
 if p_kind='demo' then select screenshot into b from private.play80_demo_request_details where request_id=p_id and (staff or user_id=v_uid);
 elsif p_kind='support' then select screenshot into b from private.play80_support_screenshots where message_id=p_id and removed_at is null and (staff or user_id=v_uid);
 else raise exception 'Invalid screenshot kind'; end if;
 return encode(b,'base64');
end $function$
;
CREATE OR REPLACE FUNCTION public.play80_owner_threads(p_search text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  perform private.play80_require_staff_read();

  if coalesce(btrim(p_search),'') ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}(select 1 from private.play80_support_threads where user_id=btrim(p_search)::uuid)
    and exists(select 1 from auth.users where id=auth.uid() and raw_app_meta_data->>'role'='owner') then
    return coalesce((select jsonb_build_array(jsonb_build_object('user_id',p.id,'username',p.username,
      'full_name',p.full_name,'preview','নতুন কথোপকথন','message_count',0,'needs_attention',false))
      from public.profiles p where p.id=btrim(p_search)::uuid),'[]'::jsonb);
   end if;
  end if;
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.at desc)
    from (select s.user_id, s.latest_id, left(s.preview,120) preview, s.at,
      s.needs_attention, s.message_count, p.username,p.full_name
      from private.play80_support_threads s left join public.profiles p on p.id=s.user_id
      where coalesce(btrim(p_search),'')='' or s.user_id::text ilike '%'||btrim(p_search)||'%'
          or p.username ilike '%'||btrim(p_search)||'%'
      order by s.at desc limit 100) t),'[]'::jsonb);
end;
$function$
;
 then
   if not exists(select 1 from private.play80_support_threads where user_id=btrim(p_search)::uuid)
    and exists(select 1 from auth.users where id=auth.uid() and raw_app_meta_data->>'role'='owner') then
    return coalesce((select jsonb_build_array(jsonb_build_object('user_id',p.id,'username',p.username,
      'full_name',p.full_name,'preview','নতুন কথোপকথন','message_count',0,'needs_attention',false))
      from public.profiles p where p.id=btrim(p_search)::uuid),'[]'::jsonb);
  end if;
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.at desc)
    from (select s.user_id, s.latest_id, left(s.preview,120) preview, s.at,
      s.needs_attention, s.message_count, p.username,p.full_name
      from private.play80_support_threads s left join public.profiles p on p.id=s.user_id
      where coalesce(btrim(p_search),'')='' or s.user_id::text ilike '%'||btrim(p_search)||'%'
          or p.username ilike '%'||btrim(p_search)||'%'
      order by s.at desc limit 100) t),'[]'::jsonb);
end;
$function$
;
