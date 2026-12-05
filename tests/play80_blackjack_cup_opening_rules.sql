begin;
do $test$
declare u uuid:=gen_random_uuid(); id uuid; r jsonb; m integer; counts integer[]:=array[0,0,0,0]; expected bigint:=1000000;
 step integer; wins integer:=0; vgame text; chosen integer;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Plinko fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0) on conflict(user_id) do update set balance=expected,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 for n in 1..4 loop
   id:=gen_random_uuid();
   r:=public.play80_arcade_round('blackjack','start',null,id,null,100);
   assert coalesce((r->'state'->>'intro_loss')::boolean,false)=(n<=3);
   r:=public.play80_arcade_round('blackjack','stand',(r->>'id')::uuid,null,(r->>'revision')::int,null);
   if n<=3 then assert (r->>'reward')::int=0;end if;
   id:=gen_random_uuid();
   r:=public.play80_orchard('cups2','start',id,100);
   assert (r->>'intro_cup')::boolean=(n<=3);
   select secret[1] into chosen from private.play80_orchard_rounds where play80_orchard_rounds.id=(r->>'id')::uuid;
   r:=public.play80_orchard('cups2','pick',id,null,0,chosen);
   if n<=3 then
     assert (r->>'paid')::int=0 and (r->>'final_cup')::int<>chosen;
   else assert (r->>'paid')::int=180 and r->>'final_cup' is null;end if;
   assert r=public.play80_orchard('cups2','pick',id,null,0,chosen);
 end loop;
end $test$;
rollback;
