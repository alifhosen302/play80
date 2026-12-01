create schema auth;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('test.jwt', true), '')::jsonb, '{}'::jsonb)
$$;
grant usage on schema auth to authenticated;
\i /work/supabase/migrations/20261201203000_dashboard_campaigns.sql

\i /work/supabase/migrations/20261201222500_owner_campaign_delete.sql

set role authenticated;
select set_config('test.jwt', '{"app_metadata":{"role":"owner"}}', false);
insert into public.play80_campaigns(name,image_key,artwork,active,ends_at) values
  ('Active','active','data:image/webp;base64,AAAA',true,null),
  ('Paused','paused','data:image/webp;base64,AAAA',false,null),
  ('Expired','expired','data:image/webp;base64,AAAA',true,now()-interval '1 day');
update public.play80_popup_settings set enabled=true,max_count=2;
select set_config('test.jwt', '{"app_metadata":{"role":"player"}}', false);
do $$
declare changed integer;
begin
  assert (select array_agg(name) from public.play80_campaigns)=array['Active'];
  update public.play80_campaigns set name='Changed';
  get diagnostics changed = row_count;
  assert changed=0;
  update public.play80_popup_settings set enabled=false;
  get diagnostics changed = row_count;
  assert changed=0;
  delete from public.play80_campaigns where name='Active';
  get diagnostics changed = row_count;
  assert changed=0;
end $$;
select set_config('test.jwt', '{"app_metadata":{"role":"owner"}}', false);
update public.play80_popup_settings set enabled=false;
select set_config('test.jwt', '{"app_metadata":{"role":"player"}}', false);
do $$ begin assert not exists(select 1 from public.play80_campaigns); end $$;

select set_config('test.jwt', '{"app_metadata":{"role":"owner"}}', false);
delete from public.play80_campaigns where name='Paused';
do $$ begin assert not exists(select 1 from public.play80_campaigns where name='Paused'); assert exists(select 1 from public.play80_campaigns where name='Active'); end $$;
