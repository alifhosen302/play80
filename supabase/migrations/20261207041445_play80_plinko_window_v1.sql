-- Timed Plinko, additive API: existing 15-slot outcomes and wallet settlement are unchanged.
create table private.play80_plinko_windows(
 user_id uuid primary key references auth.users(id),
 round_id uuid not null,
 closes_at timestamptz not null,
 result_at timestamptz not null,
 next_at timestamptz not null,
 practice_slot integer not null check(practice_slot between 0 and 14),
 bet_id uuid
);
alter table private.play80_plinko_windows enable row level security;
revoke all on private.play80_plinko_windows from public,anon,authenticated;
create function public.play80_plinko_window(p_round uuid default null,p_stake bigint default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); w public.demo_wallets%rowtype; g private.play80_plinko_windows%rowtype; r private.plinko_plays%rowtype; now_at timestamptz; response jsonb; phase text; until_at timestamptz; rejection text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required';end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_plinko_finish(u);
 now_at:=clock_timestamp();
 select * into g from private.play80_plinko_windows where user_id=u;
 if g.round_id is null or now_at>=g.next_at then
  if p_stake is not null then rejection:='Betting window closed';end if;
  select * into r from private.plinko_plays where user_id=u and not paid;
  if r.id is not null then
   -- Resume a previously accepted legacy round rather than charging again.
   insert into private.play80_plinko_windows values(u,gen_random_uuid(),now_at,r.ready_at,r.ready_at+interval '1.5 seconds',0,r.id)
   on conflict(user_id) do update set round_id=excluded.round_id,closes_at=excluded.closes_at,result_at=excluded.result_at,next_at=excluded.next_at,practice_slot=excluded.practice_slot,bet_id=excluded.bet_id returning * into g;
  else
   insert into private.play80_plinko_windows values(u,gen_random_uuid(),now_at+interval '6 seconds',now_at+interval '9.2 seconds',now_at+interval '10.7 seconds',private.play80_demo_uniform(15),null)
   on conflict(user_id) do update set round_id=excluded.round_id,closes_at=excluded.closes_at,result_at=excluded.result_at,next_at=excluded.next_at,practice_slot=excluded.practice_slot,bet_id=null returning * into g;
  end if;
 end if;
 if p_stake is not null and rejection is null then
  if p_round is distinct from g.round_id or now_at>=g.closes_at then rejection:='Betting window closed';
  elsif g.bet_id is not null then
   select * into r from private.plinko_plays where user_id=u and id=g.bet_id;
   if r.stake<>p_stake then rejection:='Bet already accepted';end if;
  elsif p_stake not between 1 and 1000000 then rejection:='Invalid bet';
  elsif p_stake>(select balance-held_balance from public.demo_wallets where user_id=u) then rejection:='Insufficient virtual coins';
  else
   response:=public.play80_plinko_play(g.round_id,p_stake);
   if (response->>'id')::uuid is distinct from g.round_id then raise exception 'Another round is active';end if;
   update private.plinko_plays set ready_at=g.result_at where user_id=u and id=g.round_id;
   update private.play80_plinko_windows set bet_id=g.round_id where user_id=u returning * into g;
  end if;
 end if;
 now_at:=clock_timestamp();
 if g.bet_id is not null then select * into r from private.plinko_plays where user_id=u and id=g.bet_id;else r:=null;end if;
 if now_at<g.closes_at then phase:='bet';until_at:=g.closes_at;
 elsif now_at<g.result_at then phase:='drop';until_at:=g.result_at;
 else phase:='result';until_at:=g.next_at;perform private.play80_plinko_finish(u);if g.bet_id is not null then select * into r from private.plinko_plays where user_id=u and id=g.bet_id;end if;
 end if;
 select * into strict w from public.demo_wallets where user_id=u;
 return jsonb_build_object('round',g.round_id,'phase',phase,'ms',greatest(0,extract(epoch from until_at-clock_timestamp())*1000),
 'stake',r.stake,'slot',case when phase<>'bet' then coalesce(r.slot,g.practice_slot) end,
 'reward',case when phase='result' and r.paid then r.reward end,'paid',coalesce(r.paid,false),'rejection',rejection,'balance',w.balance-w.held_balance);
end $$;
revoke all on function public.play80_plinko_window(uuid,bigint) from public,anon;
grant execute on function public.play80_plinko_window(uuid,bigint) to authenticated;
