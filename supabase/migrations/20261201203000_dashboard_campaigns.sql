-- Owner-curated dashboard artwork, stored as size-limited WebP.
create table public.play80_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 90),
  image_key text not null check (image_key ~ '^[a-z0-9_]{1,64}$'),
  artwork text not null check (length(artwork) <= 600000 and artwork ~ '^data:image/webp;base64,[A-Za-z0-9+/]+=* not null default false,
  priority integer not null default 0 check (priority between 0 and 100),
  starts_at timestamptz,
  ends_at timestamptz,
  check (starts_at is null or ends_at is null or starts_at < ends_at)
);
create table public.play80_popup_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  max_count integer not null default 1 check (max_count between 1 and 2)
);
insert into public.play80_popup_settings(singleton) values(true);
alter table public.play80_campaigns enable row level security;
alter table public.play80_popup_settings enable row level security;
revoke all on public.play80_campaigns,public.play80_popup_settings from public,anon,authenticated;
grant select,insert,update on public.play80_campaigns to authenticated;
grant select,update on public.play80_popup_settings to authenticated;
create policy campaign_owner on public.play80_campaigns for all to authenticated
 using ((select auth.jwt()->'app_metadata'->>'role')='owner')
 with check ((select auth.jwt()->'app_metadata'->>'role')='owner');
create policy campaign_current on public.play80_campaigns for select to authenticated using
 (active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())
 and exists(select 1 from public.play80_popup_settings where enabled));
create policy settings_read on public.play80_popup_settings for select to authenticated using(true);
create policy settings_owner on public.play80_popup_settings for update to authenticated
 using ((select auth.jwt()->'app_metadata'->>'role')='owner')
 with check ((select auth.jwt()->'app_metadata'->>'role')='owner');
),
  active boolean not null default false,
  priority integer not null default 0 check (priority between 0 and 100),
  starts_at timestamptz,
  ends_at timestamptz,
  check (starts_at is null or ends_at is null or starts_at < ends_at)
);
create table public.play80_popup_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default false,
  max_count integer not null default 1 check (max_count between 1 and 2)
);
insert into public.play80_popup_settings(singleton) values(true);
alter table public.play80_campaigns enable row level security;
alter table public.play80_popup_settings enable row level security;
revoke all on public.play80_campaigns,public.play80_popup_settings from public,anon,authenticated;
grant select,insert,update on public.play80_campaigns to authenticated;
grant select,update on public.play80_popup_settings to authenticated;
create policy campaign_owner on public.play80_campaigns for all to authenticated
 using ((select auth.jwt()->'app_metadata'->>'role')='owner')
 with check ((select auth.jwt()->'app_metadata'->>'role')='owner');
create policy campaign_current on public.play80_campaigns for select to authenticated using
 (active and (starts_at is null or starts_at<=now()) and (ends_at is null or ends_at>now())
 and exists(select 1 from public.play80_popup_settings where enabled));
create policy settings_read on public.play80_popup_settings for select to authenticated using(true);
create policy settings_owner on public.play80_popup_settings for update to authenticated
 using ((select auth.jwt()->'app_metadata'->>'role')='owner')
 with check ((select auth.jwt()->'app_metadata'->>'role')='owner');
