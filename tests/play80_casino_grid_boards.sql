begin;
do $test$
declare u uuid:=gen_random_uuid(); id uuid; r jsonb; m integer; counts integer[]:=array[0,0,0,0]; expected bigint:=1000000;
 step integer; wins integer:=0; vgame text;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Plinko fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,expected,0) on conflict(user_id) do update set balance=expected,held_balance=0;
 perform set_config('request.jwt.claim.sub',u::text,true);
 foreach vgame in array array['apples','mines25','scratch25'] loop
  for n in 1..3 loop
   id:=gen_random_uuid();r:=public.play80_orchard(vgame,'start',id,1);
   for step in 0..(case when vgame='scratch25' then 24 else 0 end) loop
    r:=public.play80_orchard(vgame,'pick',id,null,step,step);
    if vgame='scratch25' then assert (r->'symbols'->>step::text)::int=5;end if;
   end loop;
   assert (r->>'paid')::int=0;
  end loop;
 end loop;
 for n in 1..100 loop
  id:=gen_random_uuid();r:=public.play80_orchard('scratch25','start',id,100);
  for step in 0..24 loop r:=public.play80_orchard('scratch25','pick',id,null,step,step);end loop;
  assert (r->>'paid')::int between 0 and 500;
  if (r->>'paid')::int>0 then wins:=wins+1;end if;
 end loop;
 assert wins=20;
end $test$;
rollback;
