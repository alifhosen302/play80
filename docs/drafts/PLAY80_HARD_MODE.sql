-- REVIEW DRAFT ONLY. Promote through normal migration tooling after isolated PostgreSQL and mobile tests.
-- Existing rounds default to v2. No wallet data or completed results are changed.
alter table private.play80_wave2 add column rules_version smallint not null default 2 check (rules_version in (2,3));
create function private.play80_wave3_result(g int,seed int,inputs int[]) returns int
language plpgsql immutable set search_path='' as $$
declare
 t int:=0; m int; x int:=case g when 2 then 195 when 0 then 480 else 270 end; y int:=270;
 c int:=704; h int:=case when g in(1,3) then 100 else 3 end; b int:=100;
 e int:=0; p int:=0;cd int:=0;atk int:=0;wind int:=0;plan int:=0;nxt int:=14;
 inv int:=0;stun int:=0;rage int:=0;reps int:=0;score int:=0;heat int:=25;
 seen int[]:=array_fill(-1,array[11]);goal int:=(array[28,100,22,100,125])[g+1];
 lim int:=(array[620,820,680,800,640])[g+1];
 bot boolean:=g=3;reef boolean:=g=0;guard boolean;blocked boolean;enemy boolean;
 a int;d int;gap int;v int;roll int;k int;bias int;i int;fast int;travel int;pass int;z int;xx int;yy int;rad int;reach int;
begin
 if g is null or lim is null or seed is null or inputs is null or array_ndims(inputs) is distinct from 1 or cardinality(inputs)>lim then raise exception 'Invalid replay';end if;
 foreach m in array inputs loop
  if m is null or m<0 then raise exception 'Invalid input';end if;
  t:=t+1;
  if g in(1,3) then
   if m>63 then raise exception 'Invalid controls';end if;
   roll:=(seed+71*t+3*t*t)%997;guard:=false;
   d:=((m&2)/2)-(m&1);
   cd:=greatest(0,cd-1);inv:=greatest(0,inv-1);stun:=greatest(0,stun-1);
   if stun=0 and cd=0 then
    if (m&16)>0 then guard:=true;rage:=rage+1;
    else
     rage:=greatest(0,rage-2);
     if d<>0 then x:=least(c-98,greatest(77,x+d*10));end if;
     a:=case when (m&32)>0 and e>=100 then 3 when (m&8)>0 then 2 when (m&4)>0 then 1 else 0 end;
     if a>0 then
      reps:=case when atk=a then least(4,reps+1) else 0 end;atk:=a;cd:=(array[10,16,20])[a];
      if a=3 then e:=0;end if;
     end if;
    end if;
   end if;
   if inv=0 and wind=0 then
    gap:=c-x;
    if gap>(case when bot then 201 else 139 end) then c:=c-least(gap-98,6+t/300+roll%4);
    elsif t>=nxt then
     plan:=case when roll%10<5 then 1 when roll%10<8 then 2 else 3 end;
     wind:=greatest(4,(array[10,14,19])[plan]-t/200-case when bot then 3 else 2 end);
    elsif gap<145 and roll%4=0 then c:=least(880,c+13);end if;
   end if;
   if cd=(array[-1,7,10,12])[atk+1] then
    a:=atk;reach:=case when bot then (array[219,167,355])[a] else (array[157,208,270])[a] end;
    if c-x<=reach then
     blocked:=a<>3 and (reps>=2 or (wind=0 and roll%5<3));
     b:=greatest(0,b-(case when blocked then 0 else (array[9,14,26])[a] end));
     c:=least(880,c+case when blocked then 5 else 17 end);
     if blocked and reps>=2 then stun:=7;x:=greatest(77,x-22);nxt:=t+1;end if;
     inv:=case when blocked then 3 else 5 end;
     if not blocked and a<>3 then e:=least(100,e+24);end if;
     if a=3 then wind:=0;nxt:=t+13;end if;
    end if;
   end if;
   if wind>0 then
    wind:=wind-1;
    if wind=0 and b>0 then
     nxt:=t+greatest(5,17-t/100-case when bot then 4 else 3 end)+roll%10;
     reach:=case when bot then (array[246,194,380])[plan] else (array[171,214,258])[plan] end;
     if c-x<=reach then
      if guard and rage<23 and plan<>3 then e:=least(100,e+13);
      else h:=greatest(0,h-(case when bot then (array[16,22,29])[plan] else (array[15,20,26])[plan] end));x:=greatest(77,x-30);stun:=5;cd:=0;end if;
     end if;
    end if;
   end if;
   score:=100-b;
  elsif g=4 then
   if m>1 then raise exception 'Invalid reel';end if;
   k:=t/48;bias:=(seed+k*113+k*k*7)%17;
   heat:=greatest(0,least(100,heat+case when m=0 then -3 when bias<6 then 4 else 3 end));
   if abs(heat-(35+bias+abs(24-t%48)))<=14-t/110 then
    p:=p+1+m;if p>=5 then score:=score+1;p:=p-5;end if;
   end if;
   if heat>=100 then h:=0;end if;
  else
   if m<>0 then
    if m%1000 not between 24 and 936 or m/1000 not between 75 and 486 then raise exception 'Invalid pointer';end if;
    if reef then x:=x+greatest(-36,least(36,m%1000-x));end if;
    d:=case when reef then 29 else 15 end;
    y:=y+greatest(-d,least(d,m/1000-y));
   end if;
   inv:=greatest(0,inv-1);fast:=t/175;
   for i in 0..(case when reef then 10 else 6 end) loop
    v:=seed+97*i+37*i*i;
    travel:=t*((case when reef then 6 else 9 end)+v%5+fast+1)-175*fast*(fast+1)/2+v*5;
    pass:=travel/1140;z:=v+pass*173;
    if seen[i+1]=pass then continue;end if;
    xx:=case when reef and i%2=1 then travel%1140-90 else 1050-travel%1140 end;
    yy:=108+z%266+abs(52-(t*(2+i%3)+v)%104);
    k:=(z+z/7)%10;enemy:=k<(case when reef then 2 else 3 end);
    rad:=(case when enemy then 42 when k=9 then 26 else 30 end)+(case when reef then 28 else 21 end);
    if (xx-x)*(xx-x)+(yy-y)*(yy-y)<rad*rad and (m<>0 or (not reef and enemy)) and t>18 then
     seen[i+1]:=pass;
     if enemy then
      if inv=0 then h:=h-1;inv:=20;end if;
     else score:=score+case when k=9 then 3 else 1 end;end if;
    end if;
   end loop;
  end if;
  if h<=0 or score>=goal or t>=lim then
   if t<>cardinality(inputs) then raise exception 'Extra inputs';end if;
   return case when h>0 and score>=goal then 1 else -1 end;
  end if;
 end loop;
 return 0;
end $$;
revoke all on function private.play80_wave3_result(int,int,int[]) from public,anon,authenticated;

create or replace function public.play80_wave2(p_user uuid,p_game int,p_kind text,p_id uuid,p_stake bigint,p_inputs int[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();w public.demo_wallets%rowtype;r private.play80_wave2%rowtype;
 outcome int;token text;title text;
begin
 if u is null or u is distinct from p_user or not exists(
  select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
  and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')
 ) then raise exception 'Verified player required';end if;
 if p_game is null or p_game not between 0 and 4 or p_kind is null or p_kind not in ('read','start','finish')
 or (p_kind<>'read' and p_id is null) or cardinality(p_inputs)>900 then raise exception 'Invalid request';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 title:=(array['Ocean Hunter','Neon Clash','Shark Survival','Robot Battle','Fishing Master'])[p_game+1];
 token:='wave2:'||u||':'||p_id;
 if p_kind='finish' then
  select * into strict r from private.play80_wave2 where actor=u and game=p_game and id=p_id;
  if r.rules_version=3 and r.status='live' then return jsonb_build_object('status','upgrade_required','balance',w.balance-w.held_balance);end if;
  if r.status='live' then
   if clock_timestamp()<r.started_at+interval '50 milliseconds'*cardinality(p_inputs) then raise exception 'Round in progress';end if;
   outcome:=private.play80_wave2_result(p_game,r.seed,p_inputs);
   if outcome=0 then raise exception 'Unfinished replay';end if;
   update private.play80_wave2 set status=case when outcome=1 then 'won' else 'lost' end,inputs=p_inputs,finished_at=clock_timestamp()
    where actor=u and id=p_id returning * into r;
   if outcome=1 then
    update public.demo_wallets set balance=balance+2*r.stake,updated_at=now() where user_id=u returning * into w;
    insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_win',2*r.stake,w.balance,'demo-arcade-result:'||token,title||' · virtual win');
   end if;
  end if;
 else
  select * into r from private.play80_wave2 where actor=u and game=p_game order by started_at desc limit 1;
  if r.rules_version=3 and r.status='live' then return jsonb_build_object('status','upgrade_required','balance',w.balance-w.held_balance);end if;
  if r.status is distinct from 'live' then
   if exists(select from private.play80_arc5 where actor=u and game=p_game and status='live') then
    return jsonb_build_object('status','legacy','balance',w.balance-w.held_balance);
   end if;
   if p_kind='start' and not exists(select from private.play80_wave2 where actor=u and id=p_id) then
    if p_stake is null or p_stake not in (1,5,10,20,50,100) then raise exception 'Invalid amount';end if;
    if w.balance-w.held_balance<p_stake then return jsonb_build_object('status','low','balance',w.balance-w.held_balance);end if;
    insert into private.play80_wave2(actor,game,id,stake,seed) values(u,p_game,p_id,p_stake,private.play80_demo_uniform(256)*256+private.play80_demo_uniform(256)) returning * into r;
    update public.demo_wallets set balance=balance-r.stake,updated_at=now() where user_id=u returning * into w;
    insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-r.stake,w.balance,'demo-arcade-entry:'||token,title||' · virtual entry');
   end if;
  end if;
 end if;
 return jsonb_build_object('status',coalesce(r.status,'idle'),'id',r.id,'stake',r.stake,'seed',r.seed,'balance',w.balance-w.held_balance);
end $$;
revoke all on function public.play80_wave2(uuid,int,text,uuid,bigint,int[]) from public,anon,authenticated;
grant execute on function public.play80_wave2(uuid,int,text,uuid,bigint,int[]) to authenticated;

create function public.play80_wave3(p_user uuid,p_game int,p_kind text,p_id uuid,p_stake bigint,p_inputs int[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid();w public.demo_wallets%rowtype;r private.play80_wave2%rowtype;
 outcome int;token text;title text;
begin
 if u is null or u is distinct from p_user or not exists(
  select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
  and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','dsr','owner')
 ) then raise exception 'Verified player required';end if;
 if p_game is null or p_game not between 0 and 4 or p_kind is null or p_kind not in ('read','start','finish')
 or (p_kind<>'read' and p_id is null) or cardinality(p_inputs)>900 then raise exception 'Invalid request';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 title:=(array['Ocean Hunter','Neon Clash','Shark Survival','Robot Battle','Fishing Master'])[p_game+1];
 token:='wave2:'||u||':'||p_id;
 if p_kind='finish' then
  select * into strict r from private.play80_wave2 where actor=u and game=p_game and id=p_id;
  if r.status='live' then
   if clock_timestamp()<r.started_at+interval '50 milliseconds'*cardinality(p_inputs) then raise exception 'Round in progress';end if;
   outcome:=case when r.rules_version=3 then private.play80_wave3_result(p_game,r.seed,p_inputs) else private.play80_wave2_result(p_game,r.seed,p_inputs) end;
   if outcome=0 then raise exception 'Unfinished replay';end if;
   update private.play80_wave2 set status=case when outcome=1 then 'won' else 'lost' end,inputs=p_inputs,finished_at=clock_timestamp()
    where actor=u and id=p_id returning * into r;
   if outcome=1 then
    update public.demo_wallets set balance=balance+2*r.stake,updated_at=now() where user_id=u returning * into w;
    insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_win',2*r.stake,w.balance,'demo-arcade-result:'||token,title||' · virtual win');
   end if;
  end if;
 else
  select * into r from private.play80_wave2 where actor=u and game=p_game order by started_at desc limit 1;
  if r.status is distinct from 'live' then
   if exists(select from private.play80_arc5 where actor=u and game=p_game and status='live') then
    return jsonb_build_object('status','legacy','balance',w.balance-w.held_balance);
   end if;
   if p_kind='start' and not exists(select from private.play80_wave2 where actor=u and id=p_id) then
    if p_stake is null or p_stake not in (1,5,10,20,50,100) then raise exception 'Invalid amount';end if;
    if w.balance-w.held_balance<p_stake then return jsonb_build_object('status','low','balance',w.balance-w.held_balance);end if;
    insert into private.play80_wave2(actor,game,id,stake,seed,rules_version) values(u,p_game,p_id,p_stake,private.play80_demo_uniform(256)*256+private.play80_demo_uniform(256),3) returning * into r;
    update public.demo_wallets set balance=balance-r.stake,updated_at=now() where user_id=u returning * into w;
    insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
     values(u,'demo_arcade_entry',-r.stake,w.balance,'demo-arcade-entry:'||token,title||' · virtual entry');
   end if;
  end if;
 end if;
 return jsonb_build_object('status',coalesce(r.status,'idle'),'id',r.id,'stake',r.stake,'seed',r.seed,'rules_version',r.rules_version,'balance',w.balance-w.held_balance);
end $$;
revoke all on function public.play80_wave3(uuid,int,text,uuid,bigint,int[]) from public,anon,authenticated;
grant execute on function public.play80_wave3(uuid,int,text,uuid,bigint,int[]) to authenticated;
