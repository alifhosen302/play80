begin;
do $test$
declare u uuid; sponsor uuid:=gen_random_uuid(); dep uuid; tier bigint; base bigint; prize bigint; total bigint; req bigint; rem uuid;
begin
 insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(sponsor,sponsor||'@example.invalid',now(),now()-interval '1 day','{"role":"player"}',jsonb_build_object('full_name','Test sponsor','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(sponsor::text,'-',''),12)),false);
 foreach tier in array array[1000,5000] loop
  u:=gen_random_uuid();
  insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
  values(u,u||'@example.invalid',now(),now(),'{"role":"player"}',jsonb_build_object('full_name','Test player','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12),'play80_referral',replace(sponsor::text,'-','')),false);
  select balance into base from public.demo_wallets where user_id=u;
  prize:=tier*5;total:=tier+prize;req:=total*case tier when 1000 then 3 else 5 end;
  insert into public.demo_wallet_requests(user_id,request_kind,amount,status) values(u,'demo_credit',tier,'pending') returning id into dep;
  update public.demo_wallets set balance=balance+tier where user_id=u;
  update public.demo_wallet_requests set status='approved',reviewed_by=sponsor,reviewed_at=now() where id=dep;
  assert (select balance from public.demo_wallets where user_id=u)=base+total,'Deposit and bonus';
  assert (select count(*) from public.bonus_transactions where user_id=u)=1;
  assert (select required from private.play80_turnover_items where user_id=u and source='first_deposit_bonus')=req,'Exact combined turnover';
  assert (select bonus from private.play80_referral_deposits where new_player=u)=case tier when 1000 then 500 else 3000 end;
  perform set_config('request.jwt.claim.sub',u::text,true);
  assert (public.play80_my_rewards()->>'first_bonus_amount')::bigint=prize;
  assert private.play80_withdrawable_coins(u)=0;
  begin perform public.submit_demo_wallet_request('demo_debit',500,'Fixture only');raise exception 'Guard failed';exception when others then if sqlerrm<>'PLAY80_TURNOVER_PENDING' then raise;end if;end;
  perform private.play80_record_turnover(u,'referral_bonus','fixture:'||u,500);
  update private.play80_turnover_items set completed=required where user_id=u and source_key='fixture:'||u;
  assert private.play80_withdrawable_coins(u)=500,'Only completed credit released';
  begin perform public.submit_demo_wallet_request('demo_debit',501,'Fixture only');raise exception 'Guard failed';exception when others then if sqlerrm<>'PLAY80_TURNOVER_PENDING' then raise;end if;end;
  rem:=public.submit_demo_wallet_request('demo_debit',500,'Fixture only');
  assert private.play80_withdrawable_coins(u)=0,'Held coins cannot be reserved twice';
  update public.demo_wallets set balance=balance-500,held_balance=held_balance-500 where user_id=u;
  update public.demo_wallet_requests set status='approved',reviewed_by=sponsor,reviewed_at=now() where id=rem;
  assert private.play80_withdrawable_coins(u)=0,'Released credit cannot be used twice';
  update private.play80_turnover_items set completed=required where user_id=u and voided_at is null;
  assert private.play80_withdrawable_coins(u)=(select balance-held_balance from public.demo_wallets where user_id=u),'All balance available once all requirements clear';
  insert into public.demo_wallet_requests(user_id,request_kind,amount,status) values(u,'demo_credit',5000,'pending') returning id into dep;
  update public.demo_wallet_requests set status='approved',reviewed_by=sponsor,reviewed_at=now() where id=dep;
  assert (select count(*) from public.bonus_transactions where user_id=u)=1,'No duplicate first bonus';
 end loop;
end $test$;
rollback;
