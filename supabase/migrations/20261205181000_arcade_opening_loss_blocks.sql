create index if not exists play80_demo_arcade_rounds_user_game
 on private.play80_demo_arcade_rounds(user_id,game);
create table private.play80_arcade_probability_blocks(
 user_id uuid not null references auth.users(id) on delete cascade, game text not null,
 played integer not null, won integer not null, primary key(user_id,game)
);
alter table private.play80_arcade_probability_blocks enable row level security;
revoke all on private.play80_arcade_probability_blocks from public,anon,authenticated;
create function private.play80_arcade_weighted_win(u uuid,g text) returns boolean
language plpgsql set search_path='' as $$
declare p integer; w integer; hit boolean;
begin
 select played,won into p,w from private.play80_arcade_probability_blocks where user_id=u and game=g;
 if p is null or p=100 then p:=0;w:=0;end if;
 hit:=private.play80_demo_uniform(100-p)<20-w;
 insert into private.play80_arcade_probability_blocks values(u,g,p+1,w+hit::int)
 on conflict(user_id,game) do update set played=excluded.played,won=excluded.won;
 return hit;
end $$;
revoke all on function private.play80_arcade_weighted_win(uuid,text) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.play80_demo_arcade(p_round_id uuid, p_game text, p_stake bigint, p_choice jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid();
declare r private.play80_demo_arcade_rounds%rowtype;
declare w public.demo_wallets%rowtype;
declare quota private.play80_slot_blocks%rowtype;declare draw integer;
declare result jsonb; declare reward bigint:=0; declare ending_balance bigint;
declare opening boolean; declare ready_to_win boolean; declare candidate integer;
declare idx integer; declare n integer; declare pos integer:=3;
declare a integer; declare b integer; declare c integer; declare hits integer;
declare chosen integer[]; declare drawn integer[]:='{}'; declare steps integer[]:='{}';
declare color text; declare requested_color text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous
 and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then
  raise exception 'Verified demo player login required';
 end if;
 if p_round_id is null or p_game is null or p_game not in ('carnival','slots','roulette','plinko','keno')
 or p_stake is null or (p_game in ('plinko','keno','roulette','slots') and p_stake not between 1 and 1000000) or (p_game='carnival' and p_stake not between 1 and 2147483647) or (p_game not in ('plinko','carnival','keno','roulette','slots') and p_stake<>10)
 or p_choice is null or jsonb_typeof(p_choice)<>'object' then raise exception 'Invalid demo arcade round'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 select * into r from private.play80_demo_arcade_rounds where user_id=u and round_id=p_round_id;
 if found then
  if (r.game,r.stake,r.choice) is distinct from (p_game,p_stake,p_choice) then raise exception 'Round choice mismatch'; end if;
  return r.result;
 end if;
 if p_game='plinko' then raise exception 'Plinko legacy maintenance: this game version is temporarily unavailable.'; end if;
 if w.balance-w.held_balance<p_stake then raise exception 'পর্যাপ্ত ব্যবহারযোগ্য ডেমো কয়েন নেই।'; end if;
 select count(*)<3 into opening from (select 1 from private.play80_demo_arcade_rounds
  where user_id=u and game=p_game limit 3) prior_plays;
 if p_game='carnival' then
  ready_to_win:=not opening and private.play80_arcade_weighted_win(u,p_game);
  idx:=case when ready_to_win then 2*private.play80_demo_uniform(5) else 1+2*private.play80_demo_uniform(5) end;reward:=p_stake*(array[5,0,2,0,5,0,2,0,2,0])[idx+1];
  result:=jsonb_build_object('index',idx);
 elsif p_game='slots' then
  select * into quota from private.play80_slot_blocks where user_id=u;
  if not found or quota.used=100 then quota.used:=0;quota.ordinary:=0;quota.jackpots:=0;end if;
  draw:=private.play80_demo_uniform(100-quota.used);
  if not opening and draw<1-quota.jackpots then
    a:=6;b:=6;c:=6;reward:=10*p_stake;quota.jackpots:=quota.jackpots+1;
  else
    a:=private.play80_demo_uniform(10);
    b:=(a+1+private.play80_demo_uniform(9))%10;
    if not opening and draw<1-quota.jackpots+19-quota.ordinary then
      quota.ordinary:=quota.ordinary+1;
      if private.play80_demo_uniform(5)=0 then
        if a=6 then a:=9;end if;b:=a;c:=a;reward:=6*p_stake;
      else
        case private.play80_demo_uniform(3) when 0 then c:=b;b:=a;when 1 then c:=a;else c:=b;end case;
        reward:=p_stake*3/2;
      end if;
    else
      c:=private.play80_demo_uniform(8);
      if c>=least(a,b) then c:=c+1;end if;if c>=greatest(a,b) then c:=c+1;end if;
    end if;
  end if;
  if not opening then
  insert into private.play80_slot_blocks(user_id,used,ordinary,jackpots) values(u,quota.used+1,quota.ordinary,quota.jackpots)
  on conflict(user_id) do update set used=excluded.used,ordinary=excluded.ordinary,jackpots=excluded.jackpots;
  end if;
  result:=jsonb_build_object('reels',array[a,b,c]);
 elsif p_game='roulette' then
  requested_color:=p_choice->>'color';
  if p_choice ? 'number' then
    if jsonb_typeof(p_choice->'number') is distinct from 'number' or (p_choice->>'number') !~ '^(0|[1-9]|[12][0-9]|3[0-6])$' or p_choice ? 'color' then raise exception 'Invalid number';end if;
  elsif requested_color is null or requested_color not in ('red','black','green') then raise exception 'Invalid demo choice'; end if;
  loop
    n:=private.play80_demo_uniform(37);
    exit when not opening or
      case when p_choice ? 'number' then n<>(p_choice->>'number')::integer
        when requested_color='green' then n<>0
        when requested_color='red' then not n=any(array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
        else n=0 or n=any(array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]) end;
  end loop;
  color:=case when n=0 then 'green' when n=any(array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]) then 'red' else 'black' end;
  reward:=case when p_choice ? 'number' then case when n=(p_choice->>'number')::int then 36*p_stake else 0 end when color=requested_color then case when color='green' then 10*p_stake else 2*p_stake end else 0 end;
  result:=jsonb_build_object('number',n,'color',color);
 elsif p_game='plinko' then
  for i in 1..7 loop
   pos:=greatest(0,least(6,pos+case when private.play80_demo_uniform(2)=1 then 1 else -1 end));
   steps:=array_append(steps,pos);
  end loop;
  reward:=(array[5,3,2,0,2,3,5])[pos+1]*p_stake;
  result:=jsonb_build_object('steps',steps,'bin',pos);
 else
  if jsonb_typeof(p_choice->'numbers') is distinct from 'array' or jsonb_array_length(p_choice->'numbers')<>4 then raise exception 'Invalid demo choice'; end if;
  select array_agg(distinct value::integer) into chosen from jsonb_array_elements_text(p_choice->'numbers');
  if cardinality(chosen)<>4 or exists(select 1 from unnest(chosen) v where v<1 or v>20) then raise exception 'Invalid demo choice'; end if;
  ready_to_win:=not opening and private.play80_arcade_weighted_win(u,p_game);
  -- For ordinary rounds, sample a fair six-number draw conditioned on whether
  -- it is in the paid-win or non-winning group. Opening draws match zero.
  loop
    drawn:='{}';
    while cardinality(drawn)<6 loop
      candidate:=1+private.play80_demo_uniform(20);
      if not candidate=any(drawn) and (not opening or not candidate=any(chosen)) then
        drawn:=array_append(drawn,candidate);
      end if;
    end loop;
    select count(*) into hits from unnest(chosen) v where v=any(drawn);
    exit when opening or (hits>=2)=ready_to_win;
  end loop;
  reward:=p_stake*(array[0,5,15,40,100])[hits+1]/10;
  result:=jsonb_build_object('drawn',drawn,'hits',hits);
 end if;
 result:=result||jsonb_build_object('game',p_game,'stake',p_stake,'reward',reward,'net',reward-p_stake);
 insert into private.play80_demo_arcade_rounds values(u,p_round_id,p_game,p_stake,p_choice,result,now());
 update public.demo_wallets set balance=balance-p_stake+reward,updated_at=now() where user_id=u returning balance into ending_balance;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(u,'demo_arcade_entry',-p_stake,w.balance-p_stake,'demo-arcade-entry:'||u||':'||p_round_id,'Virtual practice round');
 if reward>0 then
  insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
  values(u,case when reward>p_stake then 'demo_arcade_win' else 'demo_arcade_return' end,reward,ending_balance,'demo-arcade-result:'||u||':'||p_round_id,'Virtual practice result');
 end if;
 return result;
end $function$
;
