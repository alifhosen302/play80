> Historical audit only. Current implementation and deployment status must be reverified against main.

# PLAY80 master release audit — 29 November 2026 (Asia/Dhaka)

Scope: existing Android project only; free, nonredeemable demo and skill games. No payment, cash redemption, website, advertising, paid service, live schema or user-record change.

## Evidence and recovery
- Main baseline: 0f53519ae210175701377f2ea8dd8cfbc7f6ecde. GitHub read/write access verified. Repository metadata reported public visibility; do not commit secrets.
- PLAY80 Supabase project migration history and security advisor read successfully, latest returned migration 20261128182853 (private_turnover_items_rls). No verified current database backup or restore drill in this session; no live writes.
- Reviewed AGENTS.md, development/roadmap/release/tournament/game/pre-release/auth documents, shared verification script, signed-release workflow and targeted 2048/block/chess files. Not a complete source tree or database audit.
- Release log records V5.2 build 54, Android 14 install/upgrade and SHA-256 6e548a426ae8c70d261087dcc1684b9324483cae64314bb8bd24bf6fed01e5a1. Historical record only, not independently downloaded/verified here. Current permanent key usability not tested.
- Release log says Auth Site URL was saved; actual new email confirmation and password recovery remain unverified.
- Environment could not resolve github.com for git clone; Docker and adb absent. Full source, database, browser, Android and signing gates not run. No new APK.

## Implemented and tested in this review branch
2048 practice validation: reject impossible tile 1, non-exact powers of two, and sparse arrays (old implementation accepted tile 1 and could propagate undefined from a sparse row). Valid 2^1 through 2^48 retained. No UI/wallet/server integration change.
Node 22.16.0: syntax check and existing plus new tests/test_2048.js passed. Source/test baseline Git blob hashes matched local copies; updated blob hashes matched the locally tested versions (1c138318d06959270facf23ba1ad51bc1b8f8195 and d61a51dde2716d478e846df3d9743e2a91f73ec2). Full regression outstanding; main remains unchanged by this review.

## Rule conflicts — no live changes
- Older tournament upgrade specifies a demo-coin fee (including one-time Memory join and proposed per-round model); current master specifies free-entry skill competition. Existing events/history must not be retroactively rewritten. Confirm handling of existing event versus future free-entry event.
- Existing Memory rules may start at 15 participants; strict three-hour registration and late entry policy require reconciliation before scheduler changes.
- Four newer games are documented as local previews; no live tournament until authoritative validation.
- Auth setup instructions are historical; verify actual configuration and real test-email flow, not merely documentation.

## Supabase advisor
Returned 19 RLS-enabled-no-policy INFO findings, 2 anonymous SECURITY DEFINER WARN (public tournament summary and leaderboard), 55 authenticated SECURITY DEFINER WARN and 1 leaked-password protection WARN. These are findings, not proven exploits. Public spectator endpoints are intentional candidates for bounded read-only authorization review; do not revoke indiscriminately. Inspect each function and its grants with synthetic fixtures; retain deny-by-default private tables. No remediation applied to live database in this review.

## Phase tracking
1. Partial audit/recovery reference; full inventory and verified DB restore pending.
2. One isolated 2048 bug fix tested; full regression pending.
3. All game engines/rules: not fully verified.
4. Graphics/logos/animations: not fully verified.
5. Tournament/catalog: conflicts and authoritative score gates pending.
6. Database/account/security: advisor read; detailed authorization and auth tests pending.
7. Performance/recovery: untested.
8. Full regression: unrun.
9. Signed final APK: blocked pending all gates and owner approval to replace release.

Do not mark release-ready or publish from this report. Existing main/release/live records unchanged.