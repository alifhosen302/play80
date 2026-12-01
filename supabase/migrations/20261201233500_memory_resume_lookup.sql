-- Read-only lookup for an unfinished Memory round in the current tournament.
-- Starting a round remains the only path that can charge an entry fee.
create function public.play80_memory_resume(p_tournament_id uuid)
returns uuid language sql stable security definer set search_path='' as $$
  select r.id
  from public.memory_runs r
  join public.tournaments t on t.id=r.tournament_id
  join public.tournament_entries e on e.tournament_id=r.tournament_id and e.user_id=r.user_id
  join auth.users u on u.id=r.user_id
  where r.user_id=auth.uid() and t.id=p_tournament_id and r.finished_at is null
    and t.game_code='memory' and t.status='running' and t.starts_at<=now() and t.ends_at>now()
    and u.email_confirmed_at is not null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until<=now())
    and coalesce(u.raw_app_meta_data->>'role','player')='player'
  order by r.started_at desc,r.id desc
  limit 1;
$$;
revoke all on function public.play80_memory_resume(uuid) from public,anon,authenticated;
grant execute on function public.play80_memory_resume(uuid) to authenticated;
