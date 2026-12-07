begin;
do $test$
declare p uuid:=gen_random_uuid(); p2 uuid:=gen_random_uuid(); n bigint; b bigint;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(p,p::text||'@example.invalid',null,'{"role":"player"}',jsonb_build_object('full_name','Welcome QA','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(p::text,'-',''),12)),false);
 assert not exists(select 1 from public.owner_audit_log where object_id=p and details->>'source'='registration_inbox_pack_v1');
 select balance into b from public.demo_wallets where user_id=p;
 update auth.users set email_confirmed_at=now() where id=p;
 assert (select balance from public.demo_wallets where user_id=p)=b+58;
 assert (select count(*) from public.owner_audit_log where object_id=p and details->>'source'='registration_inbox_pack_v1')=3;
 assert (select count(*) from public.play80_support_messages m join public.owner_audit_log a on a.details->>'message_id'=m.id::text where m.user_id=p and m.sender_role='owner' and a.details->>'source'='registration_inbox_pack_v1')=3;
 assert exists(select 1 from public.play80_support_messages where user_id=p and body like 'Welcome QA,%');
 update auth.users set email_confirmed_at=now() where id=p;
 assert (select count(*) from public.owner_audit_log where object_id=p and details->>'source'='registration_inbox_pack_v1')=3;
 assert (select balance from public.demo_wallets where user_id=p)=b+58;
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(p2,p2::text||'@example.invalid',null,'{"role":"player"}',jsonb_build_object('full_name','Prior Pack QA','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(p2::text,'-',''),12)),false);
 insert into public.owner_audit_log(actor_id,action,object_type,object_id,details)
 select id,'owner_message','user',p2,'{"source":"owner_confirmed_inbox_campaign_20261207"}' from auth.users where raw_app_meta_data->>'role'='owner' limit 1;
 update auth.users set email_confirmed_at=now() where id=p2;
 assert not exists(select 1 from public.owner_audit_log where object_id=p2 and details->>'source'='registration_inbox_pack_v1');
 assert not has_function_privilege('authenticated','private.play80_registration_inbox_pack()','execute');
end $test$;
rollback;
