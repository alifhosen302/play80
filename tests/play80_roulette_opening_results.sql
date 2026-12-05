begin;
do $test$
declare u uuid:=gen_random_uuid(); id uuid; r jsonb; m integer; counts integer[]:=array[0,0,0,0]; expected bigint:=1000000;
 step integer; wins integer:=0; vgame text; chosen integer; now_epoch bigint; e bigint; amount bigint;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Plinko fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0) on conflict(user_id) do update set balance=expected,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 now_epoch:=floor(extract(epoch from clock_timestamp())/6)::bigint;
 update private.play80_roulette_rule_start set epoch=now_epoch-10;
 for n in 1..4 loop
   e:=now_epoch-5+n;
   insert into private.timed_table_rounds values('roulette',e,7) on conflict do nothing;
   insert into private.table_taps values(u,gen_random_uuid(),'roulette',e,10,7,null);
   select private.play80_roulette_landing(u,e,7) into chosen;
   if n<=3 then assert chosen<>7;else assert chosen=7;end if;
   assert private.play80_roulette_landing(u,e,7)=chosen;
   perform private.settle_table_taps(u);
   select sum(paid) into amount from private.table_taps where uid=u and epoch=e;
   assert amount=case when n<=3 then 0 else 360 end;
 end loop;
end $test$;
rollback;
