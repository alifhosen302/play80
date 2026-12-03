create table private.timed_table_rounds (
 game text not null, epoch bigint not null, slot integer not null,
 primary key(game,epoch)
);
create table private.timed_table_bets (
 uid uuid not null references auth.users, game text not null, epoch bigint not null,
 stake bigint not null, pick integer, paid bigint,
 primary key(uid,game,epoch), foreign key(game,epoch) references private.timed_table_rounds
);
create index timed_bets_pending on private.timed_table_bets(epoch,uid) where paid is null;
create function private.timed_slot(g text) returns integer language plpgsql volatile set search_path='' as $$
declare d integer;
begin
 if g='roulette' then return private.play80_demo_uniform(37); end if;
 d:=private.play80_demo_uniform(100);
 if d<70 then return (array[1,3,5])[1+private.play80_demo_uniform(3)]; end if;
 if d<94 then return (array[2,6])[1+private.play80_demo_uniform(2)]; end if;
 if d<99 then return 4; end if;
 return 0;
end $$;
create function private.timed_settle(target uuid default null) returns void language plpgsql security definer set search_path='' as $$
declare b record; amount bigint; bal bigint;
begin
 for b in select w.*,r.slot from private.timed_table_bets w join private.timed_table_rounds r using(game,epoch)
 where w.paid is null and w.epoch<floor(extract(epoch from clock_timestamp())/6)::bigint and (target is null or w.uid=target)
 order by w.uid,w.epoch,w.game for update of w skip locked loop
 amount:=b.stake*case when b.game='plinko' then (array[5,0,2,0,3,0,2])[b.slot+1] when b.slot=b.pick then 36 else 0 end;
 if amount>0 then
 update public.demo_wallets set balance=balance+amount,updated_at=now() where user_id=b.uid returning balance into strict bal;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description)
 values(b.uid,'demo_arcade_win',amount,bal,concat('timed-win:',b.uid,':',b.game,':',b.epoch),'Timed table result');
 end if;
 update private.timed_table_bets set paid=amount where uid=b.uid and game=b.game and epoch=b.epoch;
 end loop;
end $$;
create function public.play80_timed_table(p_game text,p_epoch bigint default null,p_stake bigint default null,p_pick integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); e bigint; bal bigint; prior jsonb; wager bigint;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null and not is_anonymous and (banned_until is null or banned_until<=now()) and coalesce(raw_app_meta_data->>'role','player') in ('player','owner')) then raise exception 'আগে লগইন করুন'; end if;
 if p_game is null or p_game not in ('roulette','plinko') then raise exception 'Invalid game'; end if;
 perform private.timed_settle(u);
 e:=floor(extract(epoch from clock_timestamp())/6)::bigint;
 insert into private.timed_table_rounds values(p_game,e,private.timed_slot(p_game)) on conflict do nothing;
 if p_stake is not null then
 if p_epoch is distinct from e or p_stake not between 1 and 1000000 or (p_game='roulette' and (p_pick is null or p_pick not between 0 and 36)) then raise exception 'সময় বা বেট সঠিক নয়'; end if;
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
 select jsonb_build_object('slot',r.slot,'stake',w.stake,'reward',w.paid) into prior from private.timed_table_rounds r left join private.timed_table_bets w on w.game=r.game and w.epoch=r.epoch and w.uid=u where r.game=p_game and r.epoch=e-1;
 return jsonb_build_object('epoch',e,'ms',greatest(0,(e+1)*6000-extract(epoch from clock_timestamp())*1000),'stake',wager,'prior',prior);
end $$;
revoke all on function private.timed_settle(uuid),private.timed_slot(text),public.play80_timed_table(text,bigint,bigint,integer) from public,anon,authenticated;
grant execute on function public.play80_timed_table(text,bigint,bigint,integer) to authenticated;
create extension if not exists pg_cron;
select cron.schedule('play80-settle-timed-tables','*/1 * * * *','select private.timed_settle()');
