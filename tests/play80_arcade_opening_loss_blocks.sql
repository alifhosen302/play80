begin;
do $test$
declare s uuid:=gen_random_uuid(); g text; n integer; wins integer; response jsonb; k uuid; choice jsonb;
begin
 insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(s,s||'@example.invalid',now(),now()-interval '1 day','{"role":"player"}',jsonb_build_object('full_name','Referral sponsor','address','Test address','phone_number','09900000001','username','fixture_'||left(replace(s::text,'-',''),12)),false);
 perform set_config('request.jwt.claim.sub',s::text,true);
 update public.demo_wallets set balance=100000 where user_id=s;
 foreach g in array array['carnival','slots','keno'] loop
  choice:=case when g='keno' then '{"numbers":[1,2,3,4]}'::jsonb else '{}'::jsonb end;
  wins:=0;
  for n in 1..103 loop
   k:=gen_random_uuid();response:=public.play80_demo_arcade(k,g,10,choice);
   assert response=public.play80_demo_arcade(k,g,10,choice);
   if n<=3 then assert (response->>'reward')::int=0;end if;
   if (response->>'reward')::int>10 then wins:=wins+1;end if;
  end loop;
  assert wins=20;
 end loop;
end $test$;
rollback;
