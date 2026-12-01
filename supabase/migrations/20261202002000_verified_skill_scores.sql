-- Standalone, replay-verified skill scores. No wallet or tournament payout.
create table private.play80_skill_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  game text not null check (game in ('temple','subway','coinrun','candy')),
  level integer not null check (level between 0 and 3),
  seed bigint not null check (seed between 0 and 4294967295),
  score integer check (score >= 0),
  created_at timestamptz not null default clock_timestamp(),
  finished_at timestamptz
);
create index play80_skill_rounds_recent on private.play80_skill_rounds(user_id,created_at desc);
create index play80_skill_rounds_best on private.play80_skill_rounds(user_id,game,level,score desc) where score is not null;
alter table private.play80_skill_rounds enable row level security;
revoke all on private.play80_skill_rounds from public,anon,authenticated;

create function public.play80_skill_round_store(
  p_user uuid,p_game text,p_level integer,p_action text,p_round uuid,p_score integer,p_ticks integer
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  r private.play80_skill_rounds%rowtype;
  bytes bytea;
  best integer;
begin
  if p_user is null or not exists (select 1 from auth.users
    where id=p_user and email_confirmed_at is not null and not is_anonymous
      and (banned_until is null or banned_until<=now())
      and coalesce(raw_app_meta_data->>'role','player')='player') then
    raise exception 'Verified player required';
  end if;
  if p_game is null or p_game not in ('temple','subway','coinrun','candy')
    or p_level is null or p_level not between 0 and 3
    or (p_game<>'candy' and p_level<>0) then raise exception 'Invalid skill game'; end if;
  if p_action='start' then
    perform pg_advisory_xact_lock(hashtextextended(p_user::text,79042));
    if exists(select 1 from private.play80_skill_rounds where user_id=p_user and created_at>clock_timestamp()-interval '1 second') then
      raise exception 'Please wait before starting a new round';
    end if;
    bytes:=uuid_send(gen_random_uuid());
    insert into private.play80_skill_rounds(user_id,game,level,seed)
      values(p_user,p_game,p_level,((get_byte(bytes,0)::bigint<<24) |
        (get_byte(bytes,1)::bigint<<16) | (get_byte(bytes,2)::bigint<<8) | get_byte(bytes,3)::bigint))
      returning * into r;
  elsif p_action in ('read','finish','result') then
    select * into r from private.play80_skill_rounds
      where id=p_round and user_id=p_user and game=p_game and level=p_level for update;
    if not found then raise exception 'Skill round unavailable'; end if;
    if p_action='finish' and r.score is null then
      if p_score is null or p_score<0 or p_ticks is null or p_ticks not between 0 and 36000
        or (p_game='candy' and p_ticks<>0) or (p_game<>'candy' and p_ticks=0)
        or clock_timestamp()>r.created_at+interval '24 hours'
        or clock_timestamp()<r.created_at+(p_ticks::double precision/60)*interval '1 second'
      then raise exception 'Invalid skill result'; end if;
      update private.play80_skill_rounds set score=p_score,finished_at=clock_timestamp()
        where id=r.id returning * into r;
    end if;
  else raise exception 'Invalid skill action'; end if;
  if p_action in ('finish','result') then
    select max(score) into best from private.play80_skill_rounds where user_id=p_user and game=p_game and level=p_level;
    return jsonb_build_object('id',r.id,'score',r.score,'best',best);
  end if;
  return jsonb_build_object('id',r.id,'game',r.game,'level',r.level,'seed',r.seed,'score',r.score);
end $$;
revoke all on function public.play80_skill_round_store(uuid,text,integer,text,uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.play80_skill_round_store(uuid,text,integer,text,uuid,integer,integer) to service_role;
