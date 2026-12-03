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
