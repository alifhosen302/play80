# PLAY80 Support Chat — 6 December 2026

## Scope
The owner explicitly requested implementation of the revised player support flow across the existing Web/PWA and Android app. Keep the current app, repository, main branch and Supabase project; do not create a second app or branch.

## Preserved backend
- Existing conversations remain in public.play80_support_messages.
- Existing private screenshots remain in private.play80_support_screenshots; player uploads continue through play80_send_support_screenshot and the existing JPEG validation/downscale path.
- Screenshot reads remain authorization-checked by play80_read_private_screenshot.
- No old messages, user records, wallet rows, game results or balances are deleted or rewritten.

## Owner-approved flow
- First message in a conversation creates one server-stored welcome: “PLAY80 সাপোর্টে স্বাগতম। কী নিয়ে সাহায্য চান? নিচের অপশন থেকে বেছে নিন।”
- Three optional categories: “ডিপোজিট”, “উইথড্রয়াল”, “অন্যান্য”.
- Deposit, withdrawal and other prompts use the exact text in the latest play80_send_support_message migration.
- A successfully submitted issue receives: “ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন।”
- “অপশন বদলান” returns to the three choices. Direct free-text support remains allowed.
- The welcome is persisted once per conversation; the server checks for any prior thread message so legacy conversations do not receive a second welcome. Existing historical messages are not retroactively changed.

## UI requirements
- Gallery image icon beside the composer, optional image selection, local preview and remove/reselect, upload loading/success/error feedback.
- Warn: “PIN, OTP বা পাসওয়ার্ড দেখা যায় এমন স্ক্রিনশট পাঠাবেন না।”
- Player messages right; support messages left.
- Separate clickable conversation cards with preview, date/time and “চ্যাট খুলুন”.
- Small refresh icons in the conversation-list and open-chat headers; no large bottom refresh button and no full-page reload.
- Preserve PLAY80 dark purple/gold styling and mobile layout.

## Delivery
- Web/PWA deploys from main through the existing Cloudflare Pages integration.
- Android uses the existing signed, version-pinned remote-module pipeline; the already-allowlisted assets/play80_support_bubbles_styles.js carries the legacy-shell support enhancement, while assets/play80_online.js remains a Web/PWA source change. This avoids changing the installed APK allowlist.
- The native shell, login, wallet, owner permissions and game settlement remain bundled/server-authoritative and are not remotely replaced.
- Android remote publication must pass the existing signature, shell compatibility, sequence and SHA-256 checks.

## Current implementation status
The additive database migrations have been applied to the existing PLAY80 Supabase project. Source/database and Android-sized browser regressions passed. Web build/SEO/GitHub Pages deployment passed. The signed 61-resource Android shell-1285 bundle is published and its production endpoint returned HTTP 200 with signature, exact bytes, allowlist and compatibility verified. Cloudflare Pages is configured to auto-deploy from main, but its Dashboard/live production revision was not directly inspected in this session. Real Build 1285 phone activation, screenshot upload and agent-reply end-to-end checks remain open.