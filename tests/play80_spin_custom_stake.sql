begin;
do $test$
declare u uuid:=gen_random_uuid(); k uuid; result jsonb; stake bigint; expected bigint:=1000000; counts integer[]; round_id uuid; amount bigint; expected_reward bigint;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Spin fixture','address','Test address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0)
 on conflict(user_id) do update set balance=excluded.balance,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 for test_case in 1..3 loop
  result:=public.play80_timed_spin(case when test_case=1 then 'read' else 'next' end,round_id);
  round_id:=(result->>'id')::uuid;
  if result->>'phase'<>'bet' or (result->>'ms')::numeric not between 5500 and 6000 or result->>'sector' is not null then raise exception 'bad opening'; end if;
  amount:=(array[17,200,999])[test_case];
  begin perform public.play80_timed_spin('bet',round_id,1001);raise exception 'Out-of-range stake accepted';exception when others then if sqlerrm<>'এই বেট গ্রহণ করা যায়নি' then raise;end if;end;
  result:=public.play80_timed_spin('bet',round_id,amount::integer);
  if (result->>'balance')::bigint<>expected-amount then raise exception 'missing initial debit'; end if;
  result:=public.play80_timed_spin('bet',round_id,amount::integer);
  if (result->>'balance')::bigint<>expected-amount then raise exception 'duplicate debit'; end if;
  expected_reward:=(array[0,amount,5*amount])[test_case];
  update private.spin_time_live set closes=clock_timestamp()-interval '1 second',sector=(array[0,2,1])[test_case],reward=expected_reward where user_id=u;
  result:=public.play80_timed_spin('read');
  if result->>'phase'<>'spin' or result->>'reward' is not null or (result->>'balance')::bigint<>expected-amount then raise exception 'premature payout'; end if;
  update private.spin_time_live set closes=clock_timestamp()-interval '5 seconds' where user_id=u;
  perform private.spin_time_finish(u);perform private.spin_time_finish(u);
  result:=public.play80_timed_spin('read');expected:=expected-amount+expected_reward;
  if result->>'phase'<>'result' or (result->>'balance')::bigint<>expected or (result->>'reward')::bigint<>expected_reward then raise exception 'bad landing'; end if;
 end loop;
 if (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_spin_entry')<>3 then raise exception 'stake count'; end if;
 if (select count(*) from public.wallet_transactions where user_id=u and transaction_type in ('demo_spin_win','demo_spin_return'))<>2 then raise exception 'award count'; end if;
 result:=public.play80_timed_spin('next',round_id);update private.spin_time_live set closes=now()-interval '10 seconds' where user_id=u;
 result:=public.play80_timed_spin('read');
 if (result->>'balance')::bigint<>expected or (result->>'stake')::integer<>0 then raise exception 'charged without a bet'; end if;
end $test$;
rollback;
