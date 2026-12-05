begin;
do $test$
declare u uuid:=gen_random_uuid(); id uuid; r jsonb; m integer; counts integer[]:=array[0,0,0,0]; expected bigint:=1000;
 slots integer[]:=array[5,2,0,1,2,0,1,5,1,0,2,1,0,2,5];
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Plinko fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0) on conflict(user_id) do update set balance=expected,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 for n in 1..100 loop
   id:=gen_random_uuid();
   r:=public.play80_plinko_play(id,1);
   m:=slots[1+(r->>'slot')::int];
   assert r->>'reward' is null and (r->>'balance')::int=expected-1;
   assert (public.play80_plinko_play(id,1)->>'balance')::int=expected-1;
   update private.plinko_plays set ready_at=clock_timestamp() where user_id=u and plinko_plays.id=(r->>'id')::uuid;
   r:=public.play80_plinko_play(id);
   expected:=expected-1+m;
   assert (r->>'reward')::int=m and (r->>'balance')::int=expected;
   counts[array_position(array[0,1,2,5],m)]:=counts[array_position(array[0,1,2,5],m)]+1;
 end loop;
 assert counts=array[55,20,20,5];
 assert (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_arcade_entry')=100;
end $test$;
rollback;
