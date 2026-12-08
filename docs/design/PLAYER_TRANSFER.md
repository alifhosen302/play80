# Player-to-player virtual coin transfer — staged

Owner request 8 December 2026: verified players only; exclude own/Owner/Admin/DSR/other non-player accounts. Searchable username list, 30 per page, 25 latest transfer entries. No cash conversion or actual money. Existing six-digit login PIN verified server-side; rate-limit reused, PIN not persisted. Atomic debit and credit, same operation ID on retry, both ledgers and 3x new turnover on recipient. Sender may use only eligible released points, not held/pending/unreleased bonus coins. Limit 1–1,000,000 per operation (same demo request limit). No fee, no bonus/referral triggered. Server removal guard applies to outstanding transfer turnover. No existing account changed.

Production migration 20261208075147 applied with feature gate disabled. Rollback-only synthetic production fixture passed 100-coin conservation, 300 required, wrong and correct PIN, duplicate prevention, staff/self exclusion from directory, sender/recipient history, blocked premature removal, anonymous execute denied, and no persistent fixture. Full CI regression and real Android activation are pending. Account/wallet UI is outside Android remote allowlist; build permanent-signed APK (test artifact only), no release replacement without required approval. Feature gate remains off until full release checks; server rejects disabled requests.

Recovery source: 2d6080fafb7b134db43804c00a6adca56e47d3e7. Recovery action: keep configuration disabled; preserve immutable transaction/turnover audit; no destructive rollback of ledger. No independent fresh backup verified.

## Follow-up: release regression

The first release jobs failed at the history assertion because the UI formats coin amounts using bn-BD while the assertion expected ASCII digits. Regression now checks the localized amount and exercises lost response, incorrect retry PIN, and successful retry with the same operation ID. Client preserves an already-uncertain operation across PIN and validation failures. Production feature gate remains disabled pending verification. No wallet authorization boundary or remote allowlist changed.

## Recipient selection and APK verification repair

- Separate searchable directory and selected-recipient transfer form, with back navigation. Recipient username is read-only; no profile details, balance, mobile, or address are exposed. Selected recipient email is masked server-side (first character and no domain), not the full login address. Staff, Owner and self remain excluded.
- Production migration 20261208110721 applied; synthetic mask/self/staff/anonymous tests and rollback passed.
- Previous source, browser and web checks passed at 21b4636baee55890f8986526f53199be99d5caaf; APK build failed at an outdated isolated fixture expecting empty translation map. Updated fixture adds only QA keys and retains existing production rule translations. APK must pass unchanged signing, installation, upgrade and remote envelope checks. Wallet code remains bundled; do not inject it into old signed remote UI modules. Production transfer gate remains disabled pending release.

## Owner-authorized single APK publication

The recipient-screen regression detected the existing .cloudList display rule overriding the HTML hidden attribute. Scoped #p8PlayerTransfer [hidden] CSS restores separation of list, details, and history without changing other screens. Owner explicitly requested publication of the single same-app APK if old-shell remote delivery is impossible. A one-shot push authorization is constrained to the exact previous commit and exact commit message; normal manual release authorization and all source, DB, browser, signing, install and upgrade gates are unchanged. No older release is replaced before those checks. Production transfer stays disabled until verified release. No independent physical device result yet.

## Owner control and official install banner

Owner requested a server-side ON/OFF switch for virtual coin transfers and delivery of the latest same-app APK. Migration 20261208111404 adds Owner-only PIN-confirmed control, audit and admission lock. Anonymous execute and direct private trigger execute are denied; gate currently OFF. A full synthetic role/PIN test was blocked by execution safety checks; do not claim it passed. Browser/Android regression still required. The Owner menu adds a separate Coin Transfer Settings dialog. Official install banner retains stable single release URL and validates live APK metadata; the web workflow now also refreshes metadata after the exact owner-approved push release. Android installation still requires OS/user confirmation. No manual distribution before verified release, and no existing account balance changes.

## Native version notice

Owner approved version detection for future same-app APK releases. MainActivity checks only the fixed HTTPS verified-release metadata endpoint, compares installed Android versionCode, shows a dismissible native top UPDATE strip only for greater validated versions, and launches the fixed official APK download in a browser on user tap. No arbitrary URL, new installation permission, silent install, WebView bridge, or account information. Android OS user confirmation and same signing identity govern installation. Web release workflow extracts version_code from the already digest/signature-verified APK; metadata refresh follows the authorized release. Existing APK must be updated once; existing Remote Update remains unchanged. Pure Java policy fixture and mock Owner ON/OFF browser regression added. Full Android/browser/published manifest evidence remains pending. No production balances changed. Recovery baseline 9d2ca8f8d64ad301a22ef59599590eab526ee501; older releases must not be presented as this update.

## Compact transfer screen — owner device feedback

Build 1346 real-phone screenshot confirms the player menu and transfer screen are installed. Owner requested only heading, live User ID search and player directory. Moved nonredeemable coin disclosure and available amount into selected-recipient form; moved transfer history to existing request history, retaining refresh and user scoping. Disabled or error notices remain when applicable. Existing PIN, roles, turnover, server-side ON/OFF and transfer logic unchanged. No database writes or activation made for this UI change. Because account navigation changes are bundled, new same-app signed APK and web rollout required. Updated browser fixture; source syntax checked, CI and actual delivery pending.
