set local lock_timeout='2s';
set local statement_timeout='20s';
create table private.play80_demo_request_details (
 request_id uuid primary key references public.demo_wallet_requests(id),
 user_id uuid not null,
 provider text not null check(provider in ('bkash','nagad')),
 method text not null check(method in ('send','cashout')),
 screenshot bytea check(screenshot is null or octet_length(screenshot) between 3 and 250000)
);
create table private.play80_support_screenshots (
 message_id uuid primary key references public.play80_support_messages(id),
 user_id uuid not null,
 screenshot bytea not null check(octet_length(screenshot) between 3 and 250000)
);
alter table private.play80_demo_request_details enable row level security;
alter table private.play80_support_screenshots enable row level security;
revoke all on private.play80_demo_request_details,private.play80_support_screenshots from public,anon,authenticated;
create function private.play80_decode_demo_screenshot(p_image text) returns bytea
language plpgsql immutable security invoker set search_path='' as $$
declare b bytea;
begin
 if p_image is null then return null; end if;
 if length(p_image)>333336 then raise exception 'Screenshot too large'; end if;
 b:=decode(p_image,'base64');
 if octet_length(b)<3 or octet_length(b)>250000 or substring(b from 1 for 3)<>decode('ffd8ff','hex') then raise exception 'Invalid JPEG screenshot'; end if;
 return b;
end $$;
revoke all on function private.play80_decode_demo_screenshot(text) from public,anon,authenticated;
create function public.play80_submit_demo_credit_details(p_amount bigint,p_reference text,p_provider text,p_method text,p_image text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); r jsonb; b bytea;
begin
 if v_uid is null or p_provider is null or p_provider not in ('bkash','nagad') or p_method is null or p_method not in ('send','cashout') then raise exception 'Invalid simulated method'; end if;
 b:=private.play80_decode_demo_screenshot(p_image);
 r:=public.play80_submit_demo_credit(p_amount,p_reference);
 if r->>'ok'='true' and r->>'request_id' is not null then
 insert into private.play80_demo_request_details(request_id,user_id,provider,method,screenshot)
 values((r->>'request_id')::uuid,v_uid,p_provider,p_method,b) on conflict(request_id) do nothing;
 end if;
 return r;
end $$;
create function public.play80_demo_request_details(p_ids uuid[]) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); staff boolean;
begin
 if v_uid is null or coalesce(cardinality(p_ids),0)>31 then raise exception 'Invalid request'; end if;
 select exists(select 1 from auth.users where id=v_uid and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and raw_app_meta_data->>'role' in ('owner','admin')) into staff;
 return coalesce((select jsonb_agg(jsonb_build_object('id',d.request_id,'provider',d.provider,'method',d.method,'has_image',d.screenshot is not null)) from private.play80_demo_request_details d where d.request_id=any(p_ids) and (staff or d.user_id=v_uid)),'[]'::jsonb);
end $$;
create function public.play80_send_support_screenshot(p_body text,p_image text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare r jsonb; b bytea; v_uid uuid:=auth.uid();
begin
 if v_uid is null or p_image is null then raise exception 'Login and image required'; end if;
 b:=private.play80_decode_demo_screenshot(p_image);
 r:=public.play80_send_support_message('[স্ক্রিনশট সংযুক্ত] '||coalesce(p_body,''),'general');
 insert into private.play80_support_screenshots(message_id,user_id,screenshot) values((r->>'id')::uuid,v_uid,b);
 return r;
end $$;
create function public.play80_read_private_screenshot(p_kind text,p_id uuid) returns text
language plpgsql stable security definer set search_path='' as $$
declare v_uid uuid:=auth.uid(); staff boolean; b bytea;
begin
 if v_uid is null then raise exception 'Login required'; end if;
 select exists(select 1 from auth.users where id=v_uid and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and raw_app_meta_data->>'role' in ('owner','admin')) into staff;
 if p_kind='demo' then select screenshot into b from private.play80_demo_request_details where request_id=p_id and (staff or user_id=v_uid);
 elsif p_kind='support' then select screenshot into b from private.play80_support_screenshots where message_id=p_id and (staff or user_id=v_uid);
 else raise exception 'Invalid screenshot kind'; end if;
 return encode(b,'base64');
end $$;
revoke all on function public.play80_submit_demo_credit_details(bigint,text,text,text,text), public.play80_demo_request_details(uuid[]), public.play80_send_support_screenshot(text,text), public.play80_read_private_screenshot(text,uuid) from public,anon;
grant execute on function public.play80_submit_demo_credit_details(bigint,text,text,text,text), public.play80_demo_request_details(uuid[]), public.play80_send_support_screenshot(text,text), public.play80_read_private_screenshot(text,uuid) to authenticated;
