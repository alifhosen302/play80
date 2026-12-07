alter table private.plinko_blocks add column if not exists round_no smallint not null default 0, add column if not exists visit_id uuid;
alter table private.play80_plinko_windows add column if not exists visit_id uuid;
alter table private.plinko_plays add column if not exists cycle_round smallint;
do $constraints$ begin
 if not exists(select 1 from pg_constraint where conrelid='private.plinko_blocks'::regclass and conname='plinko_blocks_round_no_v2_check') then alter table private.plinko_blocks add constraint plinko_blocks_round_no_v2_check check(round_no between 0 and 100); end if;
 if not exists(select 1 from pg_constraint where conrelid='private.plinko_plays'::regclass and conname='plinko_plays_cycle_round_v2_check') then alter table private.plinko_plays add constraint plinko_plays_cycle_round_v2_check check(cycle_round is null or cycle_round between 1 and 100); end if;
end $constraints$;
comment on column private.plinko_blocks.round_no is 'Accepted Plinko stake count in the current 100-stake visit cycle.';
comment on column private.plinko_blocks.visit_id is 'Client-generated visit token; changing it starts a disclosed new Plinko cycle.';
comment on column private.plinko_plays.cycle_round is 'Accepted stake ordinal within the visit cycle; null for legacy rounds.';
comment on column private.play80_plinko_windows.visit_id is 'The active Plinko visit token; stale visits cannot overwrite a newer visit.';
create or replace function public.play80_plinko_begin_visit(p_visit uuid) returns jsonb language plpgsql security definer set search_path='' as $function$
declare u uuid:=auth.uid(); previous_visit uuid; b private.plinko_blocks%rowtype; g private.play80_plinko_windows%rowtype; reset_now boolean:=false;
begin
 if u is null or p_visit is null then raise exception 'Verified account and Plinko visit required'; end if;
 if not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 perform 1 from public.demo_wallets where user_id=u for update;
 if not found then raise exception 'Virtual wallet unavailable'; end if;
 perform private.play80_plinko_finish(u);
 select visit_id into previous_visit from private.plinko_blocks where user_id=u for update;
 reset_now:=not found or previous_visit is distinct from p_visit;
 if not found then
  insert into private.plinko_blocks(user_id,remaining,round_no,visit_id) values(u,array[43,12,5,0],0,p_visit) returning * into b;
 elsif reset_now then
  update private.plinko_blocks set remaining=array[43,12,5,0],round_no=0,visit_id=p_visit where user_id=u returning * into b;
 else
  select * into strict b from private.plinko_blocks where user_id=u for update;
 end if;
 if b.round_no>=100 then
  update private.plinko_blocks set remaining=array[43,12,5,0],round_no=0 where user_id=u returning * into b;
  reset_now:=true;
 end if;
 if reset_now then update private.play80_plinko_windows set visit_id=p_visit where user_id=u; end if;
 select * into g from private.play80_plinko_windows where user_id=u;
 return jsonb_build_object('ok',true,'reset',reset_now,'cycle_round',b.round_no+1,'active_round',g.round_id);
end
$function$;
create or replace function public.play80_plinko_play_v2(p_id uuid,p_stake bigint,p_visit uuid) returns jsonb language plpgsql security definer set search_path='' as $function$
declare
 u uuid:=auth.uid(); r private.plinko_plays%rowtype; w public.demo_wallets%rowtype; b private.plinko_blocks%rowtype; g private.play80_plinko_windows%rowtype;
 counts integer[]; total integer; expected_remaining integer; sample integer; band integer; slots integer[];
 multipliers constant integer[]:=array[5,2,0,1,5,0,1,2,5,0,1,2,0,5,0];
 s integer; cycle smallint; i integer;
begin
 if u is null or p_visit is null or p_id is null or p_stake is null then raise exception 'Verified account and Plinko visit required'; end if;
 if not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_plinko_finish(u);
 select * into strict w from public.demo_wallets where user_id=u;
 select * into r from private.plinko_plays where user_id=u and not paid;
 if found then
  if r.id=p_id and r.stake=p_stake then
   return jsonb_build_object('id',r.id,'slot',r.slot,'stake',r.stake,'paid',r.paid,'reward',case when r.paid then r.reward end,'balance',w.balance-w.held_balance,'ms',greatest(0,extract(epoch from(r.ready_at-clock_timestamp()))*1000),'cycle_round',r.cycle_round);
  end if;
  raise exception 'Another Plinko round is active';
 end if;
 select * into strict g from private.play80_plinko_windows where user_id=u for update;
 if g.visit_id is distinct from p_visit or g.round_id is distinct from p_id or clock_timestamp()>=g.closes_at then raise exception 'Plinko betting window closed or visit expired'; end if;
 if p_stake not between 1 and 1000000 then raise exception 'Invalid bet'; end if;
 if p_stake>w.balance-w.held_balance then raise exception 'পর্যাপ্ত কয়েন নেই'; end if;
 select * into strict b from private.plinko_blocks where user_id=u for update;
 if b.visit_id is distinct from p_visit then raise exception 'Plinko visit changed; reopen the game'; end if;
 if b.round_no>=100 then b.round_no:=0;b.remaining:=array[43,12,5,0];
 elsif b.round_no=0 then b.remaining:=array[43,12,5,0];
 elsif b.round_no=60 then b.remaining:=array[13,4,3,0];
 elsif b.round_no=80 then b.remaining:=array[10,4,2,4];
 end if;
 counts:=b.remaining;
 select coalesce(sum(v),0)::integer into total from unnest(counts) as a(v);
 expected_remaining:=case when b.round_no<60 then 60-b.round_no when b.round_no<80 then 80-b.round_no else 100-b.round_no end;
 if total<>expected_remaining or total<=0 then raise exception 'Plinko cycle state mismatch'; end if;
 sample:=private.play80_demo_uniform(total);
 for i in 1..4 loop sample:=sample-counts[i];if sample<0 then band:=i;exit;end if;end loop;
 if band is null then raise exception 'Plinko outcome selection failed'; end if;
 counts[band]:=counts[band]-1;
 select array_agg(ord-1 order by ord) into slots from unnest(multipliers) with ordinality as a(m,ord) where m=(array[0,1,2,5])[band];
 if coalesce(cardinality(slots),0)=0 then raise exception 'Plinko slot map invalid'; end if;
 s:=slots[1+private.play80_demo_uniform(cardinality(slots))];
 cycle:=(b.round_no+1)::smallint;
 insert into private.plinko_plays(user_id,id,stake,slot,reward,ready_at,cycle_round) values(u,p_id,p_stake,s,p_stake*multipliers[s+1],clock_timestamp()+interval '3.2 seconds',cycle) returning * into r;
 update private.plinko_blocks set remaining=counts,round_no=cycle,visit_id=p_visit where user_id=u;
 update public.demo_wallets set balance=balance-p_stake,updated_at=clock_timestamp() where user_id=u returning * into w;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_entry',-p_stake,w.balance,'demo-arcade-entry:plinko:'||p_id,'Plinko bet');
 return jsonb_build_object('id',r.id,'slot',r.slot,'stake',r.stake,'paid',r.paid,'reward',null,'balance',w.balance-w.held_balance,'ms',greatest(0,extract(epoch from(r.ready_at-clock_timestamp()))*1000),'cycle_round',cycle);
end
$function$;
create or replace function public.play80_plinko_window_v2(p_visit uuid,p_round uuid default null,p_stake bigint default null) returns jsonb language plpgsql security definer set search_path='' as $function$
declare
 u uuid:=auth.uid(); w public.demo_wallets%rowtype; b private.plinko_blocks%rowtype; g private.play80_plinko_windows%rowtype; r private.plinko_plays%rowtype;
 now_at timestamptz; response jsonb; phase text; until_at timestamptz; rejection text;
begin
 if u is null or p_visit is null then raise exception 'Verified account and Plinko visit required'; end if;
 if not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'Verified account required'; end if;
 select * into strict w from public.demo_wallets where user_id=u for update;
 perform private.play80_plinko_finish(u);
 now_at:=clock_timestamp();
 select * into b from private.plinko_blocks where user_id=u for update;
 if not found or b.visit_id is distinct from p_visit then raise exception 'Plinko visit expired. Close and reopen the game.'; end if;
 if b.round_no>=100 then update private.plinko_blocks set remaining=array[43,12,5,0],round_no=0 where user_id=u returning * into b; end if;
 select * into g from private.play80_plinko_windows where user_id=u for update;
 if g.round_id is null or now_at>=g.next_at then
  if p_stake is not null then rejection:='Betting window closed';end if;
  select * into r from private.plinko_plays where user_id=u and not paid;
  if r.id is not null then
   insert into private.play80_plinko_windows(user_id,round_id,closes_at,result_at,next_at,practice_slot,bet_id,visit_id)
   values(u,gen_random_uuid(),now_at,r.ready_at,r.ready_at+interval '1.5 seconds',0,r.id,p_visit)
   on conflict(user_id) do update set round_id=excluded.round_id,closes_at=excluded.closes_at,result_at=excluded.result_at,next_at=excluded.next_at,practice_slot=excluded.practice_slot,bet_id=excluded.bet_id,visit_id=excluded.visit_id returning * into g;
  else
   insert into private.play80_plinko_windows(user_id,round_id,closes_at,result_at,next_at,practice_slot,bet_id,visit_id)
   values(u,gen_random_uuid(),now_at+interval '6 seconds',now_at+interval '9.2 seconds',now_at+interval '10.7 seconds',private.play80_demo_uniform(15),null,p_visit)
   on conflict(user_id) do update set round_id=excluded.round_id,closes_at=excluded.closes_at,result_at=excluded.result_at,next_at=excluded.next_at,practice_slot=excluded.practice_slot,bet_id=null,visit_id=excluded.visit_id returning * into g;
  end if;
 elsif g.visit_id is distinct from p_visit then raise exception 'Plinko visit changed. Close and reopen the game.';
 end if;
 if p_stake is not null and rejection is null then
  if p_round is distinct from g.round_id or now_at>=g.closes_at then rejection:='Betting window closed';
  elsif p_stake not between 1 and 1000000 then rejection:='Invalid bet';
  elsif g.bet_id is not null then
   select * into r from private.plinko_plays where user_id=u and id=g.bet_id;
   if not found then rejection:='Round record missing';elsif r.stake is distinct from p_stake then rejection:='Bet already accepted';end if;
  elsif p_stake>w.balance-w.held_balance then rejection:='Insufficient virtual coins';
  else
   response:=public.play80_plinko_play_v2(g.round_id,p_stake,p_visit);
   if (response->>'id')::uuid is distinct from g.round_id then raise exception 'Another round is active';end if;
   update private.play80_plinko_windows set bet_id=g.round_id where user_id=u returning * into g;
  end if;
 end if;
 now_at:=clock_timestamp();
 if g.bet_id is not null then select * into r from private.plinko_plays where user_id=u and id=g.bet_id;else r:=null;end if;
 if now_at<g.closes_at then phase:='bet';until_at:=g.closes_at;
 elsif now_at<g.result_at then phase:='drop';until_at:=g.result_at;
 else
  phase:='result';until_at:=g.next_at;perform private.play80_plinko_finish(u);
  if g.bet_id is not null then select * into r from private.plinko_plays where user_id=u and id=g.bet_id;end if;
 end if;
 select * into strict w from public.demo_wallets where user_id=u;
 select * into strict b from private.plinko_blocks where user_id=u;
 return jsonb_build_object('round',g.round_id,'phase',phase,'ms',greatest(0,extract(epoch from until_at-clock_timestamp())*1000),
  'stake',r.stake,'slot',case when phase<>'bet' then coalesce(r.slot,g.practice_slot) end,
  'reward',case when phase='result' and r.paid then r.reward end,'paid',coalesce(r.paid,false),
  'rejection',rejection,'balance',w.balance-w.held_balance,
  'cycle_round',case when r.id is not null then r.cycle_round else b.round_no+1 end,
  'cycle_progress',b.round_no,'distribution_version','plinko-disclosed-cycle-v2');
end
$function$;
revoke all on function public.play80_plinko_begin_visit(uuid) from public,anon;
grant execute on function public.play80_plinko_begin_visit(uuid) to authenticated;
revoke all on function public.play80_plinko_play_v2(uuid,bigint,uuid) from public,anon,authenticated;
revoke all on function public.play80_plinko_window_v2(uuid,uuid,bigint) from public,anon;
grant execute on function public.play80_plinko_window_v2(uuid,uuid,bigint) to authenticated;
comment on function public.play80_plinko_begin_visit(uuid) is 'Starts or idempotently resumes a Plinko visit. A new visit token resets its disclosed 100-accepted-stake cycle.';
comment on function public.play80_plinko_window_v2(uuid,uuid,bigint) is 'Six-second Plinko betting window using the disclosed server-enforced 100-stake cycle.';
