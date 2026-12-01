-- The existing campaign_owner RLS policy restricts deletion to the Owner role.
grant delete on public.play80_campaigns to authenticated;
