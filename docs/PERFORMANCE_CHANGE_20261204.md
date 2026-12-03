# PLAY80 focused performance change — 4 December 2026

Live baseline: 27 advisor-reported uncovered foreign keys, database 39 MB, two currently unwrapped per-row auth.uid policies. Six other reported RLS policies already contain scalar SELECT. Full project backup not verified; this change is additive/reversible schema-only, with no user data changes. Prior live policy expressions and inverse SQL are recorded below. Apply within transaction with bounded locks; if lock acquisition fails, abort. Do not run rollback without explicit deletion authorization. No duplicate or unused indexes removed.

## Forward SQL

```sql
set local lock_timeout = '2s';
set local statement_timeout = '30s';
create index if not exists p8_fk_play80_arcade_start_keys_round_id on private.play80_arcade_start_keys (round_id);
create index if not exists p8_fk_play80_referral_awards_referrer on private.play80_referral_awards (referrer);
create index if not exists p8_fk_staff_coin_transfer_keys_actor_id on private.staff_coin_transfer_keys (actor_id);
create index if not exists p8_fk_staff_coin_transfer_keys_target_user_id on private.staff_coin_transfer_keys (target_user_id);
create index if not exists p8_fk_table_taps_game_epoch on private.table_taps (game,epoch);
create index if not exists p8_fk_timed_table_bets_game_epoch on private.timed_table_bets (game,epoch);
create index if not exists p8_fk_bet_rooms_created_by on public.bet_rooms (created_by);
create index if not exists p8_fk_bonus_transactions_request_id on public.bonus_transactions (request_id);
create index if not exists p8_fk_company_virtual_ledger_bot_id on public.company_virtual_ledger (bot_id);
create index if not exists p8_fk_company_virtual_ledger_tournament_id on public.company_virtual_ledger (tournament_id);
create index if not exists p8_fk_computer_player_scores_bot_id on public.computer_player_scores (bot_id);
create index if not exists p8_fk_computer_player_sessions_bot_id on public.computer_player_sessions (bot_id);
create index if not exists p8_fk_computer_player_sessions_tournament_id on public.computer_player_sessions (tournament_id);
create index if not exists p8_fk_demo_wallet_requests_reviewed_by on public.demo_wallet_requests (reviewed_by);
create index if not exists p8_fk_memory_runs_tournament_id on public.memory_runs (tournament_id);
create index if not exists p8_fk_notifications_user_id on public.notifications (user_id);
create index if not exists p8_fk_owner_audit_log_actor_id on public.owner_audit_log (actor_id);
create index if not exists p8_fk_play80_support_messages_sender_id on public.play80_support_messages (sender_id);
create index if not exists p8_fk_support_messages_sender_id on public.support_messages (sender_id);
create index if not exists p8_fk_tournament_entries_user_id on public.tournament_entries (user_id);
create index if not exists p8_fk_tournament_ledger_tournament_id on public.tournament_ledger (tournament_id);
create index if not exists p8_fk_tournament_ledger_user_id on public.tournament_ledger (user_id);
create index if not exists p8_fk_tournament_rewards_bot_id on public.tournament_rewards (bot_id);
create index if not exists p8_fk_tournament_rewards_user_id on public.tournament_rewards (user_id);
create index if not exists p8_fk_tournament_scores_user_id on public.tournament_scores (user_id);
create index if not exists p8_fk_tournaments_game_code on public.tournaments (game_code);
create index if not exists p8_fk_wallet_transactions_tournament_id on public.wallet_transactions (tournament_id);
alter policy play80_my_bonuses on public.bonus_transactions using (user_id = (select auth.uid()));
alter policy play80_my_turnover on public.turnover_records using (user_id = (select auth.uid()));
```

## Exact inverse (review only; not executed)

```sql
alter policy play80_my_bonuses on public.bonus_transactions using (user_id = auth.uid());
alter policy play80_my_turnover on public.turnover_records using (user_id = auth.uid());
drop index if exists private.p8_fk_play80_arcade_start_keys_round_id;
drop index if exists private.p8_fk_play80_referral_awards_referrer;
drop index if exists private.p8_fk_staff_coin_transfer_keys_actor_id;
drop index if exists private.p8_fk_staff_coin_transfer_keys_target_user_id;
drop index if exists private.p8_fk_table_taps_game_epoch;
drop index if exists private.p8_fk_timed_table_bets_game_epoch;
drop index if exists public.p8_fk_bet_rooms_created_by;
drop index if exists public.p8_fk_bonus_transactions_request_id;
drop index if exists public.p8_fk_company_virtual_ledger_bot_id;
drop index if exists public.p8_fk_company_virtual_ledger_tournament_id;
drop index if exists public.p8_fk_computer_player_scores_bot_id;
drop index if exists public.p8_fk_computer_player_sessions_bot_id;
drop index if exists public.p8_fk_computer_player_sessions_tournament_id;
drop index if exists public.p8_fk_demo_wallet_requests_reviewed_by;
drop index if exists public.p8_fk_memory_runs_tournament_id;
drop index if exists public.p8_fk_notifications_user_id;
drop index if exists public.p8_fk_owner_audit_log_actor_id;
drop index if exists public.p8_fk_play80_support_messages_sender_id;
drop index if exists public.p8_fk_support_messages_sender_id;
drop index if exists public.p8_fk_tournament_entries_user_id;
drop index if exists public.p8_fk_tournament_ledger_tournament_id;
drop index if exists public.p8_fk_tournament_ledger_user_id;
drop index if exists public.p8_fk_tournament_rewards_bot_id;
drop index if exists public.p8_fk_tournament_rewards_user_id;
drop index if exists public.p8_fk_tournament_scores_user_id;
drop index if exists public.p8_fk_tournaments_game_code;
drop index if exists public.p8_fk_wallet_transactions_tournament_id;
```

Verify pg_index validity, original RLS roles and permissions, and advisor status after applying. Index existence alone does not prove query latency improvement. No blanket enablement of games, no changes to game outcomes, and no paid services.

## Owner-approved duplicate index cleanup (4 December 2026)

Only the two named redundant indexes are authorized for removal. Their matching retained unique indexes are valid and ready. Neither removal target owns a constraint, is a replica identity/clustered index, nor has a catalog dependent; no public/private function source refers to either name. The tournament entry unique constraint remains intact. Full backup has not been verified; exact index reconstruction is recorded below. SQL uses RESTRICT, bounded locks and preconditions; no user records are changed.

```sql
set local lock_timeout = '2s';
set local statement_timeout = '30s';
do $check$
declare pair text[]; gone oid; kept oid;
begin
 foreach pair slice 1 in array array[
 array['public.play80_profiles_username_unique_lower','public.profiles_username_case_insensitive'],
 array['public.play80_tournament_user_once','public.tournament_entries_tournament_id_user_id_key']
 ] loop
  gone:=to_regclass(pair[1]); kept:=to_regclass(pair[2]);
  if gone is null or kept is null or not exists (
    select 1 from pg_index a join pg_index b on a.indrelid=b.indrelid
    where a.indexrelid=gone and b.indexrelid=kept
    and a.indisvalid and a.indisready and b.indisvalid and b.indisready
    and a.indisunique and b.indisunique
    and not a.indisprimary and not a.indisreplident and not a.indisclustered
    and regexp_replace(pg_get_indexdef(gone),'^CREATE UNIQUE INDEX [^ ]+ ','')=regexp_replace(pg_get_indexdef(kept),'^CREATE UNIQUE INDEX [^ ]+ ','')
  ) or exists(select 1 from pg_constraint where conindid=gone)
  or exists(select 1 from pg_depend where refclassid='pg_class'::regclass and refobjid=gone)
  then raise exception 'Duplicate index safety check failed: %',pair[1]; end if;
 end loop;
end $check$;
drop index public.play80_profiles_username_unique_lower restrict;
drop index public.play80_tournament_user_once restrict;
```

Reconstruction if needed (not executed):

```sql
CREATE UNIQUE INDEX play80_profiles_username_unique_lower ON public.profiles USING btree (lower(username)) WHERE (username IS NOT NULL);
CREATE UNIQUE INDEX play80_tournament_user_once ON public.tournament_entries USING btree (tournament_id, user_id);
```

## RLS canonical scalar SELECT normalization

Six existing owner-role policies use a scalar SELECT on a derived JWT role. Normalize only the JWT expression to `(select auth.jwt())`, preserving all existing role, table, row and operation predicates. Seven synthetic JSON claim equivalence cases passed before migration. Full backup unverified; exact reverse SQL below. No policy is removed and no user row is modified. Campaign read policies are intentionally distinct and not consolidated without proven benefit.

```sql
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
```

Exact inverse (not executed):

```sql
alter policy "only active games visible unless app owner" on public."game_catalog" using ((is_enabled OR (( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text)));
alter policy "campaign_owner" on public."play80_campaigns" using ((( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text)) with check ((( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text));
alter policy "settings_owner" on public."play80_popup_settings" using ((( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text)) with check ((( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text));
alter policy "thread participants can send messages on open thread" on public."support_messages" with check (((sender_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM support_threads t
  WHERE ((t.id = support_messages.thread_id) AND (t.status = 'open'::text) AND ((t.user_id = ( SELECT auth.uid() AS uid)) OR (( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text)))))));
alter policy "entries visible to participant, tournament participants, or app" on public."tournament_entries" using (((user_id = ( SELECT auth.uid() AS uid)) OR (( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text) OR (EXISTS ( SELECT 1
   FROM tournaments t
  WHERE ((t.id = tournament_entries.tournament_id) AND (t.status <> 'draft'::text))))));
alter policy "non-draft tournaments are visible or app owner" on public."tournaments" using (((status <> 'draft'::text) OR (( SELECT ((auth.jwt() -> 'app_metadata'::text) ->> 'role'::text)) = 'owner'::text)));
```
