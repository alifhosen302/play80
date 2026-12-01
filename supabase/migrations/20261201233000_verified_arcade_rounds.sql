-- Server-owned interactive rounds for nonredeemable PLAY80 coins.
create table private.play80_arcade_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  game text not null check (game in ('apples','mines','blackjack','scratch')),
  revision integer not null default 0 check (revision >= 0),
  secret integer[] not null,
  visible jsonb not null default '{}'::jsonb,
  reward integer check (reward >= 0),
  created_at timestamptz not null default now()
);
create unique index play80_arcade_active_game
  on private.play80_arcade_rounds(user_id,game) where reward is null;
create index play80_arcade_recent_game
  on private.play80_arcade_rounds(user_id,game,created_at desc,id desc);
create table private.play80_arcade_start_keys (
  user_id uuid not null references auth.users(id),
  operation_key uuid not null,
  round_id uuid not null references private.play80_arcade_rounds(id),
  primary key (user_id,operation_key)
);
alter table private.play80_arcade_start_keys enable row level security;
revoke all on private.play80_arcade_start_keys from public,anon,authenticated;
alter table private.play80_arcade_rounds enable row level security;
revoke all on private.play80_arcade_rounds from public,anon,authenticated;

create function private.play80_blackjack_score(cards integer[]) returns integer
language plpgsql immutable strict set search_path='' as $$
declare total integer:=0; aces integer:=0; card integer;
begin
  foreach card in array cards loop
    total:=total+case when card=1 then 11 else least(10,card) end;
    if card=1 then aces:=aces+1; end if;
  end loop;
  while total>21 and aces>0 loop total:=total-10; aces:=aces-1; end loop;
  return total;
end $$;
revoke all on function private.play80_blackjack_score(integer[]) from public,anon,authenticated;

create function public.play80_arcade_round(
  p_game text,p_action text,p_id uuid default null,p_start_key uuid default null,
  p_revision integer default null,p_cell integer default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  u uuid:=auth.uid();
  r private.play80_arcade_rounds%rowtype;
  w public.demo_wallets%rowtype;
  v_secret integer[];
  v_visible jsonb;
  v_reward integer;
  v_balance bigint;
  v_count integer;
  v_hit boolean;
  v_player integer[];
  v_dealer integer[];
  v_cell text:=p_cell::text;
begin
  if u is null or not exists (
    select 1 from auth.users
    where id=u and email_confirmed_at is not null and not is_anonymous
      and (banned_until is null or banned_until<=now())
      and coalesce(raw_app_meta_data->>'role','player')='player'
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
      if w.balance-w.held_balance<10 then raise exception 'পর্যাপ্ত ব্যবহারযোগ্য কয়েন নেই।'; end if;
      v_visible:=jsonb_build_object('tiles','{}'::jsonb);
      if p_game='apples' then
        select array_agg(private.play80_demo_uniform(3)) into v_secret from generate_series(1,5);
      elsif p_game='mines' then
        v_secret:=array[private.play80_demo_uniform(9),private.play80_demo_uniform(8)];
        if v_secret[2]>=v_secret[1] then v_secret[2]:=v_secret[2]+1; end if;
      elsif p_game='scratch' then
        select array_agg(private.play80_demo_uniform(5)) into v_secret from generate_series(1,9);
      else
        v_secret:=array[1+private.play80_demo_uniform(13),1+private.play80_demo_uniform(13)];
        v_visible:=jsonb_build_object(
          'player',array[1+private.play80_demo_uniform(13),1+private.play80_demo_uniform(13)],
          'dealer',array[v_secret[1]]
        );
      end if;
      insert into private.play80_arcade_rounds(user_id,game,secret,visible)
      values(u,p_game,v_secret,v_visible) returning * into r;
      update public.demo_wallets set balance=balance-10,updated_at=now() where user_id=u returning balance into v_balance;
      insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
      values(u,'demo_arcade_entry',-10,v_balance,'demo-arcade-entry:'||u||':'||r.id,'PLAY80 arcade round · '||p_game);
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
              or private.play80_blackjack_score(v_player)>private.play80_blackjack_score(v_dealer) then 20
            when private.play80_blackjack_score(v_player)=private.play80_blackjack_score(v_dealer) then 10 else 0 end;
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
        values(u,case when v_reward>10 then 'demo_arcade_win' else 'demo_arcade_return' end,v_reward,v_balance,
          'demo-arcade-result:'||u||':'||r.id,'PLAY80 arcade result · '||p_game);
      end if;
    end if;
  end if;

  if r.id is null then return null; end if;
  return jsonb_build_object('id',r.id,'game',r.game,'revision',r.revision,
    'stake',10,'reward',r.reward,'state',r.visible);
end $$;
revoke all on function public.play80_arcade_round(text,text,uuid,uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.play80_arcade_round(text,text,uuid,uuid,integer,integer) to authenticated;
