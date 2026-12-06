# PLAY80 — development and release guide

PLAY80 is one shared Android and Web/PWA platform using non-redeemable demo coins. There is no real-money payment, withdrawal or cash conversion. Supabase project: `suhpmjqrcqkzaslptpca`. Hossain Group is unrelated.

## One source of truth

`alifhosen302/play80`, branch `main`, contains the integrated source. Temporary branches and historical pull requests are review history, not alternate apps. Make further changes against main, retain migration and commit history, and never build a separate product from a copy of the repository.

| Area | Source |
| --- | --- |
| Screen structure and styles | assets/index.html |
| Accounts, menus, wallet, reward and turnover UI | assets/play80_online.js |
| Games | assets/play80_*.js (individual modules) |
| Android and packaging | android/MainActivity.java, build_qa.py |
| Server | supabase/migrations/, supabase/functions/ |
| Shared verification | scripts/verify.sh |
| Regression cases | tests/ |
| Deployment history | docs/PLAY80_RELEASE_STATUS.md |

## Cross-platform release and search

Use the [README](../README.md) to identify affected delivery paths. Deploy compatible server contracts to the existing Supabase project before clients that require them. For allowlisted game resources publish a signed Android bundle and the web build from the same main source. Record each public deployment separately.

The web builder generates branding, canonical URLs, structured data, robots and sitemap using its HTTPS base URL. A build without a public canonical is noindex. Once a new hostname is working, validate mobile and desktop pages, real login, PWA cache, the signed APK link and Lighthouse SEO before making it canonical. Verify the URL-prefix property in Google Search Console, submit the sitemap and request indexing. Lighthouse SEO measures page checks, not Google ranking.

## Demo wallet rules

- Each approved normal deposit or completed owner send creates an independent 1x turnover source.
- A first 1,000-coin deposit with its linked 5,000-coin bonus is one 6,000-coin source requiring 18,000 turnover.
- Daily awards accumulate every 24 hours and each 50-coin period can be claimed once. The countdown does not depend on claims.
- Verified server wins are allocated newest source first. A completed source disappears from the active list and releases its original demo coin amount.
- While an incomplete source remains, available simulated withdrawal is capped by unused completed-source principal and unheld wallet balance. If no source remains, the whole unheld balance is available. Existing 200-coin minimum withdrawal is unchanged.
- A pending withdrawal reserves its amount; approval consumes released allowances once. Zero settled wallet balance (and no held coins) closes all existing sources without deleting history or changing recorded progress. New deposits start new sources.
- Source-specific withdrawal limits are implemented but the guard remains staged until all games that affect the server wallet have authoritative settlement. Local practice games and room matching do not pretend to be server-verified wins.
- Historical reconstruction is restricted to the previously verified exact 6,500-coin account with zero progress; the original legacy record remains closed for audit. If preconditions do not match, no automatic reconstruction is made.

## Release

Run `bash scripts/verify.sh source`, `bash scripts/verify.sh database`, and `bash scripts/verify.sh browser` (Node 22, Python, Docker, Playwright/Chromium required). CI and the release workflow use the same script.

The existing signed APK remains the distribution baseline until the new migration, Android install and in-place upgrade checks all pass. Publish only from main with the existing application ID and signing certificate, increment internal versionCode, and replace the same protected GitHub release with one file named `PLAY80.apk`. No APK for every source commit. Never change signing keys to bypass failed checks.

## Historical integration and verification (not live release status)

The menu-only logout, individual daily claims, newest-first turnover, owner-send credit, grouped first bonus, partial simulated withdrawal, zero balance closure, and royal cup table are now consolidated in main. The older wallet-navigation and initial turnover PRs contain historical implementation versions; do not merge them blindly.

The earlier integrated candidate passed JavaScript syntax checks (9 files), five existing JavaScript test scripts in an isolated evaluator, and the full PostgreSQL fixture with synthetic schemas inside a rolled-back transaction (including historical reconciliation). GitHub Actions jobs failed before runner assignment and returned no step logs; browser/device installation and signed release checks are not yet verified. No live user wallet has been changed and the new migration has not been deployed. Do not distribute the updated APK until backend/client compatibility and the full release gate are verified.

## Current operating policy (4 December 2026)

Read [AGENTS.md](../AGENTS.md) first. Use main only; existing app ID and signing identity are immutable. The older import/integration notes above are historical. Refer to [release status](PLAY80_RELEASE_STATUS.md) and actual CI runs for current evidence.

Remote delivery scope: versioned, integrity-verified game assets on Storage; a trusted manifest and a compatible Android loader; authoritative server rules and validated nonredeemable demo-wallet state through existing RPCs/Edge Functions. Do not run a network request for each animation frame. Keep animation and input rendering local, lazy-load assets, cache immutable versions, and fail closed for offline wallet changes. Measure request counts, p95 latency and frame times on representative devices before and after each performance change. Preserve existing layouts and rules; never activate untested modules. A separate public website and new paid services remain out of scope.

## Remote module delivery implementation — current state (5 December 2026)

- Android shell Build 1238 is the compatibility baseline. The production Edge Function `play80-game-bundle` is ACTIVE v5 and selects only `releases/production-{shell}.p8b` using the required `X-PLAY80-Shell-Version` request header. It has no `current.p8b` fallback.
- `android/remote_modules.txt` currently contains 61 allowlisted Resources (JavaScript, CSS, images, audio and SVG). These are not 61 complete games; remaining inline game logic still needs independent modularization and tests.
- `scripts/pack_remote_modules.py` builds the exact-shell payload. `scripts/SignRemoteModules.java` signs it in CI using the permanent PLAY80 certificate. The staging workflow does not build an APK.
- Latest staging: [GitHub Actions run 47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562); Artifact `PLAY80-remote-modules`, ID `15914683271`; package SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`.
- The current Storage object is the older valid bundle (sequence `474732777770`, SHA-256 `cc51c0172dbeeccc4e2caa4f719c8349dd773d4ca34efb9bf39b745908dbd1a7`). The latest Artifact is sequence `474793085620`, SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`. Publish the newer Artifact and verify exact bytes through the Production endpoint before calling it active.
- `.github/workflows/publish-remote-modules.yml` publishes after future successful staging runs and supports manual publication by source run ID. It requires GitHub Actions secret `PLAY80_SUPABASE_STORAGE_ADMIN_KEY` (`sb_secret_*` secret key (preferred) or legacy `service_role` JWT; never commit or send it in chat) and the existing `PLAY80_SIGNING_PASSWORD`.
- `scripts/publish_remote_bundle.py` verifies the permanent certificate, signed envelope, exact Build 1238 compatibility, monotonic sequence and all 61 allowlisted entries; it uploads to the private versioned path and verifies exact bytes through the Production endpoint.
- Latest Staging run `47479308562` succeeded, but Publisher run `47479439141` failed because `PLAY80_SUPABASE_STORAGE_ADMIN_KEY` is absent. Add the GitHub secret, then re-run the failed Publisher job (or dispatch with source run ID `47479308562`). Future successful staging runs publish automatically.
- APK, authentication, wallet, Owner and native shell code remain bundled and are not replaced by remote modules. Remote compatible Resource updates do not require an APK rebuild; native shell/API compatibility changes may.
- See the first section of [PLAY80_RELEASE_STATUS.md](PLAY80_RELEASE_STATUS.md), [PLAY80_OPEN_ISSUES.md](PLAY80_OPEN_ISSUES.md), [PLAY80_ASSET_INVENTORY.md](PLAY80_ASSET_INVENTORY.md) and [PLAY80_PHONE_TEST_CHECKLIST.md](PLAY80_PHONE_TEST_CHECKLIST.md) for the only current status and owner test steps.

## Live notice integration

Migration: `supabase/migrations/20261204080214_play80_live_notice.sql`. Client: `assets/play80_online.js`. Owner dashboard publishes a plain-text announcement and expiry; authenticated clients refresh on database change, visibility, reconnect and bounded polling. This is not a game-stop switch. Verify owner/non-owner authorization and Android/browser UI before release. Existing signed remote modules remain limited to the allowlist; full game and refresh activation remain separate work.

### Demo request metadata and support screenshot work (4 December 2026)

- Live additive migration `20261204081809_play80_demo_metadata_and_support_screenshots` creates isolated private tables and scoped RPCs, leaving existing wallet requests and ledger unchanged. New simulated requests record the chosen demo provider and method independently of the original reference. Historical requests have no known provider; do not infer it. Optional screenshots are bounded JPEGs, available only to the requester or verified staff; no real payment evidence, PIN or OTP is requested. Support player screenshot messages are atomic with the attachment; staff can open images. Full database backup not independently verified. Security, file picker, browser and signed Android regression tests remain required before distribution. All-game remote refresh and server maintenance gating are not completed by this change.

### Historical manual Android refresh (superseded)

Main adds a menu-only, user-confirmed Game Update action. It invokes a fixed internal URI on the trusted local shell, serializes download with the existing background fetch, preserves signature/allowlist/compatibility/replay verification and reloads the local page from the newly verified cache. Offline and rejected packages use the cached/packaged fallback. This applies only to the existing nine allowlisted modules; the other game code still needs modularization. No arbitrary remote URL or native bridge is added. Device activation and refresh interaction must be tested before distribution. Server maintenance enforcement remains incomplete.

## Historical online-first delivery records — 4 December 2026

- Defer all 56 proposed new games. Prioritize the existing application, with one main branch and one Supabase project. Preserve accounts, history, balances and the nonredeemable virtual-points boundary. No real-money wagers or cash redemption.
- Use signed immutable releases and a compatible shell. Download and verify updates while the foreground app is in use; never replace executing modules, reload a live round, or change the terms of an existing tournament or session. Apply a verified snapshot on the next cold launch, or an explicit confirmed safe menu refresh. Native changes still require an APK. No promise of arbitrary live interface replacement.
- Code commit 2887e688053c9aed00a415cdb87d836f59b97bac expands the signed allowlist from 9 to 12 modules (cup rendering, tournament selection UI and presentation-only module added), adds foreground polling with the existing 15-minute fetch throttle, a staged-update indicator, and avoids reloading when no new verified update exists. Login, wallet, Owner permissions, inline game logic and core HTML remain bundled. Tournament/game terms must not be altered mid-session; future configuration changes require versioned server contracts and independent fairness/compatibility tests.
- Future work: migrate remaining inline game/UI code and static assets, versioned compatible UI/asset manifests, publish and rollback workflow, per-shell compatible delivery, server maintenance gating, version-pinned tournament state, authenticated end-to-end device tests. A signed bundle for the new allowlist/shell must be published before remote activation; current Storage pilot is not compatible. No production database or balance change in this step. Do not declare all online or publish an unverified APK.

## Remaining-work checklist and remote staging — 4 December 2026

The owner requests a short outstanding-only checklist after each work session. Mark an item complete only after its acceptance evidence is recorded; an owner request to tick a task triggers evidence review, not a fabricated completion. Defer the 56 new games.

Verified candidate shell 1206, CI run 47300258772, APK SHA-256 `0ad2656769be0aebfedf60045c4fbe38b0b66e29d05252d866d20458fc9116ef`; bundle SHA-256 `d5d2ba317eefa00f9a10a76f40c111a6cf91de68cc898e9e6c2a6d8c9268324a`, 40,645 bytes, exact shell 1206. Signature and all twelve JS bytes independently matched to the permanent APK certificate and APK contents. Private candidate only; legacy live Storage object remains unchanged. Automatic remote-only staging triggers on changes to allowlisted modules, verifies compatibility against the recorded tested shell, runs tests and validates permanent signing identity. It stages a private artifact, not a live publication. No storage upload action or verified scoped CI upload credential is available in this session. Do not overwrite the old live object until recovery and compatibility are confirmed.

Outstanding:
- [ ] Versioned Storage delivery and secure automatic publication/rollback of signed bundles (including shell compatibility and device fetch/activation).
- [ ] Remaining game/UI modularization, dynamic game registration and versioned assets.
- [ ] Non-interrupting session and tournament version pinning, server maintenance enforcement; validate in-flight rounds and reconnect.
- [ ] Full database backup/recovery and existing data/security/real-device regression verification.
- [ ] Publish a single verified compatible APK and validate player update path.
