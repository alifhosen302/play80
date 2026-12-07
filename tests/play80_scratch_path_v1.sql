begin;
do $test$
declare u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); rid uuid; r jsonb; w bigint; c integer; i integer;
begin
 insert into auth.users(id,email,email_confirmed_at,created_at,raw_app_meta_data,raw_user_meta_data,is_anonymous)
 values(u,u||'@example.invalid',now(),now(),'{"role":"player"}',jsonb_build_object('full_name','Scratch fixture','address','Test address','phone_number','09900000001','username','fixture_'||left(replace(u::text,'-',''),12)),false);
 perform set_config('request.jwt.claim.sub',u::text,true);
 r:=public.play80_scratch_path(v);
 assert r->>'intro_remaining'='3';
 w:=(r->>'balance')::bigint;
 for i in 1..3 loop
  rid:=gen_random_uuid();r:=public.play80_scratch_path(v,'start',rid,1,null,null,true);
  assert (r->>'balance')::bigint=w-i and (r->>'scripted')::boolean;
  r:=public.play80_scratch_path(v,'pick',rid,null,0,i);
  assert r->>'paid'='0';
  assert r->'symbols'->>i::text='bomb';
  r:=public.play80_scratch_path(v,'pick',rid,null,0,i);
  assert (r->>'balance')::bigint=w-i;
 end loop;
 rid:=gen_random_uuid();r:=public.play80_scratch_path(v,'start',rid,10,null,null,true);
 select secret[1] into c from private.play80_orchard_rounds where id=rid;
 assert c between 0 and 4;
 r:=public.play80_scratch_path(v,'pick',rid,null,0,c);
 assert r->>'paid' is null and r->'symbols'->>c::text='star';
 begin perform public.play80_scratch_path(v,'pick',rid,null,0,c);raise exception 'Stale action accepted'; exception when others then if sqlerrm<>'Stale row; refresh the round' then raise;end if;end;
 r:=public.play80_scratch_path(v,'cash',rid,null,1);
 assert r->>'paid'='13' and (r->>'balance')::bigint=w;
 r:=public.play80_scratch_path(v,'cash',rid,null,1);
 assert (r->>'balance')::bigint=w;
 rid:=gen_random_uuid();r:=public.play80_scratch_path(v,'start',rid,1,null,null,true);
 select secret[1] into c from private.play80_orchard_rounds where id=rid;
 r:=public.play80_scratch_path(v,'pick',rid,null,0,c);
 select secret[2] into c from private.play80_orchard_rounds where id=rid;
 r:=public.play80_scratch_path(v,'pick',rid,null,1,(c+1)%5);
 assert r->>'paid'='0' and r->'symbols'->>(5+(c+1)%5)::text='bomb';
 rid:=gen_random_uuid();r:=public.play80_scratch_path(v,'start',rid,10,null,null,true);
 for i in 1..5 loop
  select secret[i] into c from private.play80_orchard_rounds where id=rid;
  r:=public.play80_scratch_path(v,'pick',rid,null,i-1,c);
  if i<5 then assert r->>'paid' is null;end if;
 end loop;
 assert r->>'paid'='50';
 v:=gen_random_uuid();r:=public.play80_scratch_path(v);
 assert r->>'intro_remaining'='3';
 rid:=gen_random_uuid();r:=public.play80_scratch_path(v,'start',rid,1,null,null,true);
 r:=public.play80_scratch_path(v,'pick',rid,null,0,0);
 assert r->>'paid'='0';
end $test$;
rollback;
