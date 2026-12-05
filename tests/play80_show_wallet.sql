begin;
do $test$
declare u uuid:=gen_random_uuid(); k uuid:=gen_random_uuid(); r jsonb; id uuid; b bigint; w bigint;
begin
 insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,is_anonymous) values(u,u::text||'@example.invalid',now(),'{"role":"player"}',jsonb_build_object('full_name','Wheel Fixture','address','Fixture address','phone_number','01700000000','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 insert into public.demo_wallets(user_id,balance,held_balance) values(u,100,0) on conflict(user_id) do update set balance=100,held_balance=0;
 insert into public.turnover_records(user_id,required,completed) values(u,100,0) on conflict(user_id) do update set required=100,completed=0,closed_at=null;
 perform set_config('request.jwt.claim.sub',u::text,true);
 r:=public.play80_show_wallet(); id:=(r->>'id')::uuid;
 if r->>'spot_rates' is not null or r->>'outcome' is not null then raise exception 'early reveal'; end if;
 if not exists(select 1 from private.show_sessions s where s.user_id=u and
    s.boost_value in (1,2,3,5) and s.spot_rates ?& array['1','2','5','10','coin','pachinko','gem','mega']
    and (s.spot_rates->>s.outcome)::int=s.multiplier) then raise exception 'invalid server draw'; end if;
 r:=public.play80_show_wallet(id,'2',10,k);
 if (r->>'balance')::int<>90 or not (r->>'accepted')::boolean then raise exception 'debit failed'; end if;
 r:=public.play80_show_wallet(id,'2',10,k);
 if (r->>'balance')::int<>90 then raise exception 'repeat debit'; end if;
 update private.show_sessions set outcome='2',multiplier=2,deadline=now()-interval '1 second' where user_id=u;
 perform private.play80_settle_show(u); r:=public.play80_show_wallet();
 if (r->>'balance')::int<>110 or r->>'outcome'<>'2' then raise exception 'settlement failed'; end if;
 r:=public.play80_show_wallet(id,'1',10,gen_random_uuid());
 if (r->>'accepted')::boolean then raise exception 'late bet'; end if;
 update private.show_sessions set deadline=now()-interval '10 seconds' where user_id=u;
 r:=public.play80_show_wallet(); id:=(r->>'id')::uuid;
 r:=public.play80_show_wallet(id,'2',25,gen_random_uuid());
 update private.show_sessions set outcome='5',deadline=now()-interval '1 second' where user_id=u;
 perform private.play80_settle_show(u); r:=public.play80_show_wallet();
 if (select completed from public.turnover_records where user_id=u)<>10 then raise exception 'net win turnover failed'; end if;
 if (r->>'balance')::int<>85 then raise exception 'loss settlement'; end if;
 update public.demo_wallets set balance=2000 where user_id=u;
 update private.show_sessions set deadline=now()-interval '10 seconds' where user_id=u;
 r:=public.play80_show_wallet(); id:=(r->>'id')::uuid;
 foreach b in array array[10,20,50,100,200,500,1000] loop
   r:=public.play80_show_wallet(id,'mega',b::integer,gen_random_uuid());
   if not (r->>'accepted')::boolean then raise exception 'chip rejected %',b; end if;
 end loop;
 if (r->>'balance')::int<>120 then raise exception 'chip total'; end if;
 update private.show_sessions set outcome='mega',multiplier=40,deadline=now()-interval '1 second' where user_id=u;
 perform private.play80_settle_show(u); r:=public.play80_show_wallet();
 if (r->>'balance')::int<>75320 then raise exception 'credit time payout'; end if;
 update private.show_sessions set deadline=now()-interval '10 seconds' where user_id=u;
 update public.demo_wallets set balance=350 where user_id=u;
 r:=public.play80_show_wallet(); id:=(r->>'id')::uuid;
 begin
   perform public.play80_show_group(id,'numbers',100,k);
   raise exception 'unexpected group acceptance';
 exception when raise_exception then
   if sqlerrm not like 'চারটি%' then raise; end if;
 end;
 r:=public.play80_show_wallet();
 if r->'bets'<>'{}'::jsonb or (r->>'balance')::int<>350 then raise exception 'partial group'; end if;
 r:=public.play80_show_group(id,'numbers',50,k);
 r:=public.play80_show_group(id,'numbers',50,k);
 if (r->>'balance')::int<>150 or r->'bets'<>'{"1":50,"2":50,"5":50,"10":50}'::jsonb then raise exception 'group mismatch'; end if;
 r:=public.play80_show_group(id,'bonuses',20,gen_random_uuid());
 if (r->>'balance')::int<>70 or (r->'bets'->>'mega')::int<>20 then raise exception 'bonus group mismatch'; end if;
end $test$;
rollback;
