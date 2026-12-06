-- PLAY80 support welcome flow: preserve all existing messages and extend only the automatic reply state.
set local lock_timeout='2s';
set local statement_timeout='20s';

alter table public.play80_support_messages
  drop constraint if exists play80_support_messages_automatic_step_check;
alter table public.play80_support_messages
  add constraint play80_support_messages_automatic_step_check
  check (automatic_step in ('choose','deposit','withdraw','other','received')) not valid;
alter table public.play80_support_messages
  validate constraint play80_support_messages_automatic_step_check;

create or replace function public.play80_send_support_message(p_body text,p_category text default 'general')
returns jsonb
language plpgsql
security definer
set search_path=''
as $$
declare
  v_uid uuid:=auth.uid();
  v_id uuid;
  v_owner uuid;
  v_previous text;
  v_step text;
  v_reply text;
  v_body text:=btrim(coalesce(p_body,''));
  v_has_welcome boolean:=false;
begin
  if v_uid is null or not exists(
    select 1 from auth.users u where u.id=v_uid
      and u.email_confirmed_at is not null and not u.is_anonymous
      and (u.banned_until is null or u.banned_until<=now())
      and coalesce(u.raw_app_meta_data->>'role','player') in ('player','dsr')
  ) then
    raise exception 'Verified player login required';
  end if;
  if coalesce(p_category,'') not in ('general','account_deletion') then
    raise exception 'Invalid category';
  end if;
  if length(v_body) not between 1 and 1000 then
    raise exception 'Message length 1-1000';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_uid::text,803));
  select automatic_step into v_previous
    from public.play80_support_messages
    where user_id=v_uid and sender_role='owner' and automatic_step is not null
    order by created_at desc,id desc limit 1;
  select exists(
    select 1 from public.play80_support_messages
    where user_id=v_uid and sender_role='owner' and automatic_step='choose'
  ) into v_has_welcome;

  insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,created_at)
    values(v_uid,v_uid,'player',v_body,p_category,clock_timestamp())
    returning id into v_id;

  if p_category='general' then
    select id into v_owner from auth.users
      where raw_app_meta_data->>'role'='owner'
        and email_confirmed_at is not null and not is_anonymous
        and (banned_until is null or banned_until<=now())
      order by id limit 1;

    if v_owner is not null then
      if not v_has_welcome then
        insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,automatic_step,created_at)
          values(v_uid,v_owner,'owner','PLAY80 সাপোর্টে স্বাগতম। কী নিয়ে সাহায্য চান? নিচের অপশন থেকে বেছে নিন।','general','choose',clock_timestamp());

        if lower(v_body) not in ('হ্যালো','হাই','hello','hi','hey','সালাম','আসসালামু আলাইকুম') then
          insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,automatic_step,created_at)
            values(v_uid,v_owner,'owner','ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন।','general','received',clock_timestamp());
        end if;

      else
        if v_body='অপশন বদলান' then
          v_step:='choose';
          v_reply:='PLAY80 সাপোর্টে স্বাগতম। কী নিয়ে সাহায্য চান? নিচের অপশন থেকে বেছে নিন।';
        elsif v_body in ('ডিপোজিট','ডিপোজিট সমস্যা') then
          v_step:='deposit';
          v_reply:='ডিপোজিটের পর কয়েন যোগ হয়নি, ভুল পরিমাণ দেখাচ্ছে, নাকি অন্য কোনো সমস্যা? কত কয়েনের জন্য অনুরোধ করেছেন ও কখন করেছেন, তা লিখুন। অ্যাপে অনুরোধ নম্বর দেখা গেলে সেটিও দিন।';
        elsif v_body in ('উইথড্রয়াল','উইথড্র সমস্যা','উইথড্রয়াল সমস্যা') then
          v_step:='withdraw';
          v_reply:='উইথড্রয়াল অনুরোধ আটকে আছে, বাতিল হয়েছে, নাকি কয়েন ফেরত আসেনি? কত কয়েনের জন্য অনুরোধ করেছেন, কখন করেছেন এবং অ্যাপে এখন কী অবস্থা দেখাচ্ছে, তা লিখুন।';
        elsif v_body='অন্যান্য' then
          v_step:='other';
          v_reply:='কোন গেম বা পেজে সমস্যা হচ্ছে এবং কী করলে সমস্যাটি দেখা দেয়, একটু লিখুন। লগইন, বোনাস, গেম বা অ্যাপের অন্য যেকোনো সমস্যা এখানে জানাতে পারবেন। দরকার হলে ছবি আইকন থেকে অ্যাপের স্ক্রিনশট দিন।';
        elsif v_previous in ('deposit','withdraw','other','choose','received') then
          v_step:='received';
          v_reply:='ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন।';
        end if;

        if v_step is not null then
          insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category,automatic_step,created_at)
            values(v_uid,v_owner,'owner',v_reply,'general',v_step,clock_timestamp());
        end if;
      end if;
    end if;
  end if;

  return jsonb_build_object('ok',true,'id',v_id);
end
$$;

revoke all on function public.play80_send_support_message(text,text) from public,anon;
grant execute on function public.play80_send_support_message(text,text) to authenticated;
