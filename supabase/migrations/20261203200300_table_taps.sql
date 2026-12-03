create table private.table_taps(uid uuid not null, tap uuid not null, game text not null, epoch bigint not null, stake bigint not null, pick integer, paid bigint, primary key(uid,tap),foreign key(game,epoch) references private.timed_table_rounds);
create index table_taps_pending on private.table_taps(epoch,uid) where paid is null;
create function private.settle_table_taps(target uuid default null) returns void language plpgsql security definer set search_path='' as $$
declare t record; award bigint; bal bigint;
begin
 for t in select b.*,r.slot from private.table_taps b join private.timed_table_rounds r using(game,epoch)
 where b.paid is null and (target is null or b.uid=target) and b.epoch<floor(extract(epoch from clock_timestamp())/6)
 order by b.uid,b.epoch,b.tap for update of b skip locked loop
 award:=t.stake*case when t.game='roulette' then case when t.pick=t.slot then 36 else 0 end else (array[5,0,2,0,3,0,2])[t.slot+1] end;
 if award>0 then
 update public.demo_wallets set balance=balance+award where user_id=t.uid returning balance into strict bal;
 insert into public.wallet_transactions(user_id,transaction_type,delta,balance_after,operation_key,description) values(t.uid,'demo_arcade_win',award,bal,'tap-win:'||t.uid||':'||t.tap,'Table win');
 end if;
 update private.table_taps set paid=award where uid=t.uid and tap=t.tap;
 end loop;
end $$;
create function public.play80_table_taps(p_game text,p_epoch bigint,p_stake bigint,p_pick integer,p_tap uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r jsonb; e bigint; bal bigint; total bigint; won bigint;
begin
 r:=public.play80_timed_table(p_game);e:=(r->>'epoch')::bigint;
 perform private.settle_table_taps(u);
 if p_tap is not null and not exists(select 1 from private.table_taps where uid=u and tap=p_tap) then
 if p_epoch is distinct from e or p_stake is null or p_stake not between 1 and 1000000 or (p_game='roulette' and (p_pick is null or p_pick not between 0 and 36)) then raise exception 'সময় বা বেট সঠিক নয়';end if;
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
end $$;
revoke all on function private.settle_table_taps(uuid),public.play80_table_taps(text,bigint,bigint,integer,uuid) from public,anon,authenticated;
grant execute on function public.play80_table_taps(text,bigint,bigint,integer,uuid) to authenticated;
select cron.schedule('play80-settle-table-taps','* * * * *','select private.settle_table_taps()');
