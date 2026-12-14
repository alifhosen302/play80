-- One guarded visit per authenticated session and game screen.
-- No wallet writes. Only still-open rows bound to that exact visit can forfeit.
create table private.p8_visits(
 actor uuid not null, sid text not null, screen text not null, ticket uuid not null,
 expires timestamptz not null, closed boolean not null default false,
 primary key(actor,sid,screen),unique(ticket));
create index p8_due on private.p8_visits(expires) where not closed;
revoke all on private.p8_visits from public,anon,authenticated;
create function private.p8_done() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from private.p8_visits where ticket=old.p8_visit and not closed and expires<=clock_timestamp()) then
  raise exception 'Round expired';
 end if;
 new.p8_visit:=null;
 return new;
end $$;
revoke all on function private.p8_done() from public,anon,authenticated;
create function private.p8_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare u uuid; v private.p8_visits; k text:=auth.jwt()->>'session_id';
begin
 if tg_op='UPDATE' and old.p8_visit is not null then
  select * into v from private.p8_visits where ticket=old.p8_visit;
  if found and not v.closed and v.expires<=clock_timestamp() then raise exception 'Round expired'; end if;
  if found and not v.closed then return new; end if;
  new.p8_visit:=null;
  return new;
 end if;
 u:=(to_jsonb(new)->>tg_argv[1])::uuid;
 if u is null then return new; end if;
 select * into v from private.p8_visits where actor=u and screen=tg_argv[0]
  and (sid=k or (k is null and tg_table_name in ('play80_skill_rounds','memory_runs') and not closed))
  order by expires desc limit 1 for update;
 if found then
  if v.closed or v.expires<=clock_timestamp() then raise exception 'Visit ended'; end if;
  new.p8_visit:=v.ticket;
 end if;
 return new;
end $$;
revoke all on function private.p8_guard() from public,anon,authenticated;
alter table private.play80_wave2 add column p8_visit uuid;
create index on private.play80_wave2(p8_visit) where p8_visit is not null and status='live';
create trigger p8_bind before insert or update on private.play80_wave2 for each row
 when (new.status='live') execute function private.p8_guard('skill-preview','actor');
alter table private.play80_arc5 add column p8_visit uuid;
create index on private.play80_arc5(p8_visit) where p8_visit is not null and status='live';
create trigger p8_bind before insert or update on private.play80_arc5 for each row
 when (new.status='live') execute function private.p8_guard('skill-preview','actor');
alter table private.play80_orchard_rounds add column p8_visit uuid;
create index on private.play80_orchard_rounds(p8_visit) where p8_visit is not null and paid is null;
create trigger p8_bind before insert or update on private.play80_orchard_rounds for each row
 when (new.paid is null) execute function private.p8_guard('arcade','user_id');
alter table private.play80_arcade_rounds add column p8_visit uuid;
create index on private.play80_arcade_rounds(p8_visit) where p8_visit is not null and reward is null;
create trigger p8_bind before insert or update on private.play80_arcade_rounds for each row
 when (new.reward is null) execute function private.p8_guard('arcade','user_id');
alter table private.flight_sessions add column p8_visit uuid;
create index on private.flight_sessions(p8_visit) where p8_visit is not null and stake>0 and paid is null;
create trigger p8_bind before insert or update on private.flight_sessions for each row
 when (new.stake>0 and new.paid is null) execute function private.p8_guard('flight','user_id');
alter table private.spin_time_live add column p8_visit uuid;
create index on private.spin_time_live(p8_visit) where p8_visit is not null and stake>0 and not settled;
create trigger p8_bind before insert or update on private.spin_time_live for each row
 when (new.stake>0 and not new.settled) execute function private.p8_guard('wheel','user_id');
alter table private.show_sessions add column p8_visit uuid;
create index on private.show_sessions(p8_visit) where p8_visit is not null and bets<>'{}'::jsonb and not settled;
create trigger p8_bind before insert or update on private.show_sessions for each row
 when (new.bets<>'{}'::jsonb and not new.settled) execute function private.p8_guard('crazyshow','user_id');
alter table private.avatar_dice_sessions add column p8_visit uuid;
create index on private.avatar_dice_sessions(p8_visit) where p8_visit is not null and bets<>'{}'::jsonb and not settled;
create trigger p8_bind before insert or update on private.avatar_dice_sessions for each row
 when (new.bets<>'{}'::jsonb and not new.settled) execute function private.p8_guard('dice','user_id');
alter table private.plinko_plays add column p8_visit uuid;
create index on private.plinko_plays(p8_visit) where p8_visit is not null and not paid;
create trigger p8_bind before insert or update on private.plinko_plays for each row
 when (not new.paid) execute function private.p8_guard('arcade','user_id');
alter table private.table_taps add column p8_visit uuid;
create index on private.table_taps(p8_visit) where p8_visit is not null and paid is null;
create trigger p8_bind before insert or update on private.table_taps for each row
 when (new.paid is null) execute function private.p8_guard('arcade','uid');
alter table private.timed_table_bets add column p8_visit uuid;
create index on private.timed_table_bets(p8_visit) where p8_visit is not null and paid is null;
create trigger p8_bind before insert or update on private.timed_table_bets for each row
 when (new.paid is null) execute function private.p8_guard('arcade','uid');
alter table private.play80_skill_rounds add column p8_visit uuid;
create index on private.play80_skill_rounds(p8_visit) where p8_visit is not null and finished_at is null;
create trigger p8_bind before insert or update on private.play80_skill_rounds for each row
 when (new.finished_at is null) execute function private.p8_guard('skill-preview','user_id');
alter table public.memory_runs add column p8_visit uuid;
create index on public.memory_runs(p8_visit) where p8_visit is not null and finished_at is null and user_id is not null;
create trigger p8_bind before insert or update on public.memory_runs for each row
 when (new.finished_at is null and new.user_id is not null) execute function private.p8_guard('memory','user_id');

create function private.p8_close(p_ticket uuid) returns void language plpgsql security definer set search_path='' as $$
declare v private.p8_visits;
begin
 update private.p8_visits set closed=true where ticket=p_ticket and not closed returning * into v;
 if not found then return; end if;
 if v.screen='skill-preview' then update private.play80_wave2 set status='lost',finished_at=clock_timestamp() where actor=v.actor and p8_visit=v.ticket and status='live'; end if;
 if v.screen='skill-preview' then update private.play80_arc5 set status='lost',changed_at=clock_timestamp() where actor=v.actor and p8_visit=v.ticket and status='live'; end if;
 if v.screen='arcade' then update private.play80_orchard_rounds set paid=0 where user_id=v.actor and p8_visit=v.ticket and paid is null; end if;
 if v.screen='arcade' then update private.play80_arcade_rounds set reward=0,revision=revision+1,visible=visible||'{"forfeit":true}'::jsonb where user_id=v.actor and p8_visit=v.ticket and reward is null; end if;
 if v.screen='flight' then update private.flight_sessions set paid=0,locked_rate=null where user_id=v.actor and p8_visit=v.ticket and stake>0 and paid is null; end if;
 if v.screen='wheel' then update private.spin_time_live set reward=0,settled=true,closes=least(closes,clock_timestamp()) where user_id=v.actor and p8_visit=v.ticket and stake>0 and not settled; end if;
 if v.screen='crazyshow' then update private.show_sessions set settled=true,multiplier=0,deadline=least(deadline,clock_timestamp()) where user_id=v.actor and p8_visit=v.ticket and bets<>'{}'::jsonb and not settled; end if;
 if v.screen='dice' then update private.avatar_dice_sessions set settled=true,multiplier=0,deadline=least(deadline,clock_timestamp()) where user_id=v.actor and p8_visit=v.ticket and bets<>'{}'::jsonb and not settled; end if;
 if v.screen='arcade' then update private.plinko_plays set paid=true,reward=0 where user_id=v.actor and p8_visit=v.ticket and not paid; end if;
 if v.screen='arcade' then update private.table_taps set paid=0 where uid=v.actor and p8_visit=v.ticket and paid is null; end if;
 if v.screen='arcade' then update private.timed_table_bets set paid=0 where uid=v.actor and p8_visit=v.ticket and paid is null; end if;
 if v.screen='skill-preview' then update private.play80_skill_rounds set finished_at=clock_timestamp(),score=0 where user_id=v.actor and p8_visit=v.ticket and finished_at is null; end if;
 if v.screen='memory' then update public.memory_runs set finished_at=clock_timestamp(),score=0 where user_id=v.actor and p8_visit=v.ticket and finished_at is null and user_id is not null; end if;
end $$;
revoke all on function private.p8_close(uuid) from public,anon,authenticated;
create function public.play80_presence(p_screen text,p_ticket uuid,p_cmd text)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); k text:=auth.jwt()->>'session_id'; v private.p8_visits;
begin
 if u is null or k is null or p_ticket is null or p_screen is null or p_screen not in
 ('skill-preview','wheel','arcade','memory','crazyshow','flight','dice') then return false; end if;
 perform 1 from public.demo_wallets where user_id=u for update;
 if not found then return false; end if;
 select * into v from private.p8_visits where actor=u and sid=k and screen=p_screen for update;
 if found and v.ticket=p_ticket then
  if v.closed then return false; end if;
  if p_cmd='quit' or v.expires<=clock_timestamp() then perform private.p8_close(v.ticket);return false;end if;
  if p_cmd='beat' or p_cmd='enter' then
   update private.p8_visits set expires=clock_timestamp()+interval '20 seconds' where ticket=v.ticket;
   return true;
  end if;
 elsif p_cmd='enter' then
  if v.ticket is not null then perform private.p8_close(v.ticket);end if;
  insert into private.p8_visits values(u,k,p_screen,p_ticket,clock_timestamp()+interval '20 seconds',false)
  on conflict(actor,sid,screen) do update set ticket=excluded.ticket,expires=excluded.expires,closed=false;
  return true;
 end if;
 return false;
end $$;
revoke all on function public.play80_presence(text,uuid,text) from public,anon;
grant execute on function public.play80_presence(text,uuid,text) to authenticated;
create function private.p8_sweep() returns void language plpgsql security definer set search_path='' as $$
declare r record;
begin
 for r in select actor,ticket from private.p8_visits where not closed and expires<=now() order by expires limit 256 loop
  perform 1 from public.demo_wallets where user_id=r.actor for update skip locked;
  if found and exists(select 1 from private.p8_visits where ticket=r.ticket and not closed and expires<=clock_timestamp()) then
   perform private.p8_close(r.ticket);
  end if;
 end loop;
end $$;
revoke all on function private.p8_sweep() from public,anon,authenticated;
select cron.schedule('play80-expire-visits','2 seconds','select private.p8_sweep()');
create trigger p8_done before update on private.play80_wave2 for each row
 when (old.p8_visit is not null and not (new.status='live')) execute function private.p8_done();
create trigger p8_done before update on private.play80_arc5 for each row
 when (old.p8_visit is not null and not (new.status='live')) execute function private.p8_done();
create trigger p8_done before update on private.play80_orchard_rounds for each row
 when (old.p8_visit is not null and not (new.paid is null)) execute function private.p8_done();
create trigger p8_done before update on private.play80_arcade_rounds for each row
 when (old.p8_visit is not null and not (new.reward is null)) execute function private.p8_done();
create trigger p8_done before update on private.flight_sessions for each row
 when (old.p8_visit is not null and not (new.stake>0 and new.paid is null)) execute function private.p8_done();
create trigger p8_done before update on private.spin_time_live for each row
 when (old.p8_visit is not null and not (new.stake>0 and not new.settled)) execute function private.p8_done();
create trigger p8_done before update on private.show_sessions for each row
 when (old.p8_visit is not null and not (new.bets<>'{}'::jsonb and not new.settled)) execute function private.p8_done();
create trigger p8_done before update on private.avatar_dice_sessions for each row
 when (old.p8_visit is not null and not (new.bets<>'{}'::jsonb and not new.settled)) execute function private.p8_done();
create trigger p8_done before update on private.plinko_plays for each row
 when (old.p8_visit is not null and not (not new.paid)) execute function private.p8_done();
create trigger p8_done before update on private.table_taps for each row
 when (old.p8_visit is not null and not (new.paid is null)) execute function private.p8_done();
create trigger p8_done before update on private.timed_table_bets for each row
 when (old.p8_visit is not null and not (new.paid is null)) execute function private.p8_done();
create trigger p8_done before update on private.play80_skill_rounds for each row
 when (old.p8_visit is not null and not (new.finished_at is null)) execute function private.p8_done();
create trigger p8_done before update on public.memory_runs for each row
 when (old.p8_visit is not null and not (new.finished_at is null and new.user_id is not null)) execute function private.p8_done();
