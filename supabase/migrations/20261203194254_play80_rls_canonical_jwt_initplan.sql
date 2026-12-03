-- Already applied and verified on live PLAY80 database, 20261203194254.
set local lock_timeout = '2s';
set local statement_timeout = '20s';
alter policy "only active games visible unless app owner" on public."game_catalog" using ((is_enabled OR (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner')));
alter policy "campaign_owner" on public."play80_campaigns" using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner')) with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner'));
alter policy "settings_owner" on public."play80_popup_settings" using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner')) with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner'));
alter policy "thread participants can send messages on open thread" on public."support_messages" with check (((sender_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM support_threads t
  WHERE ((t.id = support_messages.thread_id) AND (t.status = 'open'::text) AND ((t.user_id = ( SELECT auth.uid() AS uid)) OR (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner')))))));
alter policy "entries visible to participant, tournament participants, or app" on public."tournament_entries" using (((user_id = ( SELECT auth.uid() AS uid)) OR (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner') OR (EXISTS ( SELECT 1
   FROM tournaments t
  WHERE ((t.id = tournament_entries.tournament_id) AND (t.status <> 'draft'::text))))));
alter policy "non-draft tournaments are visible or app owner" on public."tournaments" using (((status <> 'draft'::text) OR (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'owner')));
