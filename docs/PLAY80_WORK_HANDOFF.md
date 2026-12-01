> Historical handoff retained for audit only. The current AGENTS.md single-main policy supersedes any separate-branch directions in this document. Not a release-readiness claim.

# PLAY80 — Work handoff / remaining release gates (2026-11-29)

## Start from the existing project
- Read AGENTS.md and docs/DEVELOPMENT.md. Repository alifhosen302/play80; main; review branch fix/compact-first-credit-bonus. Existing PLAY80 Supabase project only. Do not touch Hossain Group.
- Demo-only non-redeemable virtual points. No real payments, purchases of stakes, cash redemption, or linking gameplay rewards to monetary withdrawals. Preserve historical data, fair outcomes, and user controls.
- Do not reset/delete data, overwrite signing keys, or publish/merge/release without owner approval. Verify backup and recovery point before consequential work. No secrets in Git.

## Existing changes — inspect and retain
- 179c9cb: compact first-credit bonus row with CLAIM navigation and eligibility.
- 2d614aa, d5a6593: hide category tabs in game views, sticky header and English CLAIM.
- c2ba2d7: six-second selection timer, automatic wheel demo/bonus display, initial speech and dice visual/audio adjustments.
- 2fef1cb: compact Mines/Scratch and Sky Flight layouts, shared control audio.
- 78191fc, 88e5558: read-only authoritative wallet refresh after confirmed existing server spin/arcade operations.
- 5a90eb1: correct dice viewing orientation, face metadata, and distinct gameplay event audio cues; still not a rigged animated host.
- ee45388: tests/test_game_layout_handoff.py added; NOT executed against full repo.
- Previously checked: 13 JS sources parsed, four mocked wallet refresh scenarios passed. Latest inline/online JS parsed and 12/12 mocked die face metadata assertions passed. None of these establish end-to-end Android or visual correctness.

## Read-only live database audit
- Project is ACTIVE_HEALTHY. Latest listed migration 20261128182853 (private_turnover_items_rls).
- play80_demo_spin(uuid,bigint) and play80_demo_arcade(uuid,text,bigint,jsonb) exist. Must test on isolated fixture accounts, not real player balances.
- IMPORTANT: source supabase/functions/bot-arena/index.ts exists, but bot-arena is not in the deployed Edge Functions list; public.play80_bot_arena_store is absent. Do not declare Ludo/Chess operational. Audit source, dependencies, permissions, migration history and test in isolated environment; do not deploy blindly.
- Read-only query on 19 selected wallet/round/bonus/tournament tables returned no direct INSERT/UPDATE/DELETE privileges for anon or authenticated. Two private tables play80_daily_bonus_claims and play80_turnover_settings lack RLS; assess private schema exposure and privileged access before any defense-in-depth migration.
- Security advisor reports RLS enabled/no policy findings (19), some expected deny-by-default tables, and publicly executable SECURITY DEFINER findings (2). Review exact functions and authorization paths; do not add blanket policies.
- No production schema, data, or deployment was changed in the chat.

## Work execution checklist
1. Clone repo in a network-capable environment, inspect main/branch divergence, all assets, existing CI, migrations and signing recovery. Preserve current app ID and verified signing identity. Use separate development branch and reviewable commits.
2. Inventory every game: Spin, Avatar Dice, Crazy Wheel, Sky Flight, Carnival, Cup Shuffle, Apple Tree, Fruit Slots, Roulette, Blackjack, Plinko, Mines, Keno, Scratch, Ludo, Chess, Memory, Block, Bubble, 2048, Temple Trail, Candy Match, Metro Dash, Coin Quest, plus any others discovered. Track per-game rules, visuals, original/licensed assets, sound, input, server validation, network recovery, performance and evidence.
3. Complete free-to-play server-validated gameplay and score persistence. Keep local practice clearly identified until an equivalent fully verified server-backed free game is available. Do not implement monetary gambling, deposit-linked gameplay rewards, cash redemption, unfair outcome manipulation, deceptive multiplayer activity, or automatic repeat wagering. User must explicitly initiate each point-consuming action. Free spectator animations may auto-run with pause and exit.
4. Repair all screen layouts at small Android viewport sizes: no category tabs inside any game, pinned header and visible balance, no clipped controls, responsive boards, preserve disclosures. Audit direct-navigation screens (including Chess and tournament detail) and back handling.
5. Create actual rigged Mira/Rafi characters using original or properly licensed assets; idle, gestures, speech/lip sync, dice shake and release, correct two-die geometry and result sync. Improve wheel, cup/table, flight, tiles, puzzle and other game visuals; not just static image movement. Supply audio assets with clear volume controls, mute, lifecycle cleanup and accessible reduced motion. Test on low-end phones. Keep original artwork/license records.
6. Real multiplayer: authenticated sessions, authorized realtime event feeds, reconnect/resume, truthful presence and explicitly labeled bots. No simulated players presented as real.
7. Database: verify backup; compare migrations to live metadata; test security, concurrency, replay, authorization, ledger reconciliation and network retry in isolated fixtures. Read current Supabase documentation and run advisors. Do not touch real user balances during tests.
8. Run existing source/unit suites and tests/test_game_layout_handoff.py, full Playwright mobile suite, database fixtures, audio/visual capture, Android install/update tests with same signing key. Fix failures and rerun. Record actual outputs, device/viewport, commit and build IDs; no invented PASS.
9. Before merging or publishing, show exact changes, failures, backup evidence, signing/build status and ask owner for approval. Only after gates pass, produce PLAY80.apk, verify SHA-256 and Android install/update, then provide direct asset link. Do not remove old release assets without separately approved exact list.
10. No new website/PWA, ads or paid services in this phase. Do not stop at a plan: implement and test each feasible task, report explicit blockers.

## Environment blocker confirmed
Chat container git ls-remote failed DNS resolution for github.com. No adb executable available. Chromium and Playwright are installed, but full repo/assets cannot be cloned in that container. GitHub connector source changes and isolated checks were possible. Work must use a network-capable checkout and Android runner; do not confuse a source check with a full build.

## Completion report format
Game | source commit | server validation | layout | animation | SFX | mobile | Android | PASS/FAIL/BLOCKED | evidence link.
Mark FINAL only after all required tests succeed, and owner approval for release is recorded.

## Support inbox follow-up
- cbaff900 / 33000182: Customer Support now opens the existing conversation preview list, not the chat composer. Explicitly select the preview to open chat. Back and repeated Support navigation return to list. Owner inbox lists users and opens the selected user; explicit back control added. Preserve auto-replies and existing PIN-protected account review flow.
- Database metadata confirms public.play80_support_messages has user_id, category, sender_role, timestamps, etc., but no session_id. The current UI intentionally exposes one existing conversation per customer; do not claim independent tickets are complete.
- To fulfill the owner's multiple-session requirement, design an additive, tested support-session model with stable server-generated session IDs, ownership checks, status and last-message preview. Migrate historical messages without deletion or guessing historical session boundaries (one legacy session per user). Owner inbox: user list -> that user's sessions -> selected conversation. Customer: session list -> selected conversation; explicit new session action. Support auto replies must be scoped to the selected session. Keep existing APIs compatible until migration and clients are verified; no direct public writes, no cross-user access, no unintended read receipts, no production migration without recovery/approval gates.
- Test customer/owner list-first flow, back, refresh, reconnect, empty inbox, old chat preservation, new ticket creation, isolation across users and sessions, unsent drafts and session switching on Android. Current changes parsed successfully but mobile runtime tests and session migration remain pending.
