# Card Match — 2026-12-09

Owner requested integration of the approved free-puzzle prototype and remote delivery. Source commit: 6d15c9175e1e9c4619d7e93ed25069b330a871da. Existing `assets/play80_skill_preview.js` is the only runtime file changed; the installed shell allowlist, signing identity, wallet, tournament APIs and database are unchanged. Card Match is a 5×4 skill puzzle, with local nonredeemable score, 20 moves, wild cards, cascade multipliers, hint and reset. Home game tile, favorite/search integration and existing skill-screen navigation; exiting cancels outstanding cascade timers. No stake, payment, payout or server-score submission.

Rollback: revert only source commit 6d15c9175e1e9c4619d7e93ed25069b330a871da after reviewing later edits; retain existing signed production package until a tested successor is published. No new database backup was required because no database changes were made. Source syntax compilation and 500 generated-board/move/collapse fixtures passed in the integration evaluator; full repository CI, browser, production package signing, endpoint verification and physical-phone activation are pending. Existing shell baseline 1346; no new APK built.

- [Source checks](https://github.com/alifhosen302/play80/actions/runs/48334834617)
- [Mobile browser checks](https://github.com/alifhosen302/play80/actions/runs/48334834650)
- [Signed remote staging](https://github.com/alifhosen302/play80/actions/runs/48334834648)
- [Web build](https://github.com/alifhosen302/play80/actions/runs/48334834469)

Do not mark production active until the publisher completes and verifies exact-shell endpoint bytes and device activation is confirmed.
