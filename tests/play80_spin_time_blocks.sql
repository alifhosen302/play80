begin;
do $test$
declare u uuid:=gen_random_uuid(); k uuid; result jsonb; stake bigint; expected bigint:=1000000; counts integer[];
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Spin fixture','address','Test address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0)
 on conflict(user_id) do update set balance=excluded.balance,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 for block_no in 1..2 loop
  counts:=array[0,0,0];
  for n in 1..100 loop
   stake:=(array[1,5,50,1000])[1+(n%4)]; k:=gen_random_uuid();
   result:=public.play80_demo_spin(k,stake);
   if result<>public.play80_demo_spin(k,stake) then raise exception 'unstable retry'; end if;
   case (result->>'reward')::bigint/stake when 0 then counts[1]:=counts[1]+1; when 5 then counts[2]:=counts[2]+1; when 1 then counts[3]:=counts[3]+1; else raise exception 'unexpected multiplier'; end case;
   expected:=expected-stake+(result->>'reward')::bigint;
   if (result->>'balance')::bigint<>expected then raise exception 'balance mismatch'; end if;
  end loop;
  if counts<>array[60,5,35] then raise exception 'quota mismatch %',counts; end if;
 end loop;
 if (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_spin_entry')<>200 then raise exception 'duplicate stake'; end if;
end $test$;
rollback;
