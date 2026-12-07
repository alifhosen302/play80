-- Automatically send the approved three-message onboarding pack when the
-- existing registration-bonus ledger entry is recorded. Never change balances.
create or replace function private.play80_registration_inbox_pack()
returns trigger language plpgsql security definer set search_path='' as $function$
declare owner_id uuid; player_name text; item text; message_id uuid;
begin
 if new.transaction_type<>'demo_registration_bonus' or new.delta<>58
    or new.operation_key is distinct from ('registration-bonus:'||new.user_id::text) then return new;end if;
 if not exists(select 1 from auth.users u where u.id=new.user_id and u.email_confirmed_at is not null and not u.is_anonymous
    and coalesce(u.raw_app_meta_data->>'role','player')='player') then return new;end if;
 select u.id into owner_id from auth.users u where u.raw_app_meta_data->>'role'='owner' and u.email_confirmed_at is not null
    and not u.is_anonymous and (u.banned_until is null or u.banned_until<=now()) order by u.created_at,u.id limit 1;
 if owner_id is null then return new;end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text,803));
 -- Players included in the explicitly approved Dec 7 campaign have all three already.
 if exists(select 1 from public.owner_audit_log a where a.object_id=new.user_id and a.action='owner_message'
  and a.details->>'source' in ('owner_confirmed_inbox_campaign_20261207','registration_inbox_pack_v1')) then return new;end if;
 select coalesce(nullif(btrim(p.display_name),''),nullif(btrim(p.username),''),'প্রিয় প্লেয়ার') into player_name from public.profiles p where p.id=new.user_id;
 player_name:=left(coalesce(player_name,'প্রিয় প্লেয়ার'),120);
 foreach item in array array[
 $msg$🎉 Welcome to PLAY80!

PLAY80 পরিবারে আপনাকে স্বাগতম। আমাদের বিভিন্ন গেম, টুর্নামেন্ট ও রিওয়ার্ড উপভোগ করুন। কোনো সমস্যায় Support-এর মাধ্যমে সরাসরি যোগাযোগ করুন।

শুভকামনায়,
PLAY80 Owner$msg$,
 $msg$🎁 PLAY80 – First Deposit Bonus

প্রথম যোগ্য ডেমো ডিপোজিটে বিশেষ বোনাস:

• ১,০০০ কয়েন + ৫,০০০ বোনাস = ৬,০০০ কয়েন।
• ৫,০০০ কয়েন + ২৫,০০০ বোনাস = ৩০,০০০ কয়েন।

প্রযোজ্য টার্নওভার ও বোনাসের নিয়ম অনুসরণ করতে হবে। এই ভার্চুয়াল কয়েনের কোনো নগদ মূল্য নেই। বাস্তব টাকা পাঠাবেন না।

— PLAY80 Management$msg$,
 player_name||$msg$, আপনাকেই আমাদের PLAY80 কমিউনিটিতে চাই! আপনিও আমাদের গেমের সুপারস্টার হয়ে উঠতে পারেন। নিজের সুবিধামতো খেলায় যোগ দিন এবং উপভোগ করুন।

শুভকামনায়,
PLAY80 Owner$msg$
 ] loop
  insert into public.play80_support_messages(user_id,sender_id,sender_role,body,category)
  values(new.user_id,owner_id,'owner',item,'general') returning id into message_id;
  insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
  values(owner_id,'owner_message','user',new.user_id,jsonb_build_object('note',item,'message_id',message_id,'source','registration_inbox_pack_v1'));
 end loop;
 return new;
end $function$;
revoke all on function private.play80_registration_inbox_pack() from public,anon,authenticated;
create trigger play80_registration_inbox_pack after insert on public.wallet_transactions for each row
when (new.transaction_type='demo_registration_bonus') execute function private.play80_registration_inbox_pack();
