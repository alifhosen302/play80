#!/usr/bin/env bash
# Shared regression checks. CI and the release pipeline use exactly these commands.
set -euo pipefail
cd "$(dirname "$0")/.."
source_checks() {
  local file
  for file in build_qa.py release_check.py assets/index.html assets/play80_online.js assets/play80_tournament.js assets/play80_practice_2048.js; do
    test -s "$file"
  done
  for file in assets/play80_*.js; do node --check "$file"; done
  node tests/test_campaign_selection.js
  node tests/test_runner_rules.js
  node tests/test_candy_match.js
  node tests/test_show_rules.js
  node tests/test_remote_game_styles.js
  node tests/test_game_renderers.js
  node tests/test_ui_layout.js
  node tests/test_wallet_refresh.js
  node tests/test_support_ui.js
  python tests/test_remote_assets.py
  python tests/test_versioned_remote_delivery.py
  node tests/test_skill_score.mjs
  python -m compileall -q build_qa.py release_check.py scripts/pack_remote_modules.py scripts/remote_assets.py scripts/prepare_task02_qa.py
  (
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    javac -d "$tmp" android/RemoteGameBundle.java tests/RemoteGameBundleTest.java scripts/SignRemoteModules.java android/ApkUpdatePolicy.java tests/ApkUpdatePolicyTest.java
    java -cp "$tmp" com.play80.arcade.master.tournamentv41qa.RemoteGameBundleTest
    java -cp "$tmp" com.play80.arcade.master.tournamentv41qa.ApkUpdatePolicyTest
    python scripts/pack_remote_modules.py --output "$tmp/modules.zip" --sequence 1 --min-shell 100 --max-shell 200
  )
  node --experimental-strip-types tests/test_dsr_creation.mjs
  for file in tests/test_2048.js tests/test_chess.js tests/test_v44_ui.js tests/test_rules_gate.js tests/test_v46_ui.js tests/test_block_rules.js; do node "$file"; done
  python - <<'PY'
from pathlib import Path
banned = {'.keystore', '.jks', '.p12', '.pfx', '.pem', '.key'}
files = [str(f) for f in Path('.').rglob('*') if f.is_file() and '.git' not in f.parts and f.suffix.lower() in banned]
if files:
    raise SystemExit('Signing or secret files must not be committed: ' + str(files))
PY
}
database_checks() (
  local db="play80-test-$$"
  trap 'docker rm -f "$db" >/dev/null 2>&1 || true' EXIT
  docker run --detach --name "$db" -e POSTGRES_HOST_AUTH_METHOD=trust -v "$PWD:/work:ro" postgres:16
  for attempt in {1..30}; do
    if docker exec "$db" pg_isready -h 127.0.0.1 -U postgres; then break; fi
    sleep 1
  done
  docker cp supabase/migrations/20261126193000_rewards_referrals_owner_support.sql "$db:/tmp/play80-reward-migration.sql"
  docker cp supabase/migrations/20261126222000_stage_coin_turnover.sql "$db:/tmp/play80-turnover.sql"
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 -f /work/tests/play80_rewards_support.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_turnover_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_turnover_test -v ON_ERROR_STOP=1 -f /work/tests/play80_turnover.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_daily_claim_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_daily_claim_test -v ON_ERROR_STOP=1 -f /work/tests/play80_daily_claim.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_support_chat_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_support_chat_test -v ON_ERROR_STOP=1 -f /work/tests/play80_support_messenger.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_broadcast_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_broadcast_test -v ON_ERROR_STOP=1 -f /work/tests/play80_owner_broadcast.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_tournament_policy_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_tournament_policy_test -v ON_ERROR_STOP=1 -f /work/tests/play80_tournament_policy.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_instant_demo_credit_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_instant_demo_credit_test -v ON_ERROR_STOP=1 -f /work/tests/play80_instant_demo_credit.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_campaign_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_campaign_test -v ON_ERROR_STOP=1 -f /work/tests/play80_campaign_policies.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_arcade_round_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_arcade_round_test -v ON_ERROR_STOP=1 -f /work/tests/play80_arcade_rounds.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_skill_score_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_skill_score_test -v ON_ERROR_STOP=1 -f /work/tests/play80_skill_scores.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_flight_distribution_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_flight_distribution_test -v ON_ERROR_STOP=1 -f /work/tests/play80_flight_distribution.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_wallet_audit_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_wallet_audit_test -v ON_ERROR_STOP=1 -f /work/tests/play80_wallet_audit.sql
  docker exec "$db" createdb -h 127.0.0.1 -U postgres play80_plinko_cycle_test
  docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d play80_plinko_cycle_test -v ON_ERROR_STOP=1 -f /work/tests/play80_plinko_disclosed_cycle_v2.sql
)
browser_checks() {
  python tests/test_campaign_dialog.py
  python tests/test_dynamic_game_upload.py
  local file
  for file in tests/test_v47_mobile_browser.py tests/test_v50_roles_browser.py tests/test_v51_signup_feedback.py tests/test_account_recovery.py; do python "$file"; done
  python tests/test_support_legacy_patch.py
  python tests/test_plinko_rules_gate.py
  python tests/test_player_transfer_browser.py
  python tests/test_transfer_legacy_presentation.py
  python tests/test_welcome_share.py
  python tests/test_deposit_attachment.py
  if [[ -f tests/test_cup_table.py ]]; then python tests/test_cup_table.py; fi
}
case "${1:-all}" in
  source) source_checks ;;
  database) database_checks ;;
  browser) browser_checks ;;
  all) source_checks; database_checks; browser_checks ;;
  *) echo 'Usage: bash scripts/verify.sh [source|database|browser|all]' >&2; exit 2 ;;
esac
