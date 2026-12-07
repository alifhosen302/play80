begin;
do $test$
declare u uuid:=gen_random_uuid();r jsonb;rid uuid;k uuid; i int; s int; balance_before bigint; total_stake bigint; expected bigint; previous_a int;previous_b int;initial_a int;initial_b int;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Avatar fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 update public.demo_wallets set balance=100000,held_balance=0 where user_id=u;
 perform set_config('request.jwt.claim.sub',u::text,true);
 begin perform public.play80_avatar_dice(false);raise exception 'Missing acknowledgement accepted';exception when others then if sqlerrm<>'Accept the disclosed Avatar Dice rules first' then raise;end if;end;
 -- Previously opened legacy round must keep its original outcome even when a new client arrives.
 r:=public.play80_avatar_dice();rid:=(r->>'id')::uuid;
 select face_a,face_b into previous_a,previous_b from private.avatar_dice_sessions where user_id=u;
 perform public.play80_avatar_dice(rid,'low',1,gen_random_uuid());
 update private.avatar_dice_sessions set deadline=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_avatar_dice(true);
 assert (r#>>'{previous,a}')::int=previous_a and (r#>>'{previous,b}')::int=previous_b;
 assert (r->>'intro_remaining')::int=50;
 -- Empty round not counted.
 update private.avatar_dice_sessions set deadline=clock_timestamp()-interval '1 second' where user_id=u;
 r:=public.play80_avatar_dice(true);assert (r->>'intro_remaining')::int=50;
 for i in 1..51 loop
  rid:=(r->>'id')::uuid;k:=gen_random_uuid();
  select balance into balance_before from public.demo_wallets where user_id=u;
  select face_a,face_b into initial_a,initial_b from private.avatar_dice_sessions where user_id=u;
  total_stake:=10;
  case i%6
    when 1 then r:=public.play80_avatar_dice(true,rid,'low',10,k);
    when 2 then r:=public.play80_avatar_dice(true,rid,'high',10,k);
    when 3 then r:=public.play80_avatar_dice(true,rid,'seven',10,k);
    when 4 then r:=public.play80_avatar_dice(true,rid,'low',10,k);perform public.play80_avatar_dice(true,rid,'high',10,gen_random_uuid());total_stake:=20;
    when 5 then r:=public.play80_avatar_dice(true,rid,'low',10,k);perform public.play80_avatar_dice(true,rid,'seven',10,gen_random_uuid());total_stake:=20;
    else r:=public.play80_avatar_dice(true,rid,'low',10,k);perform public.play80_avatar_dice(true,rid,'high',10,gen_random_uuid());perform public.play80_avatar_dice(true,rid,'seven',10,gen_random_uuid());total_stake:=30;
  end case;
  assert (select balance from public.demo_wallets where user_id=u)=balance_before-total_stake;
  perform public.play80_avatar_dice(true,rid,case i%6 when 2 then 'high' when 3 then 'seven' else 'low' end,10,k);
  assert (select balance from public.demo_wallets where user_id=u)=balance_before-total_stake;
  if i=1 then begin perform public.play80_avatar_dice(rid,'low',10,gen_random_uuid());raise exception 'Legacy wager accepted';exception when others then if sqlerrm<>'Updated disclosed rules required for this round' then raise;end if;end;end if;
  update private.avatar_dice_sessions set deadline=clock_timestamp()-interval '1 second' where user_id=u;
  perform private.play80_settle_avatar_dice(u);perform private.play80_settle_avatar_dice(u);
  r:=public.play80_avatar_dice(true);s:=(r#>>'{previous,a}')::int+(r#>>'{previous,b}')::int;
  if i<=50 and i%6<>0 then
    case i%6 when 1 then assert s>7;when 2 then assert s<7;when 3 then assert s<>7;when 4 then assert s=7;when 5 then assert s>7;end case;
    assert (r#>>'{previous,scripted}')::boolean;
    assert (r#>>'{previous,won}')::bigint=0;
  else
    assert (r#>>'{previous,a}')::int=initial_a and (r#>>'{previous,b}')::int=initial_b;
    assert not (r#>>'{previous,scripted}')::boolean;
  end if;
  assert (r->>'intro_remaining')::int=greatest(0,50-i);
  assert (select balance from public.demo_wallets where user_id=u)=balance_before-total_stake+(r#>>'{previous,won}')::bigint;
 end loop;
end $test$;
rollback;
