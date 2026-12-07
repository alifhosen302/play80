-- Additive, demo-only support ticket workflow. Existing chats and wallet rules remain unchanged.
create table private.play80_support_tickets(
 id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
 message_id uuid not null unique references public.play80_support_messages(id) on delete cascade,
 topic text not null, status text not null default 'new' check(status in ('new','reviewing','resolved')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table private.play80_support_tickets enable row level security;
revoke all on private.play80_support_tickets from public,anon,authenticated;
create or replace function public.play80_support_ticket_submit(p_id uuid,p_topic text,p_details text,p_image text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); o uuid; m uuid; b bytea; old_user uuid; old_status text; body text;
begin
 if u is null or not exists(select 1 from auth.users x where x.id=u and not x.is_anonymous and x.email_confirmed_at is not null
 and coalesce(x.raw_app_meta_data->>'role','player') in ('player','dsr') and (x.banned_until is null or x.banned_until<=now())) then raise exception 'Verified player login required';end if;
 if p_id is null or p_topic not in ('ডিপোজিট','উইথড্র','গেমস','রেফারেল','বোনাস ও রিওয়ার্ড','টার্নওভার','অ্যাকাউন্ট','টুর্নামেন্ট','কয়েন ট্রান্সফার','অন্যান্য','Owner-এর সাহায্য') or coalesce(length(btrim(p_details)),0) not between 1 and 750 then raise exception 'Invalid support ticket';end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,803));
 select user_id,status into old_user,old_status from private.play80_support_tickets where id=p_id;
 if found then
  if old_user<>u then raise exception 'Invalid ticket';end if;
  return jsonb_build_object('ok',true,'id',p_id,'status',old_status);
 end if;
 select id into o from auth.users where raw_app_meta_data->>'role'='owner' and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) order by id limit 1;
 if o is null then raise exception 'Support unavailable';end if;
 if p_image is not null then b:=private.play80_decode_demo_screenshot(p_image);end if;
 body:=case when p_image is null then '' else '[স্ক্রিনশট সংযুক্ত] ' end||'PLAY80 SUPPORT TICKET #'||p_id||E'\nবিভাগ: '||p_topic||E'\n'||btrim(p_details);
 insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category) values(u,u,'player',body,'general') returning id into m;
 insert into private.play80_support_tickets(id,user_id,message_id,topic) values(p_id,u,m,p_topic);
 if b is not null then insert into private.play80_support_screenshots(message_id,user_id,screenshot) values(m,u,b);end if;
 insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,automatic_step)
 values(u,o,'owner','ধন্যবাদ। আপনার '||p_topic||' সংক্রান্ত তথ্য গ্রহণ করা হয়েছে। PLAY80 Management আপনার অভিযোগ যাচাই করে যত দ্রুত সম্ভব সমাধানের চেষ্টা করবে। টিকেট: #'||p_id,'general','received');
 return jsonb_build_object('ok',true,'id',p_id,'status','new');
end $$;
create or replace function public.play80_support_ticket_status(p_id uuid,p_status text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); t private.play80_support_tickets%rowtype; staff boolean;
begin
 if u is null then raise exception 'Login required';end if;
 select * into t from private.play80_support_tickets where id=p_id;
 if not found then raise exception 'Ticket not found';end if;
 select exists(select 1 from auth.users where id=u and raw_app_meta_data->>'role' in ('owner','admin') and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now())) into staff;
 if not staff and t.user_id<>u then raise exception 'Access denied';end if;
 if p_status is not null then
  if not staff or p_status not in ('reviewing','resolved') then raise exception 'Staff required';end if;
  perform private.play80_require_staff_read();
  update private.play80_support_tickets set status=p_status,updated_at=now() where id=p_id returning * into t;
  insert into public.owner_audit_log(actor_id,action,object_type,object_id,details) values(u,'support_ticket_status','user',t.user_id,jsonb_build_object('ticket',p_id,'status',p_status));
 end if;
 return jsonb_build_object('id',t.id,'status',t.status,'topic',t.topic,'created_at',t.created_at);
end $$;
create or replace function public.play80_support_my_snapshot()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr') and (banned_until is null or banned_until<=now())) then raise exception 'Verified player login required';end if;
 return jsonb_build_object(
 'name',(select coalesce(display_name,username) from public.profiles where id=u),
 'username',(select username from public.profiles where id=u),
 'requests',coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc) from (select id,request_kind,amount,status,created_at from public.demo_wallet_requests where user_id=u order by created_at desc limit 30) q),'[]'::jsonb),
 'referrals',coalesce((select jsonb_agg(to_jsonb(r) order by r.registered_at desc) from (select p.username,d.registered_at,d.bonus,d.awarded_at from private.play80_referral_deposits d left join public.profiles p on p.id=d.new_player where d.referrer=u order by d.registered_at desc limit 50) r),'[]'::jsonb),
 'transfers',coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc) from (select id,delta,created_at,transaction_type from public.wallet_transactions where user_id=u and (transaction_type ilike '%transfer%' or transaction_type ilike '%staff%') order by created_at desc limit 30) t),'[]'::jsonb),
 'tournaments',coalesce((select jsonb_agg(to_jsonb(t) order by t.starts_at desc) from (select game_code,title,status,starts_at,ends_at,entry_fee,prize_cap,announced_rules from public.tournaments where status in ('registration','active','scheduled','open','running') order by starts_at desc limit 30) t),'[]'::jsonb)
 );
end $$;
revoke all on function public.play80_support_ticket_submit(uuid,text,text,text),public.play80_support_ticket_status(uuid,text),public.play80_support_my_snapshot() from public,anon;
grant execute on function public.play80_support_ticket_submit(uuid,text,text,text),public.play80_support_ticket_status(uuid,text),public.play80_support_my_snapshot() to authenticated;
