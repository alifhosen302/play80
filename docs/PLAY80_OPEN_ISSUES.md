# PLAY80 — বর্তমান খোলা সমস্যা ও সমাধান তালিকা

**সর্বশেষ পর্যালোচনা: ৪ ডিসেম্বর ২০২৬।** এই নথি বর্তমান কাজের একক Issue Register। কোনো আইটেম সম্পন্ন হলে তার প্রমাণসহ স্ট্যাটাস বদলাতে হবে; পুরোনো resolved issue-কে আবার open হিসেবে গণনা করা যাবে না। কাজ হবে `main`-এ, একই অ্যাপ ও একই Supabase project-এ।

## ডাউনলোড হস্তান্তর — এই চ্যাটে সমাধান, Storage upload সম্পন্ন, Android verification অপেক্ষমাণ

- আগের GitHub Actions Artifact link সরাসরি ফাইল ছিল না; সেটি GitHub Artifact page-এ নিয়ে যেত।
- সঠিক signed envelope: `current.p8b`, 29,286 bytes, SHA-256 `32e90cda1de73975261574a15528f06c8f356936b46035a34899462ad1da0c16`.
- নির্দিষ্ট Supabase target: private bucket `play80-game-bundles`, object path `releases/current.p8b`.
- Bucket-এ নির্দিষ্ট object `releases/current.p8b` (29,286 bytes) আছে; upload সম্পন্ন, HTTP content hash verified; Android activation যাচাই বাকি।
- ChatGPT sandbox download path কথোপকথনভিত্তিক; ভবিষ্যৎ চ্যাটে পুরোনো sandbox path পুনর্ব্যবহার করা যাবে না। Artifact থেকে ফাইল নতুন করে সংগ্রহ ও hash যাচাই করতে হবে।

## Referral সাময়িক বিরতি
- Server referral code ও new attribution বন্ধ; UI source-এ URL, copy/share, signup input সরানো হয়েছে; পুরোনো claim ও daily bonus অক্ষত। Mobile-browser UI regression passed (47283316928); নতুন APK-তে device regression এবং release বাকি।

## P0 — নিরাপত্তা ও গেম-ফল

### P0-1. Remote bundle delivery end-to-end
- Edge Function `play80-game-bundle` active v1; নির্দিষ্ট signed object read-only সরবরাহের জন্য।
- Android signature verifier, compatibility check, replay guard, cache ও packaged fallback main-এ আছে।
- Source/database, mobile browser, 17 verifier tests, Android 14 clean install/in-place upgrade এবং নয়টি allowlisted module request CI-তে পাস।
- HTTP GET, exact hash/size, module names, missing-key rejection, method rejection and ETag 304 passed in run 47283706305. বাকি: Android-এ সত্যিকারের remote fetch, cache, restart, offline fallback, tamper rejection এবং rollback পরীক্ষা।

### P0-2. Server-authoritative game result ও Plinko
- আগের Plinko payout/turnover glitch-এর জন্য legacy RPC blocked; live guard confirmed, zero legacy rounds since guard. নতুন timed-table path পূর্ণাঙ্গভাবে যাচাই হয়নি।
- প্রতিটি game-এ server-validated start/round/result/settlement, idempotency, replay protection, balance delta, turnover allocation ও audit history পরীক্ষা বাকি।
- Client-side score বা result-কে coin credit-এর authority করা যাবে না।

### P0-3. Withdrawal/turnover guard
- Latest read-only consistency check: 0 invalid wallet ranges, 0 duplicate operation-key groups, 0 hold mismatches, 0 invalid turnover ranges. This does not prove all gameplay or concurrent settlement. Guard remains disabled; do not block genuine monetary claims on wagering conditions.
- Source-specific turnover logic আছে, কিন্তু global withdrawal guard এখনও staged/disabled; সব wallet-affecting game server-authoritative না হওয়ায় end-to-end guard validation অসম্পূর্ণ।
- অসম্পূর্ণ turnover থাকলে নতুন virtual withdrawal request তৈরি/অনুমোদন আটকে দেওয়া, completed source allowance ও pending reservation atomically হিসাব করা, rejection-এ held balance ফেরত দেওয়া এবং duplicate review আটকানো পরীক্ষা বাকি।
- PLAY80 project rules অনুযায়ী coins non-redeemable demo currency; বাস্তব টাকা/ক্যাশ আউট নয়।

## P1 — গেম ও অনলাইন আর্কিটেকচার

### P1-4. সব গেম remote-updateable নয়
- [Asset inventory](PLAY80_ASSET_INVENTORY.md) records 48 files and the nine eligible modules. Keep it current; pilot only supports shell 1194. New shell requires matching signed package.
- Allowlist-এ ৯টি JavaScript module: block rules, bubble deluxe, candy match, chess, game music, Ludo reference, practice 2048, runner rules, skill preview।
- এইগুলো ৯টি সম্পূর্ণ game নয়; কিছু shared rule/preview/asset-support module।
- `current.p8b`-এ metadata ও এই ৯টি JavaScript module আছে; images, audio, animation/3D assets নেই। তাই এটি full game asset library নয়।
- বাকি game logic-কে ছোট versioned module-এ ভাগ, manifest/hash/signature, immutable asset version, cache ও next-launch update-এর আওতায় আনতে হবে। Login, Wallet, Owner ও native shell remote code দিয়ে বদলানো যাবে না।

### P1-5. Game catalog ও completion matrix-এর অমিল
- Completion matrix-এ ২৪টি game; live catalog-এ ২১টি row, ১৬টি enabled।
- Disabled catalog codes: `blockpuzzle`, `bubbles`, `game2048`, `match3`, `sudoku`.
- Matrix ও catalog-এর naming/coverage মিলিয়ে canonical mapping তৈরি করা, অনুপস্থিত game entry শনাক্ত করা এবং মালিকের অনুমতি ছাড়া disabled game চালু না করা।
- ৫৬টি অতিরিক্ত প্রস্তাবিত game এখনো backlog; এগুলোকে তৈরি/সম্পন্ন game হিসেবে দেখানো যাবে না।

### P1-6. Game-specific completion
- Temple Trail, Metro Dash, Coin Quest ও Candy Match-এর score local; server score/ranking/settlement বাকি।
- 2048 ও Block Puzzle-এর score verification/ranking বাকি; Bubble Shooter preview পর্যায়ে।
- Memory tournament-এর পূর্ণ flow ও reconnect পরীক্ষা বাকি।
- Color Ludo-এর board/move validation/live arena, Chess live arena/reconnect, Cup Shuffle animation/result, Avatar Dice, Spin, Sky Flight, Crazy Show, Carnival, Apple Tree, Slots, Roulette, Blackjack, Plinko, Mines, Keno ও Scratch Cards-এর authoritative result/coin settlement পৃথকভাবে পরীক্ষা বাকি।
- প্রতিটি game-এর rule, collision/physics, touch, animation, sound, pause/resume, reconnect, result integrity ও regression evidence দরকার।

### P1-7. Realtime
- Wallet publication এবং authenticated client listener source/browser checks পাস করেছে।
- বাস্তব authenticated device-এ balance event delivery, reconnect, duplicate/missed event ও concurrent wallet update এখনো আলাদাভাবে প্রমাণিত নয়।

## P1 — নিরাপত্তা

### P1-8. SECURITY DEFINER ও RLS পর্যালোচনা
- বর্তমান Security Advisor: ২৬টি RLS-enabled/no-policy informational finding; ২টি anon এবং ৬৪টি authenticated SECURITY DEFINER execution warning।
- ২৬টি finding private schema-র table-এ; এগুলো স্বয়ংক্রিয়ভাবে public vulnerability নয়। Schema exposure, grants, caller path ও intended access যাচাই করতে হবে।
- ২টি anon function public tournament summary/leaderboard reader হিসেবে দেখা হয়েছে; intended public access নিশ্চিত করতে হবে।
- ৬৪টি authenticated function একে একে owner/player/staff authorization, `auth.uid()`, PIN/session validation, argument validation ও data scope দিয়ে পরীক্ষা করতে হবে। অন্ধভাবে সব EXECUTE revoke বা SECURITY INVOKER করা যাবে না।
- Leaked Password Protection disabled; Supabase Auth settings-এ উপলভ্যতা ও প্রভাব যাচাই করে চালু করতে হবে।

## P2 — পারফরম্যান্স ও স্থিতিশীলতা

### P2-9. Database Advisor
- ইতিমধ্যে সম্পন্ন: ২টি duplicate index অপসারণ, ২৭টি FK index, ৬টি RLS initplan normalization; বর্তমানে missing FK index 0, duplicate index 0, RLS initplan warning 0।
- বর্তমান Performance Advisor: ৩৪টি unused-index INFO এবং `play80_campaigns`-এ authenticated SELECT-এর ১টি multiple-permissive-policy warning।
- Unused index কেবল Advisor count দেখে drop করা যাবে না; query plans, write overhead, constraints ও production usage যাচাই দরকার।
- `campaign_current` ও `campaign_owner` policy-র semantics না হারিয়ে একত্র করা সম্ভব কি না পরীক্ষা করতে হবে।

### P2-10. Real-device ও load performance
- ঐতিহাসিক sample 0.756–6.309 ms query sample single-query DB execution time; এটি FPS, network p95 বা concurrency benchmark নয়।
- Representative Android device-এ FPS/frame time, memory, network request count, cold/warm load, cache hit, p95 latency, reconnect এবং concurrent-user load test বাকি। 50,000 concurrent user লক্ষ্য এখনো প্রমাণিত নয়।

### P2-11. UI regression retest
- আগে রিপোর্ট করা: game entry-তে dashboard/game screen mismatch, game-এর ভিতরে casino banner, scroll করলে coin header হারানো, support button session list না দেখিয়ে সরাসরি chat খোলা, campaign image upload/popup issue।
- এগুলোকে current confirmed defect বলা হচ্ছে না; সর্বশেষ APK-তে প্রতিটি flow পুনরায় regression test করে pass/fail নথিভুক্ত করতে হবে।

## P0 — প্রকাশ

### P0-12. Single APK release
- New owner-requested candidate pipeline [47284732669](https://github.com/alifhosen302/play80/actions/runs/47284732669) initiated for commit aefe47f75c9e4b104bb301315131b7ba730c3144; no passing result/artifact yet at inspection. New shell must use an exactly compatible signed bundle; previous 1194 bundle remains unchanged.
- Candidate versionCode 1194: permanent signing, Android 14 clean install ও in-place update CI-তে পাস।
- Candidate এখনো GitHub Release-এ প্রকাশিত নয়; বর্তমান Release asset build 60।
- Remote delivery, game/wallet/security gates এবং release regression শেষ হলে একই package ID/signing key দিয়ে একটিমাত্র `PLAY80.apk` প্রকাশ করতে হবে। পুরোনো release বা signing identity বদলানো যাবে না।

## স্থায়ী নীতি
- Animation, rendering ও touch local device-এ; authoritative result, balance, turnover ও transaction server-side।
- Free-tier সীমার মধ্যে কাজ; নতুন paid service নয়।
- আগে backup/recovery point, তারপর পরিবর্তন; destructive action-এ explicit owner approval; প্রতিটি পরিবর্তনের পরে test ও status update।

## Catalog reconciliation and standalone skill-score deployment — 4 December 2026

- The original 24 client game inventory and 21 catalog rows were not identical sets: the database also contains Sudoku, which is absent from the 24-screen inventory; Candy Match corresponds conceptually to the existing Match-3 entry but the separate skill API uses `candy`. Do not assume a complete mapping or alter historical records. Missing known client IDs: `chess`, `temple`, `subway`, `coinrun`.
- Live migration `20261204083748_play80_register_missing_skill_games` inserted these four rows disabled. Verified live total: 25 catalog rows, 16 enabled, 9 disabled. No existing catalog status was changed. Sudoku, Block Puzzle, Bubble Shooter, 2048 and Match-3 remain disabled pending actual game/score and tournament tests. Registration is not activation.
- Existing source migration `20261202002000_verified_skill_scores.sql` was applied verbatim to production as migration version `20261204083751` (same migration name `verified_skill_scores`); do not execute twice. Edge Function `play80-skill-score` v1 deployed from main with JWT verification. Temple Trail, Metro Dash, Coin Quest and Candy Match have a standalone server replay score path, no wallet settlement or tournament payout. Authenticated role cannot execute service-only store RPC. A rollback-only database start/finish fixture passed; zero persisted fixture rounds. Real authenticated device round/Edge replay and reconnect still require verification. No full database backup independently verified; no existing wallet or history modified by these additive changes.
- APK CI run [47296987809](https://github.com/alifhosen302/play80/actions/runs/47296987809) passed; private artifact 15822273383 (APK SHA-256 `07d6c23316bcfa05fb58cc6bdfb621d91d9548c0309981c1995d80c4cc4065f3`), remote bundle artifact 15823031016. No public release replacement; matching remote bundle not activated. All 56 proposed games and remaining remote modularization are not completed by this work.

## Online-first delivery policy — owner instruction, 4 December 2026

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

## Sequential master checklist — 4 December 2026

Task 1 functional scope accepted by owner on 4 December 2026; Task 2 is active. Residual security/release gates remain open. The 56 proposed new games remain deferred. No automatic checkmarks.

- [x] 1. Dynamic Game Upload System — FUNCTIONAL SCOPE ACCEPTED BY OWNER; residual security/release checks tracked separately
- [ ] 2. All games, menus and UI remotely updateable — IN PROGRESS (inventory and architecture)
- [ ] 3. Automatic package publication and rollback
- [ ] 4. In-flight game and tournament version pinning
- [ ] 5. Server maintenance and feature control
- [ ] 6. Full database backup and security review
- [ ] 7. Whole-app tests and final APK distribution
- [ ] 8. Validate every existing game rule, score and result
- [ ] 9. Plinko defect regression
- [ ] 10. Verify and activate nine disabled catalog games
- [ ] 11. Demo wallet and ledger integrity
- [ ] 12. Realtime multiplayer, ranking and reconnect
- [ ] 13. Animation, sound and touch controls
- [ ] 14. Deposit, support, image and UI regression
- [ ] 15. Performance and 50,000 concurrent-user capacity

Task 1 initial implementation: signed presentation module supports reviewed self-contained free-game registry entries, isolated iframe with no wallet/score API, validation and cleanup. Empty production registry; no new game released. CI browser fixture tests the upload registration, launch, isolation and cleanup. Task 1 is not accepted until browser verification and a real compatible Android signed bundle fetch/launch are proven; current Storage delivery remains a blocker. No database or existing gameplay changes.

### Task 1 verification update

Source run 47326598025, mobile-browser run 47326598310 and remote-only stage run 47326598354 all passed. Artifact 15837193923 is the exact-shell 1206 signed envelope (42,584 bytes, SHA-256 `49151cbe1efbe78f84c0af715856fbc857d36ffc56c74cac2644db7879fa7675`). Independently verified its signature against the installed candidate APK's signing certificate; only the presentation module differs from the APK. The production registry is empty; test fixture exercised dynamic launch without publishing a game. No live object was replaced; no direct Storage upload connector or real Android remote activation evidence is available. Task 1 remains open; do not advance to task 2. The existing 1194 object must be preserved before any approved activation of the 1206 package.

## Task 01 staging evidence — 4 December 2026

- Workflow run [47355930869](https://github.com/alifhosen302/play80/actions/runs/47355930869) completed successfully on main commit 7083e825266d48fabdf2be4f1c44f19e84fb9a89.
- The reviewed Tap Three sandbox fixture, exact shell-1206 APK (SHA-256 `0ad2656769be0aebfedf60045c4fbe38b0b66e29d05252d866d20458fc9116ef`), and all 12 APK-allowlisted module bytes passed verification.
- Permanent signing identity was recovered from the existing owner backup using its pinned archive hash; both envelopes were signed and verified. Private artifact 15852681662 contains:
  - Test package: 43,028 bytes, SHA-256 `47f7b374708ce32c31963afab29d3ca9473fba043551e6243293ff75843b0dab`.
  - Rollback package: 40,645 bytes, SHA-256 `b735535b5a08b5a4d7b02e51d7da5971b23825a2c95e02fc6176f3d8d006deba`.
- The test package differs from rollback only in the reviewed presentation module and includes a sandboxed free-play Tap Three fixture; it is not approved for production activation.
- Live private Storage object remains unchanged at `play80-game-bundles/releases/current.p8b` (29,286 bytes, last observed 2026-12-04 06:03 UTC). It is the older shell-1194 pilot, not compatible with shell 1206.
- Remaining for Task 01 acceptance: upload the shell-1206 test/rollback packages to versioned staging Storage paths without replacing production current; verify the deployed Edge Function returns the staged shell-1206 package in a controlled test; run real Android shell-1206 fetch/cache/restart/offline/tamper/rollback tests. No direct Storage object upload action is available through the current connected Supabase tools, and no real Android device is attached to this session.
- Task 01 remains IN PROGRESS. Do not mark complete or start Task 02 until these acceptance checks pass.

## Task 01 deployment preparation — 4 December 2026

- Confirmed Supabase project `suhpmjqrcqkzaslptpca` is ACTIVE_HEALTHY.
- Confirmed private bucket `play80-game-bundles` exists. Only observed object remains `releases/current.p8b` (29,286 bytes, shell 1194); no storage object was changed.
- Recovered the exact previous live pilot package from GitHub artifact 15768355957; SHA-256 `32e90cda1de73975261574a15528f06c8f356936b46035a34899462ad1da0c16`, metadata shell 1194. This provides a verified local backup.
- Test package `test-game.p8b`: 43,028 bytes, SHA-256 `47f7b374708ce32c31963afab29d3ca9473fba043551e6243293ff75843b0dab`, shell 1206 only, sequence 47355930868.
- Rollback package `rollback.p8b`: 40,645 bytes, SHA-256 `b735535b5a08b5a4d7b02e51d7da5971b23825a2c95e02fc6176f3d8d006deba`, shell 1206 only, sequence 47355930869. It restores all 12 original shell-1206 modules and removes the Tap Three test entry.
- Deployment kit prepared with APK shell 1206 and exact SHA-256, both packages, the recovered old pilot backup, and instructions.
- Safe test plan: upload the two signed packages to unique paths `releases/task01-test-1206.p8b` and `releases/task01-rollback-1206.p8b`; keep `releases/current.p8b` untouched. Temporarily configure the existing Edge Function to serve the test path, run the real-device update and Tap Three check, then serve the rollback path and verify removal. Restore the Edge Function to `releases/current.p8b` afterwards.
- Current connected Supabase tools have no Storage object-upload operation, and no physical Android device/ADB connection is available in this session. Owner must upload the two files in Supabase Dashboard and run the device taps; assistant can then perform the temporary Edge Function switches and inspect delivery verification. Task 01 remains IN PROGRESS.

## Task 01 physical Android evidence and production restoration — 4 December 2026

- Owner uploaded both staged envelopes; Storage metadata confirms 43,028 and 40,645 bytes at the designated paths. Original 29,286-byte current object remains unchanged and bucket remains private.
- Edge Function v2 served test package; owner screenshots show build 1206, explicit game-update confirmation, new Tap Three icon, tap counter, completion and reset. Displayed balance 49,010 remained unchanged across supplied screenshots.
- Edge Function v3 served the higher-sequence rollback package; owner screenshot at 21:25 Bangladesh time shows the original eight tournament icons with the test icon absent. Owner followed the no-reinstall test procedure; no independent ADB install-history evidence was collected.
- Production function restored to releases/current.p8b, verified ACTIVE v4 by function metadata and source readback. Deployment initially reported an internal error but subsequent readback confirmed success. No Storage object deleted or overwritten.
- Existing CI signature, compatibility, sandbox and verifier evidence remains valid; physical-device offline fallback, tamper rejection and cold restart have not independently been demonstrated. Fresh HTTP hash/ETag verification after restoration is pending. The original production object is shell 1194 only; shell 1206 uses its verified cached rollback or packaged fallback. General per-shell publication remains pending.
- Dynamic free-game add/launch/remove and rollback functional demonstration passed. Formal Task 01 acceptance remains open pending residual checks; Task 02 not started. This does not establish remote modularization of all games, native shell or arbitrary assets.

## Task 01 functional acceptance and Task 02 authorization — 4 December 2026

Owner explicitly accepted Task 01 functional scope and authorized Task 02. Additional physical-phone screenshot shows successful offline cold launch to sign-in with connection-error message and no visible crash or unauthorized access. This proves offline launch/error handling, not cached game execution. Earlier real-device add/launch/remove and rollback evidence remains recorded above. Task 01 is closed for its owner-accepted functional scope only; this supersedes earlier sequencing restrictions. Physical cached-game fallback, tampered-envelope rejection, independent install-history verification and post-restoration HTTP hash/ETag checks remain open under P0-1 and release gates; do not represent them as passed. No live deployment or database changes in this documentation step.

Task 02 begins with a read-only inventory and architecture phase. Keep the native trust root, authentication, authorization, wallet and settlement outside remote presentation modules. Use signed versioned manifests, bounded assets, exact shell compatibility, immutable snapshots and higher-sequence rollback. Preserve existing UI and gameplay; no new games or production activation in this phase. Start by reconciling the current asset inventory and mapping presentation-only modules to the existing 12-module allowlist; distinguish bundled inline HTML, CSS, images/audio and privileged code. Acceptance requires representative device regression, safe activation and rollback evidence; no claim that all UI is remotely updateable yet.

## Task 02 candidate build

Source and mobile-browser checks passed for f03da3ed. Remote-only staging correctly rejects bundled index.html and rules_gate changes relative to shell 1206. Build a new private signed candidate using the existing release workflow, with version strictly above delivered shell 1206. No public release replacement or production activation. Remaining modularization and actual device checks are open.

## Task 02 — expanded presentation resources and isolated device acceptance

Main now contains 43 exact-shell signed resources (game rendering, UI layout/translation, theme CSS, raster and static vector images, audio). The Task 01 test fixture is preserved in source but inactive in the normal registry. Native shell, authentication, permissions, wallet, settlement, server-authoritative game rules, and remaining privileged inline code remain bundled. No database write, live Storage upload or public APK replacement. Source and mobile-browser tests passed for the 43-resource revision 5fc264739bf77600c76bc95673aa2ecfe209bc59. The private release build now verifies baseline module bytes against the APK and stages a separate signed UI-only test envelope and higher-sequence rollback, with a manifest recording exact shell, hashes and unique Storage paths. Do not activate before the final signed APK and Android tests pass; do not mark Task 02 complete before actual device remote activation and restoration are demonstrated. Existing compatibility baseline remains unchanged until verified device acceptance. Unfinished arbitrary game logic/server rule updates are not represented as remote presentation updates. Task 03 automatic live publication remains deferred.


## Task 02 isolated device acceptance

The production Edge Function `play80-game-bundle` reads only `releases/current.p8b`. Never replace that object for a device test. A separate `play80-game-bundle-task02-test` function serves only `releases/task02-test-{shell}.p8b` (or the rollback object when its server-side PHASE is switched during acceptance). The CI-only `task02_test` workflow input creates a same-package, same-signing-key test APK whose endpoint targets that isolated function. It does not publish a public release. After the test and rollback checks, build and install the normal production-endpoint APK before marking Task 02 complete. Storage must contain the exact test and rollback objects for the generated shell version; older Task 01/1206 objects are not substitutes.

## Task 02 physical device evidence and final presentation separation

Owner screenshots on 4 December 2026 at 23:06 and 23:14 Asia/Dhaka show isolated shell 1225 applying signed menu/tab/game-label changes and restoring original order and labels via higher-sequence rollback without reinstall. Displayed virtual balance remained unchanged. Owner confirmed offline cold launch/login error; offline cached gameplay itself was not observable behind online authentication. The test endpoint stays isolated. Extracted 13 further CSS presentation resources without changing original CSS bytes or ordering, bringing the exact shell allowlist to 56. Auth, role gates, server-authoritative rules, balance and settlement stay bundled. Explicit QA workflow remains available; normal push builds use production endpoint. No live package replacement or database write. Final candidate checks and compatible production delivery remain required. Arbitrary existing game behavior/rules are not fully remotely modularized.

## Task 02 chrome and additional renderer coverage

Extended the signed UI layout configuration to footer order/labels and an exact allowlist of static search/support labels and placeholders. Existing controls, handlers, hidden/disabled state, messages and account data remain intact. Separated board-position rendering and card-hand display into the signed game renderer; existing server result and scoring logic remain bundled/authoritative. Unit coverage added for footer reorder, support label isolation, Ludo geometry, and hidden dealer-card presentation. These changes are not a claim of arbitrary remote replacement of privileged game logic. Pending fresh production-candidate source/browser/APK checks and matching package delivery.

## Task 02 production candidate 1228 — verified build evidence

Source revision 61ea7bbde9085bfee496d9f73e8fe851e04f7bfc passed source checks (47386753282), mobile-browser smoke (47386753611) and the normal production-endpoint signed APK workflow (47386753366), including database checks, permanent signing certificate, Android 14 install/upgrade and eager remote resource request coverage. The APK and baseline envelope were downloaded and their SHA-256 hashes matched the CI manifest; all 56 resource bytes matched their APK counterparts and the envelope requires exact shell 1228. APK SHA-256: 71c0577b866a77f86dd08640d15b8861c14a4cd85d7771d278f07f4c7da679f4. Baseline SHA-256: 0e2239d9e90d29baf5040564dca0df3b7e3dc56d413d575db1c3269c626bd409. Private artifacts 15869501696 (APK) and 15868536939 (baseline). No live package publication, production function modification or database write. Remote-only staging still rejects the older compatibility baseline as intended. Production installation/acceptance and release path remain open; arbitrary remaining game behavior is not covered by the presentation module tests. Task 02 remains open, Task 03 not started.

## Task 02 remaining Ludo presentation and compatibility audit

Separated pawn DOM creation and visual stacking into the existing signed renderer; the bundled game engine continues to compute legality, state transitions and outcomes. Added unit assertions for legal-state display, accessibility and stacking. Latest successful build 1228 is a private candidate from the preceding source revision, not proof of this newer revision. Remote-only staging run 47386753353 correctly rejected the old shell 1206 baseline after shell/API changes. Do not weaken that guard or replace current.p8b without compatible delivery and approved deployment. Exact-shell production routing remains unresolved; no live change in this step.

## Task 02 compatibility baseline revalidation — shell 1229

CI run 47391691204 completed successfully for e00f1ffbdaf3520233091e544ce69f9c801d2ab3, including Android 14 installation/upgrade and permanent signing. Downloaded artifact bytes independently match both CI SHA-256 values; envelope metadata is exact shell 1229 and all 56 resources match APK assets byte-for-byte. Advance the private staging compatibility baseline to this verified source revision; retain the existing compatibility guard unchanged. This is a private candidate only, not evidence of physical installation or approval to publish. Legacy production endpoint and current.p8b remain unchanged. Concurrent per-shell production delivery is still unresolved; do not overwrite the legacy object or treat successful private staging as live publication.

## Wallet display invalidation audit

Read-only aggregate reconciliation of the recent recorded one-shot arcade positive rewards found 84 positive rows and no amount mismatch; two positive blackjack rounds also matched. This does not establish that every reported game or active session settled correctly. Fixed the client-side wallet display invalidation race where a realtime event arriving during an outstanding read was dropped; authenticated wallet GET reads now bypass browser cache. Added regression tests for coalesced reads and sign-out. No game outcome, reward, stake, actual wallet credit, server permission, or production endpoint changed. New source revision requires a fresh compatible APK build. The previously blocked production routing modification remains unresolved.

## Spin Time receipt audit — 5 December 2026 (Bangladesh)

Six reported test rounds at 00:11–00:12 reconciled exactly against the authoritative ledger: total debit 6000, total credit 22000, net +16000; balance 12002 to 28002. Two 1x outcomes returned only the original 1000 virtual points, hence unchanged balance. Atomic settlement precedes the visual result; do not delay, split or fabricate the actual ledger or hide authoritative balance. The result panel now explicitly says settlement has completed during rendering, and prints debit, credit and net change after rendering, with regression tests for zero, positive and negative net. No reward, odds, timing, stakes, permissions or server settlement changes. Production endpoint modification remains blocked; do not bypass the rejected operation.

## Task 02 consolidated remaining presentation extraction

Moved five additional static style segments into signed modules, preserving original CSS bytes and cascade positions: account spacing, dice face, tournament detail, menu/chat presentation, and profile metrics. Authentication/role visibility, hidden-state rules, wallet disclosures and game settlement remain bundled. Ludo die visual animation now uses the signed renderer with the already-computed die value; no outcome generation or gameplay authority changed. Total allowlist 61 resources. Added registration and visual regression tests. New shell build required once for the expanded allowlist. Existing live endpoint unchanged; the previously rejected production-routing operation remains blocked and is not retried by another route. No production upload or balance modification. Task 02 remains open pending verified candidate and actual production delivery.

## Task 02 sequential acceptance — shell 1233

CI source, database, mobile browser and Android 14 signed installation checks succeeded on 6c7916fe63527e279d4542813d77f7cf6256b712 (run 47398197191). Downloaded APK and envelope independently matched CI SHA-256; all 61 resource bytes matched exactly, envelope metadata was exact shell 1233, and OpenSSL verified the envelope signature against the APK certificate with the permanent certificate fingerprint. Remote staging run 47398197077 rejected changes against shell 1229 as intended. Advance the private compatibility baseline to tested shell 1233 and rerun staging with the guard intact. No physical installation claim, production activation, endpoint change, or public APK distribution. Sequential acceptance: complete staging before subsequent presentation work; production route remains unresolved, not bypassed.

## Task 02 shell 1233 private staging acceptance and continued presentation separation

Staging run 47400053679 passed compatibility, source, database, browser and signing checks. Continued with visual-only changes: separated Ludo die-control DOM and capture animation, Spin Time receipt formatting, and static support-preview labels into existing signed modules. Existing bundled click guards, animation completion state, game outcomes, ledger, support access, and user text remain unchanged. Added source-level regression coverage. Because this changes bundled call sites, a fresh tested shell is required; no production publication, endpoint modification or player-data deletion performed. Arbitrary game behavior and versioned production routing remain open; previously rejected operation not bypassed.

## Additional local Ludo presentation modularization

Separated saved-match list presentation, sound indicator, and dice display geometry/labels into the existing signed renderer. The bundled caller retains resume IDs, event handlers, saved state, disabled/hidden control state and game authority. Added regression checks. No changes to settlement, player data, production endpoint, or access controls. Not a claim of complete game extraction. Fresh tests required before acceptance.

## Task 02 private compatibility revalidation — shell 1236

Run 47468300315 passed shared source/database/browser, signing identity and Android 14 installation checks at source f3afe87724a5720a7e9b897529fbc71e24c4b71c. Independently checked downloaded APK and envelope SHA-256 against the CI manifest, exact shell 1236 metadata, ZIP integrity and all 61 resources against APK bytes. Advance only the private staging compatibility baseline; keep existing compatibility and signature checks. Production endpoint, storage, wallets and player data are unchanged. The blocked endpoint operation is still unresolved; private staging success does not imply live publication or acceptance.
