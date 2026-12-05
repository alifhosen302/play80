begin;
do $test$
declare owner_id uuid:=gen_random_uuid(); customer uuid:=gen_random_uuid(); outsider uuid:=gen_random_uuid(); u uuid; idx integer:=0; msg uuid; denied boolean:=false;
begin
 foreach u in array array[owner_id,customer,outsider] loop
  idx:=idx+1;
  insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
  values(u,u||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Support fixture','address','Test address','phone_number','0980000000'||idx,'username','fixture_'||left(replace(u::text,'-',''),12)),false);
 end loop;
 update auth.users set raw_app_meta_data='{"role":"owner"}' where id=owner_id;
 perform set_config('request.jwt.claim.sub',owner_id::text,true);
 assert (public.play80_owner_threads(customer::text)->0->>'message_count')::int=0;
 perform public.play80_owner_threads('some-invalid-id');
 msg:=(public.play80_owner_support_image(customer,'test','/9j/')->>'id')::uuid;
 assert public.play80_read_private_screenshot('support',msg)='/9j/';
 perform set_config('request.jwt.claim.sub',outsider::text,true);
 assert public.play80_read_private_screenshot('support',msg) is null;
 begin perform public.play80_owner_support_image(customer,'test','/9j/'); exception when others then denied:=true;end;
 assert denied;
 perform set_config('request.jwt.claim.sub',customer::text,true);
 assert public.play80_read_private_screenshot('support',msg)='/9j/';
 update private.play80_support_screenshots set removed_at=now() where message_id=msg;
 assert public.play80_read_private_screenshot('support',msg) is null;
end $test$;
rollback;
