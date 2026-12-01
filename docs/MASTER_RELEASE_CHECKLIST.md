# PLAY80 release completion checklist

Main baseline: `0f53519ae210175701377f2ea8dd8cfbc7f6ecde`. The source work here is on a focused branch. See [release history](PLAY80_RELEASE_STATUS.md) for the distributed, separately tested build.

- [x] Read AGENTS.md, README, development and release status documents, and inspect the main tree, workflows, and PRs #12, #14 and #20. Verified the documented PLAY80 project ref is `suhpmjqrcqkzaslptpca`.
- [x] Apply PR #20 game fixes that fit the current main files, including strict 2048/Block validation, Cup Shuffle lifecycle and tracking, elapsed-time Bubble movement, and Candy and Runner input/recovery fixes. Cup Shuffle rounds stay local and do not settle wallet coins.
- [x] Add shared Royal palette and components for navigation, cards, account, wallet and dialog surfaces. Keep category tabs outside gameplay and the balance in the sticky header.
- [x] Verify with `bash scripts/verify.sh source` on Node 24. The new 2048 and Block regression cases passed along with the existing suite.
- [x] Read live Supabase project health, migration inventory and deployed Edge Function metadata. The project is healthy, the last listed migration is `20261128182853 private_turnover_items_rls`, and `play80-auth-confirmed` and `play80-create-dsr` are active. This read does not certify database recovery or migration compatibility.
- [ ] Compare the current unmerged branch changes and individual migrations against the live schema and the latest owner decisions. PRs #12 and #14 should be reconciled by behavior; both are outdated and conflict with main.
- [ ] Finish every screen, complete Scarlett Rose artwork review and install approved creatives. Implement the dashboard popup sequence and Owner campaign controls.
- [ ] Verify approved Ludo references and complete the game matrix from [pre-release review](pre-release-audit.md), including mobile touch, recovery and settlement. Add authoritative validation for every game that affects a shared balance or competitive score. Keep staged turnover enforcement disabled until its dependent checks pass.
- [ ] Complete tournament, wallet, role and support regression. Verify a live backup and recovery point before consequential database work. Local database suite was blocked by missing Docker. No migration has been deployed in this work.
- [ ] Run `bash scripts/verify.sh browser` with working Chromium. The local Playwright browser download returned HTTP 403 and the system launcher lacked the browser binary. New navigation/theme assertions and the Cup lifecycle browser test remain unverified.
- [ ] Run performance and visual regression on supported Android sizes. Use the permanent certificate and production application ID to build the next APK. Verify checksum, fresh install and in-place upgrade, then obtain owner approval for release publication.
