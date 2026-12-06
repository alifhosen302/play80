# PLAY80

PLAY80 is one virtual-coin gaming platform with Android and Web/PWA interfaces, one GitHub main codebase and one Supabase backend.

## Current release and next session

- [Live website](https://play80.pages.dev/) (Cloudflare Pages, auto-deployed from `main`) and [official Android APK](https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk). The verified Android build is 1285.
- The 1285 signed Remote Update is live and verified. The old 1238 Storage file was removed with explicit owner approval.
- Read [AGENTS.md](AGENTS.md), [release evidence](docs/PLAY80_RELEASE_STATUS.md) and [open issues](docs/PLAY80_OPEN_ISSUES.md) at the start of every session. The GitHub Pages copy provides the checked APK metadata and declares the Cloudflare URL as canonical. Google indexing status is tracked in release evidence.
- For server changes verify and deploy to the existing Supabase project. For compatible shared game files, publish the signed Android Remote Update and web build from the same main source. For native/shell changes use the permanent-signed APK workflow. For web-only changes run the Web/PWA workflow. Record evidence for each affected surface.

## Developer guide

See [Development and release guide](docs/DEVELOPMENT.md) for the source map, integration status and single-APK release policy.

## Historical import baseline (not the current release)

- Original imported source: **PLAY80 V4.1 QA** (existing verified archive `PLAY80_V4_1_QA_Source.zip`).
- Supabase project: `suhpmjqrcqkzaslptpca` (Play80 only).
- Existing Hossain Group project is unrelated and must remain untouched.
- All virtual coins are **non-redeemable demo currency**. No real-money payment, withdrawal, or cash conversion.
- The editable V4.1 QA source is now committed in this repository. GitHub Actions import-and-build run #45450637564 passed source-integrity verification, 2048 unit tests, JavaScript/Python syntax checks, and the signed QA APK artifact upload. This is not a full production security audit or Android device validation.

## Single-app release policy

1. All active development and release work uses `main` only, with isolated local/CI tests. Do not create additional branches or app variants. Follow [AGENTS.md](AGENTS.md) and current [release status](docs/PLAY80_RELEASE_STATUS.md).
2. Keep a stable Android `applicationId` and a stable owner-controlled signing key for in-place updates. The current verified APK uses `com.play80.arcade.master.tournamentv41qa`. Preserve this ID for in-place updates.
3. Never commit keystores, passwords, service-role keys, private JWTs, SMTP credentials or other secrets.
4. Publish only after source, database, mobile browser, signing, Android clean-install and in-place upgrade checks pass. The same-app release update is owner-authorized; retain one `PLAY80.apk`.
5. Use GitHub Actions artifacts for testing and GitHub Releases for approved distribution. Avoid creating multiple independent apps.

## Historical V4.1 source layout

```text
assets/
  index.html
  play80_online.js
  play80_tournament.js
  play80_practice_2048.js
  (images, webp, audio and logos)
reference_assets/ludo_v3_8/
tests/test_2048.js
tests/test_browser.py
build_qa.py
release_check.py
QA_REPORT_V4_1.md
```

## Tests after import

```bash
node --check assets/play80_practice_2048.js
node --check assets/play80_online.js
node --check assets/play80_tournament.js
node tests/test_2048.js
python -m compileall -q build_qa.py
```

The import-era instructions above are historical. For current verification use `scripts/verify.sh` and the active release workflow; consult [AGENTS.md](AGENTS.md) and the latest actual test results. A remote game module is not a separate public website and must not bypass the non-redeemable virtual-coin boundary.

Historical V4.1 instructions and the superseded Work handoff are preserved in [Git history before cleanup](https://github.com/alifhosen302/play80/tree/b070db025da2864e0718c8142bc1c4485b57e4a7). They are not active development instructions.

## Historical live notices and remote delivery — 4 December 2026

- Live notice migration `20261204080214_play80_live_notice.sql` applied to the existing PLAY80 project. Authenticated users read the singleton; only Owner writes, checked by RLS and an invoker RPC. Expiry is server-timed. The notice is informational, not a server-side maintenance lock. No live announcement has been published during implementation.
- The Android shell must be installed once before clients can use new shell functionality. Signed compatible allowlisted modules only; no arbitrary remote code, no live replacement during a round. The existing pilot still stages for next launch. Refresh-time activation and remaining games require separate integration and testing. Never equate a Git push with a live deployment. Preserve wallet data and nonredeemable points; no real-money functionality.
- Release only after regression tests, security review and Android signed install/upgrade/remote activation evidence. Main is the only branch; keep historical audit records and do not delete files. See [release status](docs/PLAY80_RELEASE_STATUS.md) and `docs/DEVELOPMENT.md`.

## Catalog reconciliation and standalone skill-score deployment — 4 December 2026

- The original 24 client game inventory and 21 catalog rows were not identical sets: the database also contains Sudoku, which is absent from the 24-screen inventory; Candy Match corresponds conceptually to the existing Match-3 entry but the separate skill API uses `candy`. Do not assume a complete mapping or alter historical records. Missing known client IDs: `chess`, `temple`, `subway`, `coinrun`.
- Live migration `20261204083748_play80_register_missing_skill_games` inserted these four rows disabled. Verified live total: 25 catalog rows, 16 enabled, 9 disabled. No existing catalog status was changed. Sudoku, Block Puzzle, Bubble Shooter, 2048 and Match-3 remain disabled pending actual game/score and tournament tests. Registration is not activation.
- Existing source migration `20261202002000_verified_skill_scores.sql` was applied verbatim to production as migration version `20261204083751` (same migration name `verified_skill_scores`); do not execute twice. Edge Function `play80-skill-score` v1 deployed from main with JWT verification. Temple Trail, Metro Dash, Coin Quest and Candy Match have a standalone server replay score path, no wallet settlement or tournament payout. Authenticated role cannot execute service-only store RPC. A rollback-only database start/finish fixture passed; zero persisted fixture rounds. Real authenticated device round/Edge replay and reconnect still require verification. No full database backup independently verified; no existing wallet or history modified by these additive changes.
- APK CI run [47296987809](https://github.com/alifhosen302/play80/actions/runs/47296987809) passed; private artifact 15822273383 (APK SHA-256 `07d6c23316bcfa05fb58cc6bdfb621d91d9548c0309981c1995d80c4cc4065f3`), remote bundle artifact 15823031016. No public release replacement; matching remote bundle not activated. All 56 proposed games and remaining remote modularization are not completed by this work.

## Historical online-first delivery records — 4 December 2026

- Defer all 56 proposed new games. Prioritize the existing application, with one main branch and one Supabase project. Preserve accounts, history, balances and the nonredeemable virtual-points boundary. No real-money wagers or cash redemption.
- Use signed immutable releases and a compatible shell. Download and verify updates while the foreground app is in use; never replace executing modules, reload a live round, or change the terms of an existing tournament or session. Apply a verified snapshot on the next cold launch, or an explicit confirmed safe menu refresh. Native changes still require an APK. No promise of arbitrary live interface replacement.
- Code commit 2887e688053c9aed00a415cdb87d836f59b97bac expands the signed allowlist from 9 to 12 modules (cup rendering, tournament selection UI and presentation-only module added), adds foreground polling with the existing 15-minute fetch throttle, a staged-update indicator, and avoids reloading when no new verified update exists. Login, wallet, Owner permissions, inline game logic and core HTML remain bundled. Tournament/game terms must not be altered mid-session; future configuration changes require versioned server contracts and independent fairness/compatibility tests.
- Future work: migrate remaining inline game/UI code and static assets, versioned compatible UI/asset manifests, publish and rollback workflow, per-shell compatible delivery, server maintenance gating, version-pinned tournament state, authenticated end-to-end device tests. A signed bundle for the new allowlist/shell must be published before remote activation; current Storage pilot is not compatible. No production database or balance change in this step. Do not declare all online or publish an unverified APK.
