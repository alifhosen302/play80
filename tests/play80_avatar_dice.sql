begin;
do $test$
declare u uuid:=gen_random_uuid(); k uuid:=gen_random_uuid(); r jsonb; id uuid; idx integer; sevens integer:=0; result jsonb;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous) values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Wheel Fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,100,0) on conflict(user_id) do update set balance=100,held_balance=0;
 insert into public.turnover_records(user_id,required,completed) values(u,100,0) on conflict(user_id) do update set required=100,completed=0,closed_at=null;
 perform set_config('request.jwt.claim.sub',u::text,true);
 r:=public.play80_avatar_dice();
 for idx in 1..200 loop
   id:=(r->>'id')::uuid;
   if idx=1 then
    r:=public.play80_avatar_dice(id,'low',10,k); r:=public.play80_avatar_dice(id,'low',10,k);
    r:=public.play80_avatar_dice(id,'seven',10,gen_random_uuid()); r:=public.play80_avatar_dice(id,'high',10,gen_random_uuid());
    if (r->>'balance')::int<>70 then raise exception 'invalid debit';end if;
   end if;
   update private.avatar_dice_sessions set deadline=now()-interval '1 second' where user_id=u;
   r:=public.play80_avatar_dice(); result:=r->'previous';
   if (result->>'a')::int+(result->>'b')::int=7 then sevens:=sevens+1;end if;
   if idx=1 and (r->>'balance')::int<>70+(case when sevens=1 then 50 else 20 end) then raise exception 'bad payout';end if;
   if idx%100=0 then if sevens<>15 then raise exception 'quota';end if;sevens:=0;end if;
 end loop;
end $test$;
rollback;