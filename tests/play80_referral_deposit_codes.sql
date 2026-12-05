begin;
do $test$
declare s uuid:=gen_random_uuid(); u uuid; dep uuid; tier bigint; phone text; initial_balance bigint; expected bigint:=0;
begin
 insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(s,s||'@example.invalid',now(),now()-interval '1 day','{"role":"player"}',jsonb_build_object('full_name','Referral sponsor','address','Test address','phone_number','09900000001','username','fixture_'||left(replace(s::text,'-',''),12)),false);
 assert (select balance from public.demo_wallets where user_id=s)=58;
 assert (select required from private.play80_turnover_items where user_id=s)=174;
 initial_balance:=(select balance from public.demo_wallets where user_id=s);
 foreach tier in array array[1000,5000] loop
  u:=gen_random_uuid();dep:=gen_random_uuid();phone:=case tier when 1000 then '09900000002' else '09900000003' end;
  insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
  values(u,u||'@example.invalid',now(),now(),'{"role":"player"}',jsonb_build_object('full_name','Referral player','address','Test address','phone_number',phone,'username','fixture_'||left(replace(u::text,'-',''),12),'play80_referral',replace(s::text,'-','')),false);
  assert (select referrer from private.play80_referral_deposits where new_player=u)=s;
  assert (select balance from public.demo_wallets where user_id=u)=58;
  insert into public.demo_wallet_requests(id,user_id,request_kind,amount,status) values(dep,u,'demo_credit',tier,'pending');
  update public.demo_wallet_requests set status='approved',reviewed_by=s,reviewed_at=now() where id=dep;
  expected:=expected+case tier when 1000 then 500 else 3000 end;
  assert (select balance from public.demo_wallets where user_id=s)=initial_balance+expected;
  dep:=gen_random_uuid();
  insert into public.demo_wallet_requests(id,user_id,request_kind,amount,status) values(dep,u,'demo_credit',tier,'pending');
  update public.demo_wallet_requests set status='approved',reviewed_by=s,reviewed_at=now() where id=dep;
  assert (select balance from public.demo_wallets where user_id=s)=initial_balance+expected;
 end loop;
 assert (select sum(required) from private.play80_turnover_items where user_id=s)=174+10500;
end $test$;
rollback;
