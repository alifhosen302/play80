create table private.blackjack_opening_blocks(uid uuid primary key references auth.users,used integer not null,strong integer not null);
CREATE OR REPLACE FUNCTION public.play80_arcade_round(p_game text, p_action text, p_id uuid DEFAULT NULL::uuid, p_start_key uuid DEFAULT NULL::uuid, p_revision integer DEFAULT NULL::integer, p_cell integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  u uuid:=auth.uid();
  r private.play80_arcade_rounds%rowtype;
  w public.demo_wallets%rowtype;
  entry integer:=case when p_game='blackjack' then coalesce(p_cell,10) else 10 end;
  v_secret integer[];
  v_visible jsonb;
  v_reward integer;
  v_balance bigint;
  v_count integer;
  v_hit boolean;
  v_player integer[];
  v_dealer integer[];
  used_count integer; strong_count integer; good boolean; strong_hand integer[]; weak_hand integer[];
  v_cell text:=p_cell::text;
begin
  if u is null or not exists (
    select 1 from auth.users
    where id=u and email_confirmed_at is not null and not is_anonymous
      and (banned_until is null or banned_until<=now())
      and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')
  ) then raise exception 'Verified player login required'; end if;
  if p_game is null or p_game not in ('apples','mines','blackjack','scratch')
    or p_action is null or p_action not in ('read','start','pick','collect','hit','stand','forfeit')
  then raise exception 'Invalid arcade request'; end if;

  if p_action='start' then
    if p_start_key is null then raise exception 'Missing round key'; end if;
    select * into strict w from public.demo_wallets where user_id=u for update;
    select rounds.* into r
      from private.play80_arcade_start_keys keys
      join private.play80_arcade_rounds rounds on rounds.id=keys.round_id
      where keys.user_id=u and keys.operation_key=p_start_key;
    if found and r.game<>p_game then raise exception 'Round key mismatch'; end if;
    if r.id is null then
      select * into r from private.play80_arcade_rounds where user_id=u and game=p_game and reward is null;
    end if;
    if r.id is null then
      if entry not between 1 and 1000000 or w.balance-w.held_balance<entry then raise exception 'পর্যাপ্ত ব্যবহারযোগ্য কয়েন নেই।'; end if;
      v_visible:=jsonb_build_object('tiles','{}'::jsonb);
      if p_game='apples' then
        select array_agg(private.play80_demo_uniform(3)) into v_secret from generate_series(1,5);
      elsif p_game='mines' then
        v_secret:=array[private.play80_demo_uniform(9),private.play80_demo_uniform(8)];
        if v_secret[2]>=v_secret[1] then v_secret[2]:=v_secret[2]+1; end if;
      elsif p_game='scratch' then
        select array_agg(private.play80_demo_uniform(5)) into v_secret from generate_series(1,9);
      else
        select used,strong into used_count,strong_count from private.blackjack_opening_blocks where uid=u;
        if not found or used_count=100 then used_count:=0;strong_count:=0;end if;
        good:=private.play80_demo_uniform(100-used_count)<10-strong_count;
        insert into private.blackjack_opening_blocks values(u,used_count+1,strong_count+good::int)
        on conflict(uid) do update set used=excluded.used,strong=excluded.strong;
        strong_hand:=array[8+private.play80_demo_uniform(3),10+private.play80_demo_uniform(4)];
        weak_hand:=array[6+private.play80_demo_uniform(3),6+private.play80_demo_uniform(3)];
        v_secret:=case when good then weak_hand else strong_hand end;
        v_visible:=jsonb_build_object(
          'player',case when good then strong_hand else weak_hand end,
          'dealer',array[v_secret[1]]
        );
      end if;
      insert into private.play80_arcade_rounds(user_id,game,secret,visible,stake)
      values(u,p_game,v_secret,v_visible,entry) returning * into r;
      update public.demo_wallets set balance=balance-entry,updated_at=now() where user_id=u returning balance into v_balance;
      insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
      values(u,'demo_arcade_entry',-entry,v_balance,'demo-arcade-entry:'||u||':'||r.id,'PLAY80 arcade round · '||p_game);
    end if;
    insert into private.play80_arcade_start_keys(user_id,operation_key,round_id)
      values(u,p_start_key,r.id) on conflict do nothing;
  elsif p_action='read' then
    if p_id is null then
      select * into r from private.play80_arcade_rounds
        where user_id=u and game=p_game and reward is null;
      if r.id is null then
        select * into r from private.play80_arcade_rounds
          where user_id=u and game=p_game order by created_at desc,id desc limit 1;
      end if;
    else
      select * into r from private.play80_arcade_rounds where id=p_id and user_id=u and game=p_game;
    end if;
  else
    select * into r from private.play80_arcade_rounds
      where id=p_id and user_id=u and game=p_game for update;
    if r.id is null then raise exception 'Arcade round unavailable'; end if;
    if p_revision is null or p_revision<0 or p_revision>r.revision then raise exception 'Invalid round revision'; end if;
    if r.reward is null and p_revision=r.revision then
      v_visible:=r.visible;
      v_secret:=r.secret;
      select count(*) into v_count from jsonb_object_keys(v_visible->'tiles');
      if p_action='forfeit' then
        v_reward:=0;
      elsif p_game='blackjack' then
        if p_cell is not null or p_action not in ('hit','stand') then raise exception 'Invalid card action'; end if;
        v_player:=array(select value::integer from jsonb_array_elements_text(v_visible->'player'));
        v_dealer:=v_secret;
        if p_action='hit' then
          v_player:=array_append(v_player,1+private.play80_demo_uniform(13));
          if private.play80_blackjack_score(v_player)>21 then v_reward:=0; end if;
        else
          while private.play80_blackjack_score(v_dealer)<17 loop
            v_dealer:=array_append(v_dealer,1+private.play80_demo_uniform(13));
          end loop;
          v_reward:=case
            when private.play80_blackjack_score(v_dealer)>21
              or private.play80_blackjack_score(v_player)>private.play80_blackjack_score(v_dealer) then 2*r.stake
            when private.play80_blackjack_score(v_player)=private.play80_blackjack_score(v_dealer) then r.stake else 0 end;
        end if;
        v_visible:=jsonb_build_object('player',v_player,'dealer',
          case when v_reward is null then array[v_dealer[1]] else v_dealer end);
      elsif p_action='collect' and p_game in ('apples','mines') and v_count>0 then
        v_reward:=case when p_game='apples' then (array[12,18,25,35,60])[v_count]
          else (array[12,18,30,45,65,90,120])[v_count] end;
      elsif p_action='pick' and p_cell is not null and p_cell>=0
        and p_cell < (case when p_game='apples' then 15 else 9 end)
        and not (v_visible->'tiles' ? v_cell) then
        if p_game='apples' then
          if p_cell/3<>v_count then raise exception 'Pick an apple on the active row'; end if;
          v_hit:=p_cell%3=v_secret[v_count+1];
          v_visible:=jsonb_set(v_visible,array['tiles',v_cell],to_jsonb(case when v_hit then 'bad' else 'apple' end));
          if v_hit then v_reward:=0; elsif v_count=4 then v_reward:=60; end if;
        elsif p_game='mines' then
          v_hit:=p_cell=any(v_secret);
          v_visible:=jsonb_set(v_visible,array['tiles',v_cell],to_jsonb(case when v_hit then 'bad' else 'gem' end));
          if v_hit then v_reward:=0; elsif v_count=6 then v_reward:=120; end if;
        else
          v_visible:=jsonb_set(v_visible,array['tiles',v_cell],to_jsonb(v_secret[p_cell+1]));
          if v_count=8 then
            select max(total) into v_count
            from (select count(*) total from unnest(v_secret) as f(fruit) group by fruit) as counts;
            v_reward:=case when v_count>=5 then 80 when v_count=4 then 40 when v_count=3 then 15 else 0 end;
          end if;
        end if;
      else raise exception 'Invalid arcade move';
      end if;
      update private.play80_arcade_rounds set revision=revision+1,visible=v_visible,reward=v_reward
        where id=r.id returning * into r;
      if v_reward>0 then
        update public.demo_wallets set balance=balance+v_reward,updated_at=now() where user_id=u returning balance into v_balance;
        insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
        values(u,case when v_reward>r.stake then 'demo_arcade_win' else 'demo_arcade_return' end,v_reward,v_balance,
          'demo-arcade-result:'||u||':'||r.id,'PLAY80 arcade result · '||p_game);
      end if;
    end if;
  end if;

  if r.id is null then return null; end if;
  return jsonb_build_object('id',r.id,'game',r.game,'revision',r.revision,
    'stake',r.stake,'reward',r.reward,'state',r.visible);
end $function$;
