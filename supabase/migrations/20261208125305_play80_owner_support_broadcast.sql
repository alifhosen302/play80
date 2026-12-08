-- Owner-only one-shot in-app notice delivery to existing player accounts.
-- No message is sent by this migration. Existing support receipts and wallet are unchanged.
create table private.play80_owner_broadcasts (
 operation_id uuid primary key,
 actor_id uuid not null references auth.users(id),
 body text not null check(char_length(body) between 1 and 1000),
 audience_key text not null,
 recipient_count integer not null check(recipient_count>0),
 created_at timestamptz not null default clock_timestamp()
);
alter table private.play80_owner_broadcasts enable row level security;
revoke all on private.play80_owner_broadcasts from public,anon,authenticated;
create function private.play80_require_broadcast_owner() returns void
language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
 and u.raw_app_meta_data->>'role'='owner') then
 raise exception 'Verified Owner required' using errcode='42501';end if;
end $$;
revoke all on function private.play80_require_broadcast_owner() from public,anon,authenticated;
create function private.play80_broadcast_audience() returns uuid[]
language sql stable security definer set search_path='' as $$
 select coalesce(array_agg(u.id order by u.id),'{}'::uuid[]) from auth.users u
 where coalesce(u.raw_app_meta_data->>'role','player')='player'
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
$$;
revoke all on function private.play80_broadcast_audience() from public,anon,authenticated;
create function public.play80_owner_broadcast_preview() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare audience uuid[];
begin
 perform private.play80_require_broadcast_owner();
 audience:=private.play80_broadcast_audience();
 return jsonb_build_object('count',cardinality(audience),'audience_key',md5(audience::text));
end $$;
revoke all on function public.play80_owner_broadcast_preview() from public,anon,authenticated;
grant execute on function public.play80_owner_broadcast_preview() to authenticated;
create function public.play80_owner_send_broadcast(p_pin text,p_body text,p_operation uuid,p_audience_key text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); audience uuid[]; msg text:=btrim(coalesce(p_body,'')); existing private.play80_owner_broadcasts%rowtype; sent integer;
begin
 perform private.play80_require_broadcast_owner();
 if p_operation is null or char_length(msg) not between 1 and 1000 or p_audience_key is null then raise exception 'Invalid broadcast';end if;
 if not private.play80_check_login_pin(p_pin) then return jsonb_build_object('ok',false,'code','pin');end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,809));
 select * into existing from private.play80_owner_broadcasts where operation_id=p_operation;
 if found then
  if existing.actor_id<>actor or existing.body<>msg or existing.audience_key<>p_audience_key then raise exception 'Operation mismatch';end if;
  return jsonb_build_object('ok',true,'count',existing.recipient_count,'duplicate',true);
 end if;
 audience:=private.play80_broadcast_audience();
 if md5(audience::text)<>p_audience_key then return jsonb_build_object('ok',false,'code','audience_changed');end if;
 if cardinality(audience)=0 then return jsonb_build_object('ok',false,'code','empty');end if;
 if exists(select 1 from private.play80_owner_broadcasts where actor_id=actor and created_at>now()-interval '30 seconds') then return jsonb_build_object('ok',false,'code','rate_limit');end if;
 insert into private.play80_owner_broadcasts(operation_id,actor_id,body,audience_key,recipient_count)
 values(p_operation,actor,msg,p_audience_key,cardinality(audience));
 -- The existing insert trigger serializes each user's thread. Stable UUID order avoids lock-order conflicts.
 insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category)
 select u,actor,'owner',msg,'general' from unnest(audience) as a(u) order by u;
 get diagnostics sent=row_count;
 if sent<>cardinality(audience) then raise exception 'Recipient count mismatch';end if;
 insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
 values(actor,'owner_broadcast','support_notice',p_operation,jsonb_build_object('recipient_count',sent));
 return jsonb_build_object('ok',true,'count',sent,'duplicate',false);
end $$;
revoke all on function public.play80_owner_send_broadcast(text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.play80_owner_send_broadcast(text,text,uuid,text) to authenticated;
