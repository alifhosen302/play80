CREATE OR REPLACE FUNCTION public.play80_orchard(p_game text, p_action text DEFAULT 'read'::text, p_id uuid DEFAULT NULL::uuid, p_stake integer DEFAULT NULL::integer, p_step integer DEFAULT NULL::integer, p_cell integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; r private.play80_orchard_rounds%rowtype; 
 rates integer[]:=array[130,170,230,320,550,1000]; cols integer[]; moves integer[]:='{}'; pos integer[]:=array[0,1,2,3,4]; a integer;b integer;tmp integer;i integer;award bigint;depth integer;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required';end if;
 if p_game is null or p_game not in ('cups','apples','mines','scratch') or p_action is null or p_action not in ('read','start','pick','cash') then raise exception 'Invalid game';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 if p_action='read' then
 select * into r from private.play80_orchard_rounds where user_id=u and game=p_game order by created_at desc limit 1;
 else
 if p_id is null then raise exception 'Missing round';end if;
 select * into r from private.play80_orchard_rounds where id=p_id and user_id=u and game=p_game;
 if p_action='start' and r.id is null then
 select * into r from private.play80_orchard_rounds where user_id=u and game=p_game and paid is null;
 if r.id is null then
 if p_stake is null or p_stake<1 or w.balance-w.held_balance<p_stake then raise exception 'বেটের পরিমাণ বা ব্যালেন্স দেখুন।';end if;
 if p_game='scratch' then
 cols:='{}';
 for i in 1..5 loop
 a:=private.play80_demo_uniform(5);b:=private.play80_demo_uniform(5);
 tmp:=case when a=b then (a+1+private.play80_demo_uniform(4))%5 else private.play80_demo_uniform(5) end;
 cols:=cols||array[a,b,tmp];
 end loop;
 if private.play80_demo_uniform(5)=0 then
 i:=private.play80_demo_uniform(5)*3+1;a:=private.play80_demo_uniform(5);
 cols[i]:=a;cols[i+1]:=a;cols[i+2]:=a;
 end if;
 elsif p_game in ('apples','mines') then select array_agg(private.play80_demo_uniform(3)) into cols from generate_series(1,case when p_game='mines' then 3 else 6 end);
 else
 for i in 1..6 loop
 a:=private.play80_demo_uniform(5);b:=private.play80_demo_uniform(4);moves:=moves||array[a,b];b:=(a+1+b)%5;
 tmp:=pos[a+1];pos[a+1]:=pos[b+1];pos[b+1]:=tmp;
 end loop;
 a:=1;b:=array_position(pos,private.play80_demo_uniform(5))-1;
 moves:=moves||array[a,case when a=b then -1 else (b-a+4)%5 end];
 tmp:=pos[a+1];pos[a+1]:=pos[b+1];pos[b+1]:=tmp;cols:=array[pos[2]];
 end if;
 insert into private.play80_orchard_rounds(id,user_id,game,stake,secret,moves) values(p_id,u,p_game,p_stake,cols,moves) returning * into r;
 update public.demo_wallets set balance=balance-p_stake,updated_at=now() where user_id=u returning * into w;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:orchard:'||p_id,p_game);
 end if;
 elsif r.id is null then raise exception 'রাউন্ড পাওয়া যায়নি।';
 elsif r.paid is null and p_action in ('pick','cash') and p_step=cardinality(r.picks) then
 depth:=cardinality(r.picks);
 if p_game='scratch' then
 if p_action<>'pick' or p_cell is null or p_cell not between 0 and 14 then raise exception 'Invalid scratch cell';end if;
 if not p_cell=any(r.picks) then r.picks:=array_append(r.picks,p_cell);end if;
 if cardinality(r.picks)=15 then select coalesce(sum(case when r.secret[3*n+1]=4 then 5*r.stake::bigint else 18*r.stake::bigint/10 end),0) into award from generate_series(0,4) n where r.secret[3*n+1]=r.secret[3*n+2] and r.secret[3*n+2]=r.secret[3*n+3];end if;
 elsif p_action='cash' then
 if p_game='cups' or depth<1 then raise exception 'আগে একটি নিরাপদ ঘর খুলুন।';end if;
 award:=r.stake::bigint*rates[depth]/100;
 else
 if p_cell is null or p_cell not between 0 and (case when p_game='cups' and cardinality(r.moves)=14 then 4 else 2 end) then raise exception 'Invalid cell';end if;
 r.picks:=array_append(r.picks,p_cell);
 if p_cell<>r.secret[depth+1] then award:=0;
 elsif p_game='cups' then award:=r.stake::bigint*180/100;
 elsif depth+1=cardinality(r.secret) then award:=r.stake::bigint*rates[depth+1]/100;end if;
 end if;
 update private.play80_orchard_rounds set picks=r.picks,paid=award where id=r.id returning * into r;
 if award>0 then
 update public.demo_wallets set balance=balance+award,updated_at=now() where user_id=u returning * into w;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_win',award,w.balance,'demo-arcade-result:orchard:'||r.id,p_game);
 end if;end if;end if;
 return jsonb_build_object('id',r.id,'stake',r.stake,'picks',r.picks,'symbols',case when p_game='scratch' then (select jsonb_object_agg(n::text,r.secret[n+1]) from unnest(r.picks)n) end,'moves',r.moves,'paid',r.paid,'balance',w.balance,'held_balance',w.held_balance);
end $function$;
