set local lock_timeout = '2s';
set local statement_timeout = '20s';
create table public.play80_live_notice (
  singleton boolean primary key default true check (singleton),
  message text not null default '' check (char_length(message)<=500),
  ends_at timestamptz,
  updated_at timestamptz not null default now(),
  check ((message='' and ends_at is null) or (message<>'' and ends_at is not null))
);
insert into public.play80_live_notice(singleton) values(true);
alter table public.play80_live_notice enable row level security;
revoke all on public.play80_live_notice from public, anon, authenticated;
grant select on public.play80_live_notice to authenticated;
grant update(message,ends_at,updated_at) on public.play80_live_notice to authenticated;
create policy live_notice_read on public.play80_live_notice for select to authenticated using (true);
create policy live_notice_owner_update on public.play80_live_notice for update to authenticated
 using (((select auth.jwt())->'app_metadata'->>'role')='owner')
 with check (((select auth.jwt())->'app_metadata'->>'role')='owner');
alter publication supabase_realtime add table public.play80_live_notice;
create function public.play80_read_live_notice() returns table(message text, ends_at timestamptz, server_now timestamptz)
 language sql stable security invoker set search_path='' as $$
 select n.message,n.ends_at,statement_timestamp() from public.play80_live_notice n where singleton
 $$;
revoke all on function public.play80_read_live_notice() from public, anon;
grant execute on function public.play80_read_live_notice() to authenticated;
create function public.play80_set_live_notice(p_message text,p_minutes integer) returns void
 language plpgsql security invoker set search_path='' as $$
 begin
 if coalesce((select auth.jwt())->'app_metadata'->>'role','') <> 'owner' then raise exception 'Owner required' using errcode='42501'; end if;
 if p_minutes is null or p_minutes<0 or p_minutes>10080 or p_message is null or char_length(trim(p_message))>500 or (p_minutes>0 and trim(p_message)='') then raise exception 'Invalid notice'; end if;
 update public.play80_live_notice set message=case when p_minutes=0 then '' else trim(p_message) end,
 ends_at=case when p_minutes=0 then null else statement_timestamp()+make_interval(mins=>p_minutes) end,updated_at=statement_timestamp() where singleton;
 end $$;
revoke all on function public.play80_set_live_notice(text,integer) from public,anon;
grant execute on function public.play80_set_live_notice(text,integer) to authenticated;
