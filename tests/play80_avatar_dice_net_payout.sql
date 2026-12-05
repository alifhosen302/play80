begin;
do $test$
declare u uuid:=gen_random_uuid(); id uuid; r jsonb; start_balance bigint:=1000; n integer;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Dice fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,start_balance,0) on conflict(user_id) do update set balance=start_balance,held_balance=0;
 insert into public.turnover_records(user_id,required,completed) values(u,1000,0) on conflict(user_id) do update set required=1000,completed=0,closed_at=null;
 perform set_config('request.jwt.claim.sub',u::text,true);
 for n in 1..4 loop
   r:=public.play80_avatar_dice();id:=(r->>'id')::uuid;
   perform public.play80_avatar_dice(id,'low',100,gen_random_uuid());
   if n in (2,3) then perform public.play80_avatar_dice(id,'high',100,gen_random_uuid()); end if;
   if n=4 then perform public.play80_avatar_dice(id,'seven',20,gen_random_uuid()); end if;
   update private.avatar_dice_sessions set outcome=case when n<=2 then 'low' else 'seven' end,deadline=clock_timestamp()-interval '1 second' where user_id=u;
   perform private.play80_settle_avatar_dice(u);
   perform private.play80_settle_avatar_dice(u);
   start_balance:=start_balance+(array[80,-30,-200,-20])[n];
   assert (select balance from public.demo_wallets where user_id=u)=start_balance, 'Wrong balance';
 end loop;
 assert (select completed from public.turnover_records where user_id=u)=80, 'Turnover must use net winnings only';
end $test$;
rollback;
