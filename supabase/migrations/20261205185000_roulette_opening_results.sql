create table private.play80_roulette_opening_results(
 user_id uuid not null references auth.users(id) on delete cascade, epoch bigint not null,
 slot integer not null check(slot between 0 and 36), primary key(user_id,epoch)
);
alter table private.play80_roulette_opening_results enable row level security;
revoke all on private.play80_roulette_opening_results from public,anon,authenticated;
create table private.play80_roulette_rule_start as
 select floor(extract(epoch from clock_timestamp())/6)::bigint+1 as epoch;
alter table private.play80_roulette_rule_start enable row level security;
revoke all on private.play80_roulette_rule_start from public,anon,authenticated;
create function private.play80_roulette_opening(u uuid,round_epoch bigint) returns boolean
language sql stable set search_path='' as $$
 select round_epoch>=(select epoch from private.play80_roulette_rule_start) and count(*)<3 from (
  select epoch from private.table_taps where uid=u and game='roulette' and epoch<round_epoch
  union
  select epoch from private.timed_table_bets where uid=u and game='roulette' and epoch<round_epoch
  limit 3
 ) played
$$;
create function private.play80_roulette_verify_pick(u uuid,round_epoch bigint,n integer) returns void
language plpgsql set search_path='' as $$
declare alternatives integer;
begin
 if not private.play80_roulette_opening(u,round_epoch) then return;end if;
 select count(*) into alternatives from generate_series(0,36) v(k)
 where k<>n and not exists(select 1 from private.table_taps where uid=u and game='roulette' and epoch=round_epoch and pick=k)
  and not exists(select 1 from private.timed_table_bets where uid=u and game='roulette' and epoch=round_epoch and pick=k);
 if alternatives=0 then raise exception 'Keep one number unselected in the first three rounds';end if;
end $$;
create function private.play80_roulette_landing(u uuid,round_epoch bigint,ordinary integer) returns integer
language plpgsql set search_path='' as $$
declare k integer; chosen integer[];
begin
 if not private.play80_roulette_opening(u,round_epoch) then return ordinary;end if;
 select slot into k from private.play80_roulette_opening_results where user_id=u and epoch=round_epoch;
 if found then return k;end if;
 select array_agg(v order by v) into chosen from generate_series(0,36) s(v)
 where not exists(select 1 from private.table_taps where uid=u and game='roulette' and epoch=round_epoch and pick=v)
  and not exists(select 1 from private.timed_table_bets where uid=u and game='roulette' and epoch=round_epoch and pick=v);
 -- Historical rounds can have every number covered. Leave their original rules intact.
 if coalesce(cardinality(chosen),0) in (0,37) then return ordinary;end if;
 k:=chosen[1+private.play80_demo_uniform(cardinality(chosen))];
 insert into private.play80_roulette_opening_results values(u,round_epoch,k) on conflict do nothing;
 select slot into strict k from private.play80_roulette_opening_results where user_id=u and epoch=round_epoch;
 return k;
end $$;
revoke all on function private.play80_roulette_opening(uuid,bigint),private.play80_roulette_verify_pick(uuid,bigint,integer),private.play80_roulette_landing(uuid,bigint,integer) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION public.play80_table_taps(p_game text, p_epoch bigint, p_stake bigint, p_pick integer, p_tap uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); r jsonb; e bigint; bal bigint; total bigint; won bigint;
begin
 r:=public.play80_timed_table(p_game);e:=(r->>'epoch')::bigint;
 perform private.settle_table_taps(u);
 if p_tap is not null and not exists(select 1 from private.table_taps where uid=u and tap=p_tap) then
 if p_epoch is distinct from e or p_stake is null or p_stake not between 1 and 1000000 or (p_game='roulette' and (p_pick is null or p_pick not between 0 and 36)) then raise exception 'সময় বা বেট সঠিক নয়';end if;
 if p_game='roulette' then
   perform 1 from public.demo_wallets where user_id=u for update;
   perform private.play80_roulette_verify_pick(u,e,p_pick);
 end if;
 insert into private.table_taps values(u,p_tap,p_game,e,p_stake,p_pick,null) on conflict do nothing;
 if found then
 update public.demo_wallets set balance=balance-p_stake where user_id=u and balance-held_balance>=p_stake returning balance into bal;
 if not found then raise exception 'পর্যাপ্ত কয়েন নেই';end if;
 if floor(extract(epoch from clock_timestamp())/6)<>e then raise exception 'সময় শেষ';end if;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(u,'demo_arcade_entry',-p_stake,bal,'tap-entry:'||u||':'||p_tap,'Table bet');
 end if;
 end if;
 select sum(stake) into total from private.table_taps where uid=u and game=p_game and epoch=e;
 r:=r||jsonb_build_object('stake',total);
 select sum(stake),case when count(*) filter(where paid is null)=0 then sum(paid) end into total,won from private.table_taps where uid=u and game=p_game and epoch=e-1;
 if total is not null then r:=jsonb_set(r,'{prior}',(r->'prior')||jsonb_build_object('stake',total,'reward',won));end if;
 return r;
end $function$
;
CREATE OR REPLACE FUNCTION public.play80_timed_table(p_game text, p_epoch bigint DEFAULT NULL::bigint, p_stake bigint DEFAULT NULL::bigint, p_pick integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); e bigint; bal bigint; prior jsonb; wager bigint;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'আগে লগইন করুন'; end if;
 if p_game is null or p_game not in ('roulette','plinko') then raise exception 'Invalid game'; end if;
 perform private.timed_settle(u);
 e:=floor(extract(epoch from clock_timestamp())/6)::bigint;
 insert into private.timed_table_rounds values(p_game,e,private.timed_slot(p_game)) on conflict do nothing;
 if p_stake is not null then
 if p_epoch is distinct from e or p_stake not between 1 and 1000000 or (p_game='roulette' and (p_pick is null or p_pick not between 0 and 36)) then raise exception 'সময় বা বেট সঠিক নয়'; end if;
 if p_game='roulette' then
   perform 1 from public.demo_wallets where user_id=u for update;
   perform private.play80_roulette_verify_pick(u,e,p_pick);
 end if;
 insert into private.timed_table_bets(uid,game,epoch,stake,pick) values(u,p_game,e,p_stake,p_pick) on conflict do nothing;
 if found then
 update public.demo_wallets set balance=balance-p_stake,updated_at=now() where user_id=u and balance-held_balance>=p_stake returning balance into bal;
 if not found then raise exception 'পর্যাপ্ত কয়েন নেই'; end if;
 if floor(extract(epoch from clock_timestamp())/6)::bigint<>e then raise exception 'সময় শেষ'; end if;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(u,'demo_arcade_entry',-p_stake,bal,concat('timed-entry:',u,':',p_game,':',e),'Timed table entry');
 end if;
 end if;
 select stake into wager from private.timed_table_bets where uid=u and game=p_game and epoch=e;
 select jsonb_build_object('slot',case when p_game='roulette' then private.play80_roulette_landing(u,r.epoch,r.slot) else r.slot end,'stake',w.stake,'reward',w.paid) into prior from private.timed_table_rounds r left join private.timed_table_bets w on w.game=r.game and w.epoch=r.epoch and w.uid=u where r.game=p_game and r.epoch=e-1;
 return jsonb_build_object('epoch',e,'ms',greatest(0,(e+1)*6000-extract(epoch from clock_timestamp())*1000),'stake',wager,'prior',prior);
end $function$
;
CREATE OR REPLACE FUNCTION private.settle_table_taps(target uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare t record; award bigint; bal bigint;
begin
 for t in select b.*,r.slot from private.table_taps b join private.timed_table_rounds r using(game,epoch)
 where b.paid is null and (target is null or b.uid=target) and b.epoch<floor(extract(epoch from clock_timestamp())/6)
 order by b.uid,b.epoch,b.tap for update of b skip locked loop
 award:=t.stake*case when t.game='roulette' then case when t.pick=private.play80_roulette_landing(t.uid,t.epoch,t.slot) then 36 else 0 end else (array[5,0,2,0,3,0,2])[t.slot+1] end;
 if award>0 then
 update public.demo_wallets set balance=balance+award where user_id=t.uid returning balance into strict bal;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(t.uid,'demo_arcade_win',award,bal,'tap-win:'||t.uid||':'||t.tap,'Table win');
 end if;
 update private.table_taps set paid=award where uid=t.uid and tap=t.tap;
 end loop;
end $function$
;
CREATE OR REPLACE FUNCTION private.timed_settle(target uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare b record; amount bigint; bal bigint;
begin
 for b in select w.*,r.slot from private.timed_table_bets w join private.timed_table_rounds r using(game,epoch)
 where w.paid is null and w.epoch<floor(extract(epoch from clock_timestamp())/6)::bigint and (target is null or w.uid=target)
 order by w.uid,w.epoch,w.game for update of w skip locked loop
 amount:=b.stake*case when b.game='plinko' then (array[5,0,2,0,3,0,2])[b.slot+1] when private.play80_roulette_landing(b.uid,b.epoch,b.slot)=b.pick then 36 else 0 end;
 if amount>0 then
 update public.demo_wallets set balance=balance+amount,updated_at=now() where user_id=b.uid returning balance into strict bal;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(b.uid,'demo_arcade_win',amount,bal,concat('timed-win:',b.uid,':',b.game,':',b.epoch),'Timed table result');
 end if;
 update private.timed_table_bets set paid=amount where uid=b.uid and game=b.game and epoch=b.epoch;
 end loop;
end $function$
;
