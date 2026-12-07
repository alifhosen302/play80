begin;
do $test$
declare u uuid:=gen_random_uuid(); r jsonb; rid uuid; w bigint; reward bigint; s int;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Plinko fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 perform set_config('request.jwt.claim.sub',u::text,true);
 r:=public.play80_plinko_window();rid:=(r->>'round')::uuid;w:=(r->>'balance')::bigint;
 assert r->>'phase'='bet' and r->>'slot' is null and (r->>'ms')::numeric between 5000 and 6000;
 r:=public.play80_plinko_window(rid,10);
 assert r->>'stake'='10' and (r->>'balance')::bigint=w-10 and r->>'slot' is null;
 r:=public.play80_plinko_window(rid,10);assert (r->>'balance')::bigint=w-10;
 update private.play80_plinko_windows set closes_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window(rid,20);assert r->>'phase'='drop' and r->>'rejection'='Betting window closed' and r->>'reward' is null;
 s:=(r->>'slot')::int;
 update private.play80_plinko_windows set result_at=clock_timestamp()-interval '1 second',next_at=clock_timestamp()+interval '10 seconds' where user_id=u;
 update private.plinko_plays set ready_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window();reward:=(r->>'reward')::bigint;
 assert r->>'phase'='result' and (r->>'slot')::int=s and (r->>'balance')::bigint=w-10+reward;
 r:=public.play80_plinko_window();assert (r->>'balance')::bigint=w-10+reward;
 update private.play80_plinko_windows set next_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window();assert r->>'phase'='bet' and (r->>'round')::uuid<>rid and r->>'stake' is null;
 update private.play80_plinko_windows set closes_at=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_plinko_window();assert r->>'phase'='drop' and r->>'slot' is not null and (r->>'balance')::bigint=w-10+reward;
 assert (select count(*) from public.wallet_transactions where user_id=u and transaction_type='demo_arcade_entry')=1;
end $test$;
rollback;
