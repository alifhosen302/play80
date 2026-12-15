# PLAY80 প্রকাশের কাজের হিসাব

## ১৫ ডিসেম্বর ২০২৬ — Arcade Five Hard Mode v3

- Recovery source 714a4ef4f9f0eb46e192517c5371c44cef2a37f2. Isolated candidate [run 49484942793](https://github.com/alifhosen302/play80/actions/runs/49484942793): JavaScript syntax, 7,595 unchanged v2 replay steps, 240 seeded v2/v3 replay fixtures, isolated PostgreSQL result parity, idempotent virtual-wallet debit/reward, authorization, and mocked portrait-mobile launch checks passed. Initial mobile fixture failed due to about:blank storage; isolated HTTPS fixture passed on retry.
- Supabase migration 20261215070720 applied and read-only verified: v3 RPC present; anonymous execution denied; authenticated execution granted; private table RLS retained, pre-existing rows default to v2. Ten live pure-replay checks matched expected win/loss, two per game. No production wallet or player round was used in tests. Existing v2 rounds keep v2 rules.
- Exact tested client blob dcd47eb71e8fdc4e70b3aa8c505a3ef78139c7dc; migration blob 07d3453d838f877f4ce5799af20087a744730a43. Hard Mode rules visible before new rounds. No entry, prize, payment, transfer, or other game change. Existing shell 1346 remains unchanged. New client commit triggers existing web and signed module verification/publish workflows; production delivery evidence pending. No new APK or physical-device test in this step.
- The first full stage run 49485375873 stopped on a stale v2-only source assertion. Updated that assertion and the full mobile RPC fixture to require v3 without removing earlier security and presence assertions. Re-run of the full release gates is required.
- Rollback: stop new v3 entries, allow existing v3 rounds to settle with their stored version; after drain, restore previous compatible client resources with a higher signed sequence. Retain schema and receipts; no destructive rollback.



## ১৪ ডিসেম্বর ২০২৬ — Arcade Five landscape release

[Wave 2](PLAY80_WAVE2.md) supersedes Arcade Five v1 for new rounds. Existing v1 rounds finish on v1. Runtime 67f9c275c498bf60504f6980457811a63de1af83, database 20261214110302. GitHub Actions source/database 49271418613, mobile 49271418533, web 49271418553 and signed stage 49271418543 passed. [Production verification](https://github.com/alifhosen302/play80/actions/runs/49271776723) confirmed HTTP 200, exact bytes and signature for shell 1346, 61 resources, sequence 492714185430, SHA-256 3d016620037e228ff46cbf0dfa2c6e7d1259fe8bd952db0842c0b9ff94f2bb30. Cloudflare runtime matched blob 8a92ba4d7e34650d8a957d21464fce693d268606. Live read-only replay verified one win and one idle loss per game. No live player debits tested. Installation on individual devices unconfirmed. Previous release notes below are historical.


## ১৪ ডিসেম্বর ২০২৬ — Arcade Five

Runtime 075b7b208ff75755c805e5c7ce7ba0352887466b, Supabase migration 20261214092339. Source and DB 49254236156, mobile browser 49254236188, web 49254236185 (retry after Ubuntu package mirror error), signed staging 49254236132, production 49254661430 passed. Idle scene initialization fixed before publication. Cloudflare play80_skill_preview.js matched Git blob 7aef1005e8b3ed1aac9d02e698c363c79f1ad652 byte for byte. Shell 1346 sequence 492542361320, 61 resources, SHA-256 cb46bab45e5d5572b288b3b6544966ae4cc7340786466d8dfa039bb6d8695ec3. Endpoint HTTP 200, signature and exact content verified. No new APK, physical device activation and real player rounds untested. See [Arcade Five](PLAY80_ARCADE_FIVE.md). Older release entries below are historical.


## ৮ ডিসেম্বর ২০২৬ — Deposit presentation correction

Owner-approved compact screenshot attachment: image icon plus `ডেমো স্ক্রিনশট যুক্ত করুন (ঐচ্ছিক)` only; visually hide native chooser and supplementary attachment hint, retain original file input, accessible privacy hint, file type checks, screenshot payload and existing wallet notice. Exact visible missing demo transaction error becomes `ট্রানজেকশন নাম্বার লিখুন।` Existing transaction input placeholder retained. Uses only allowlisted account spacing presentation module on Android 1346 and Web. Exact web-only broadcast source and additive migration classified as outside runtime bundle; Owner controls are not remotely injected. Existing wallet APIs/DB and APK unchanged. Added mobile browser fixture; production publication and physical phone activation pending. Recovery source 86353d8b3951865adcf535bddfc50c4d42fef097.

## ৮ ডিসেম্বর ২০২৬ — Owner broadcast addition (Web first)

- Recovery source `1cca525e8676d27e9026d7f7b41bcf95f17f82ff`. Additive migration `20261208125305` applied to existing PLAY80 production. Live read-only audit: eight active registered non-anonymous player accounts (including unverified, accessible after verification), zero broadcasts, anonymous RPC denied, direct authenticated table insert denied. Existing chat receipt columns and wallet unchanged. No actual message sent.
- Owner approved compact purple/gold dialog, clear recipient card, dark message field, full-width send button and visible result. Corrected isolated SQL fixture dollar quoting (previous source test failed in fixture, not the live migration). Owner-only bundled menu `Send to All Players`: count and audience snapshot preview, text up to 1000 chars, explicit PIN confirmation, atomic per-player support insertion, audit, 30-second repeat limit, same operation on ambiguous retry. Owner/Admin/Staff/DSR/Guest and suspended accounts excluded. Same existing receipt path; stored message is not proof of reading. Added isolated DB fixture and browser mock regression. Source/web tests and production web delivery pending. Native Owner source is outside existing shell remote allowlist; no APK built or released in this step. Web Owner panel can send to existing Android clients after verified web deployment. APK update required for new bundled Owner control if approved. No existing balances or records altered. No fresh independent backup verified; recovery is disabling/removing entry point while preserving stored message/audit records.

## ৮ ডিসেম্বর ২০২৬ — Build 1346 বর্তমান রিলিজ

- APK Build 1346, verified signing/install run [48048615939](https://github.com/alifhosen302/play80/actions/runs/48048615939); signed remote production [48055344444](https://github.com/alifhosen302/play80/actions/runs/48055344444) HTTP 200, 61 resources, SHA-256 `384676338b2a3913662910f75d2151abdfd7bbbe1dc389a8837216a23a791808`. The historical 1285 record below is not the current distribution. Physical remote activation is pending owner confirmation. No old artifact was deleted.
- Owner requested a shareable welcome message in the existing referral page. The public-only card uses the allowlisted `play80_profile_metrics_styles.js`; shares/copies only fixed nonredeemable demo text and the official Web URL on explicit player action, with clipboard fallback when native Web Share is unavailable. No account data, wallet change, database write or new APK. Live Supabase bonus trigger and generated turnover expression were checked read-only: eligible first 1000 credit -> 5000 bonus, 6000 total/18000 turnover; eligible first 5000 credit -> 25000 bonus, 30000 total/150000 turnover. New source/staging/web tests and signed production delivery pending verification.

## বর্তমান যাচাইকৃত অবস্থা — ৬ ডিসেম্বর ২০২৬ (ঢাকা)

- GitHub `alifhosen302/play80` / `main`, Supabase `suhpmjqrcqkzaslptpca`।
- Android Build 1285 permanent-signed; Android 14 install/upgrade passed [run 47586811444](https://github.com/alifhosen302/play80/actions/runs/47586811444)। APK SHA-256 `e46db6ed56a61ca526b71282610b888a5881be10585b5accf15f2f77304a7d68`।
- ৬১ Resource signed Remote Update [run 47588225167](https://github.com/alifhosen302/play80/actions/runs/47588225167)-এ প্রকাশিত। Production shell 1285 থেকে HTTP 200 এবং SHA-256 `64d558ec16504f5ad2c06fa8535f67bc65acf7b86d302111ff56d0ac2a2fd141` মিলেছে। পরে কেবল `releases/production-1238.p8b` মালিকের অনুমোদনে মুছে Storage-এ 1285 থাকা পুনরায় যাচাই হয়েছে।
- [প্রধান Web/PWA](https://play80.pages.dev/) Cloudflare Pages-এ লাইভ। GitHub App কেবল `alifhosen302/play80` রিপোর জন্য নির্বাচন করা হয়েছে। Cloudflare থেকে `main` স্বয়ংক্রিয় build ও production deploy হয়। Production content এবং canonical যাচাই করা হয়েছে, Web revision `9a866183ac3c2dda3cafacdd7f3ff8964f71324b`। Android banner-এর যাচাইকৃত APK metadata [GitHub Pages](https://alifhosen302.github.io/play80/) প্রকাশ করে।
- Google Search Console-এ Cloudflare URL-prefix property HTML tag দিয়ে verified। `sitemap.xml` জমা এবং home URL-এর Request indexing দেওয়া হয়েছে। পুরোনো GitHub Pages property-ও verified। Google-এর actual indexing এবং sitemap processing ফল বাকি।
- নতুন ওয়েব build-এ Lighthouse 13.7 mobile SEO 100/100 স্থানীয় এবং release CI উভয় পরীক্ষায়। মোবাইল ও ডেস্কটপ Chromium, service worker ও APK banner regression পাস। Public title, brand schema, canonical, sitemap, manifest ও signed APK metadata live যাচাই হয়েছে।
- রেজিস্ট্রেশনে ৫৮ কয়েন শুধু নতুন অ্যাকাউন্টের জন্য। প্রথম অনুমোদিত ১,০০০ / ৫,০০০ demo deposit-এ referrer একবার ৫০০ / ৩,০০০ bonus পাবে। Bonus turnover ৩×। Regression passed; বাস্তব নতুন referral deposit/credit স্বাধীনভাবে পর্যবেক্ষণ করা হয়নি।
- Task 01 মালিক গ্রহণ করেছেন। Task 02-এর package প্রকাশিত। বাস্তব ফোনের remote activation/cache এবং game settlement regression-এর বাকি অংশ [খোলা কাজের তালিকায়](PLAY80_OPEN_ISSUES.md) আছে।

## Support Chat — সর্বশেষ যাচাইকৃত অবস্থা, ৬ ডিসেম্বর ২০২৬

- Supabase-এর additive migration `support_welcome_categories_20261206` এবং `support_welcome_once_existing_threads_20261206` প্রয়োগ হয়েছে। পুরোনো মেসেজ/স্ক্রিনশট অক্ষত; পুরোনো কথোপকথনে নতুন Welcome পুনরায় পাঠানো হয় না।
- বর্তমান source commit: `f30bb33c7a9aabb73df30f54c71eb8ed783f7f11`। Source ও Database Regression সফল: [run 47637991594](https://github.com/alifhosen302/play80/actions/runs/47637991594)। Android-sized Browser Regression এবং legacy-shell support patch test সফল: [run 47637990672](https://github.com/alifhosen302/play80/actions/runs/47637990672)।
- Web build, mobile SEO audit এবং GitHub Pages deployment সফল: [run 47637990769](https://github.com/alifhosen302/play80/actions/runs/47637990769)। README অনুযায়ী Cloudflare Pages `main` থেকে auto-deploy configured; এই সেশনে connected Browser না থাকায় Cloudflare Dashboard-এর production deployment ID/বর্তমান live revision সরাসরি যাচাই করা যায়নি।
- Android signed Remote Bundle Production Storage-এ প্রকাশিত: shell 1285, 61 resources, sequence `476379907440`, SHA-256 `b9edf03280dd126337e1c752c657f761a861c3539cc06753f8884b5c33fbdab2`। Production endpoint HTTP 200; exact bytes, signature, allowlist ও shell compatibility verified: [publish run 47638201758](https://github.com/alifhosen302/play80/actions/runs/47638201758)।
- নতুন APK তৈরি হয়নি। Build 1285-এর bundled allowlist অপরিবর্তিত; Android-এর legacy support UI ইতিমধ্যে allowlisted `play80_support_bubbles_styles.js` দিয়ে remote patch পায়।
- বাকি বাস্তব পরীক্ষা: ফোনে remote bundle download/stage হওয়া, অ্যাপ restart-এর পর activation, gallery থেকে প্রকৃত screenshot upload এবং Support Agent-এর reply end-to-end দেখা। Loader ১৫ মিনিট অন্তর remote check করে এবং verified bundle পরবর্তী app launch-এ active হয়।
- পরবর্তী কাজ ও সীমাবদ্ধতা: [Support implementation record](PLAY80_SUPPORT_CHAT_IMPLEMENTATION_20261206.md) এবং [open issues](PLAY80_OPEN_ISSUES.md)।

## ঐতিহাসিক রিমোট রিলিজ — ৫ ডিসেম্বর ২০২৬ (ঢাকা)

**সংরক্ষিত ইতিহাস।** বর্তমান অবস্থা নথির শুরুতে আছে। Task 01 ও Task 02-এর সর্বশেষ অবস্থা এখানে এবং [খোলা কাজের তালিকায়](PLAY80_OPEN_ISSUES.md) রাখা হয়।

### Task status

| Task | অবস্থা | প্রমাণ / বাকি |
|---|---|---|
| Task 01 — Remote Update Foundation | **মালিকের গ্রহণ অনুযায়ী সম্পন্ন** | ৪ ডিসেম্বর ২০২৬-এ মালিক আনুষ্ঠানিকভাবে গ্রহণ করেছেন |
| Task 02 — Complete Remote Game System | **আংশিক সম্পন্ন** | Production Function ও version-specific endpoint চালু; ৬১টি Resource-এর signed staging সফল; সর্বশেষ Artifact-এর Storage publication এবং বাস্তব ফোনে end-to-end/game regression পরীক্ষা বাকি |

### Current platform and release facts

| ক্ষেত্র | বর্তমান যাচাইকৃত তথ্য |
|---|---|
| Repository / branch | `alifhosen302/play80`, একমাত্র `main` |
| Supabase project | `suhpmjqrcqkzaslptpca` — PLAY80 only |
| Android shell | Build / versionCode `1238` |
| APK SHA-256 | `f492a1d022a203366b59c6d81ae73763be24c8529dada8922368d8a2c3b9f570` |
| Android emulator | Build 1238 install/upgrade verification: passed |
| Production Edge Function | `play80-game-bundle`, ACTIVE, version 5 |
| Separate test function | `play80-game-bundle-task02-test`, ACTIVE, version 2; এটি Production Function নয় |
| Production endpoint | `https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle` |
| Endpoint selection | GET + `X-PLAY80-Shell-Version: 1238` → `releases/production-1238.p8b`; কোনো default/current fallback নেই |
| Endpoint security checks | missing key 401, non-GET 405, missing/malformed shell 400, unpublished shell 1237 → 404; valid 1238 request → 200 |
| Resource allowlist | `android/remote_modules.txt`-এ ৬১টি Resource; JS/CSS/image/audio/SVG মিশ্রণ। এটি ৬১টি সম্পূর্ণ গেম নয় এবং ২৪টি game inventory-এর সমানও নয় |
| Latest signed staging | GitHub Actions run [47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562), job success; permanent signing certificate দিয়ে envelope self-verification passed |
| Latest package SHA-256 | `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e` |
| Latest artifact | `PLAY80-remote-modules`, artifact ID `15914683271`; outer artifact ZIP SHA-256 `d091a4172a58e35a6221f08d02e1bf5344cdded0fec95b29fb1cf1cb73531f50` |
| Latest payload | ৬১টি allowlisted Resource; expanded module payload + metadata 2,666,498 bytes; shell compatibility 1238 only |
| Production Storage object | private bucket `play80-game-bundles`, path `releases/production-1238.p8b`; 2,458,064 bytes; sequence `474732777770`; SHA-256 `cc51c0172dbeeccc4e2caa4f719c8349dd773d4ca34efb9bf39b745908dbd1a7`; object updated `2026-12-05 03:39:54.194526 UTC` |
| Latest Artifact creation | staged `.p8b` sequence `474793085620`, SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`, created `2026-12-05 04:35:05 UTC`; this differs from the older Storage object |
| Last read-only endpoint verification before latest staging | run [47478718317](https://github.com/alifhosen302/play80/actions/runs/47478718317) passed at 04:27 UTC and logged Storage sequence `474732777770` / SHA `cc51...`; latest staging later created sequence `474793085620`, so the old object is not the new package |
| Physical Android phone | owner testing pending; emulator success is not a substitute |

### Latest package publication — exact blocker

The latest signed `production-1238.p8b` is available as GitHub Actions Artifact run [47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562), Artifact ID `15914683271`. Storage still serves the older valid package: sequence `474732777770`, SHA-256 `cc51c0172dbeeccc4e2caa4f719c8349dd773d4ca34efb9bf39b745908dbd1a7`. The latest Artifact is sequence `474793085620`, SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`. The Production Function is healthy; the mismatch is that the newer signed file has not been uploaded to its versioned Storage path. Until it is, Build 1238 keeps receiving the older valid bundle, so the newest Resource changes do not reach users.

To prevent this recurring, main now contains:
- `.github/workflows/publish-remote-modules.yml`: automatically publishes after a successful future staging run; also supports manual publication by source run ID.
- `scripts/publish_remote_bundle.py`: checks the permanent signing certificate, envelope signature, exact shell version, run sequence, all ৬১ allowlisted Resource names, and then verifies the exact bytes through the Production endpoint after upload.
- Required GitHub repository secret: `PLAY80_SUPABASE_STORAGE_ADMIN_KEY`. It must contain the Supabase `sb_secret_*` key (preferred) or legacy `service_role` JWT and must never be committed or sent in chat. The existing `PLAY80_SIGNING_PASSWORD` is also required by the publisher to verify the permanent certificate.

**One-time owner action:** add the secret in GitHub repository Settings → Secrets and variables → Actions, then re-run the failed publisher run [47479439141](https://github.com/alifhosen302/play80/actions/runs/47479439141) (or manually run the publisher with source run ID `47479308562`). The publisher was attempted automatically and failed because `PLAY80_SUPABASE_STORAGE_ADMIN_KEY` was empty. After the secret is added, use Re-run failed jobs on run `47479439141`; it will fetch the already staged Artifact. Future successful staging runs will publish automatically.

### Verification after publication

The publisher must report the exact package SHA-256 and HTTP 200 from the Production endpoint, with signature, shell compatibility, sequence and all ৬১ Resource names verified. Only then update the production package digest and mark Storage publication complete. Do not rebuild the APK for a remote-only compatible Resource update.

### Current CI evidence

- Latest staging run [47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562) passed source, database, browser and signing checks.
- The read-only Production endpoint check passed in run [47478718317](https://github.com/alifhosen302/play80/actions/runs/47478718317); its logged sequence and SHA prove the object is the older bundle described above.
- Latest staging run [47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562) passed source/database/browser checks and permanent signing. Automatic publisher run [47479439141](https://github.com/alifhosen302/play80/actions/runs/47479439141) failed before upload because the required Storage secret was not configured; no Storage write occurred.
- APK workflow was skipped for publisher-only changes (run [47478718324](https://github.com/alifhosen302/play80/actions/runs/47478718324)); no unnecessary APK build was performed.
- Mobile-browser smoke run [47478718294](https://github.com/alifhosen302/play80/actions/runs/47478718294) passed. Source checks [47478718316](https://github.com/alifhosen302/play80/actions/runs/47478718316) and read-only endpoint verification [47478718317](https://github.com/alifhosen302/play80/actions/runs/47478718317) passed. APK workflow [47478718324](https://github.com/alifhosen302/play80/actions/runs/47478718324) was skipped; no APK rebuild occurred.
- Production Function version 5 is active. Do not deploy a new function version just to upload a Storage object.

### Current release gates

1. Add the GitHub secret and re-run Publisher run `47479439141` for the exact latest Artifact from staging run `47479308562`.
2. Confirm the Production endpoint returns the same SHA-256 as the Artifact.
3. On the installed Build 1238 phone, keep internet connected, allow the remote refresh, fully close and reopen PLAY80, and verify the updated modules load. Do not clear app data or uninstall.
4. Verify cache/restart/offline fallback and that invalid/tampered bundles are rejected.
5. Complete the game-by-game checklist in [PLAY80_PHONE_TEST_CHECKLIST.md](PLAY80_PHONE_TEST_CHECKLIST.md), prioritizing Spin Time coin debit and result settlement.
6. Only after the real-device and game-result tests pass may Task 02 be marked complete.

## ঐতিহাসিক বিল্ড রেকর্ড (বর্তমান অবস্থা নয়)

## PLAY80 বিল্ড 61

Temple Trail, Metro Dash ও Coin Quest-এ ধাপভিত্তিক রান, বাধা, জাম্প, স্লাইড, টোকেন, পাওয়ার-আপ, বিরতি এবং আবার চালু করার সুবিধা যোগ হয়েছে। Candy Match-এ ৮×৮ বোর্ড, চার লেভেল, ক্যাসকেড, বিশেষ টাইল ও বরফ সরানোর লক্ষ্য আছে। চারটির স্কোর লোকাল। সার্ভার প্রতিযোগিতা ও বিস্তৃত গেম তালিকার বাকি কাজ [গেম চেকলিস্টে](PLAY80_GAME_COMPLETION_MATRIX.md) আছে।

সোর্স, বিচ্ছিন্ন ডাটাবেজ ফিক্সচার ও মোবাইল ব্রাউজার পাস। আগের স্থায়ী সই ও অ্যাপ আইডি দিয়ে Android 14-এ নতুন ইনস্টল ও বিল্ড 60-এর ওপর আপডেট পাস। APK-এর ভেতরের তিনটি গেম স্ক্রিপ্ট সোর্সের সঙ্গে মিলিয়ে দেখা হয়েছে। SHA-256 `e099956682618f2626b8bd3c1b9ae84a3185565ad5c1f999ec598020eca50982`। পরীক্ষিত APK তৈরি হয়েছে। GitHub Releases-এর ডাউনলোডে বিল্ড 60 আছে, ওই ফাইল প্রতিস্থাপনের অনুমোদন অপেক্ষমাণ। [সোর্স](https://github.com/alifhosen302/play80/commit/2b7a49c576fc2241ed90a32c7c9e2011fbdcd436) · [বিল্ড ও Android পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/46691956008)

## PLAY80 বিল্ড 60

Owner মেনুতে পপআপ ছবির তালিকা, প্রিভিউ, নতুন ছবি যোগ ও নির্দিষ্ট ছবি নাম দেখে নিশ্চিত করে মোছার সুবিধা আছে। সক্রিয়করণ, শুরু–শেষের সময়, অগ্রাধিকার ও মূল পপআপ সুইচ আলাদা ক্যাম্পেইন সেটিংসে। নতুন ছবি প্রথমে নিষ্ক্রিয় অবস্থায় সেভ হয়। Owner-সীমিত মুছার অনুমতি লাইভে প্রয়োগ ও যাচাই করা হয়েছে। মোবাইল ব্রাউজার, ডাটাবেজ ফিক্সচার, স্থায়ী সই, Android 14 নতুন ইনস্টল ও ইন-প্লেস আপডেট পাস। প্রকাশিত APK SHA-256 `8922c680427f43e3d826a48db17319673907868259733f858327cc2b12175232`। [APK](https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk) · [পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/46686386743) · [প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/46688972642)

## PLAY80 বিল্ড 59

গেম তালিকায় পুনরায় ঢুকলে এবং অ্যাপ সামনে ফিরে গেম তালিকা দেখালে একটি সক্রিয় পোস্টার প্রদর্শিত হয়। বিকল্প থাকলে শেষ দেখানো ছবি বাদ দিয়ে বাছাই হয়। মোবাইল ব্রাউজারে এই প্রবাহ এবং Android 14-এ নতুন ইনস্টল ও ইন-প্লেস আপডেট যাচাই হয়েছে। একই স্থায়ী সই দিয়ে প্রকাশিত ফাইলের SHA-256 `de80097ede591895c9c8ca5677a9a3ed8092b615a812115d0b9630ea3262c2be`। [APK](https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk) · [পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/46683242155) · [প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/46684831761)

মালিক-অনুমোদিত পপআপ ডিজাইন সংস্করণ ১, ১ ডিসেম্বর ২০২৬। PLAY80 First Credit Bonus ক্যাম্পেইন, Supabase `public.play80_campaigns` ID `fddb144e-42b7-481f-b9b6-c9033b766e85`, ছবি `13f52e141ff5bc5417fbbcd5e740d3216ccb46973d682c2e90ee82d3487735aa`। একই অনুমোদিত ছবির WebP সংস্করণ সক্রিয় আছে।

## PLAY80 বিল্ড 58

Crazy Wheel-এর স্বয়ংক্রিয় ছয় সেকেন্ডের রাউন্ড, Cup Shuffle-এর দ্রুত গতি, Avatar Dice-এর রোল ও ফল এবং গেম তালিকায় Color Ludo ও অ্যারিনায় ফ্রি Chess প্রকাশিত। সোর্স, ডাটাবেজ ফিক্সচার, মোবাইল ব্রাউজার, স্থায়ী সই, Android 14 নতুন ইনস্টল ও বিদ্যমান APK-এর ওপর আপডেট পাস করেছে। বর্তমান লাইভ প্রতিযোগিতা Memory-তে। কয়েন-ভিত্তিক Ludo/Chess ও অন্য টুর্নামেন্টের লাইভ স্কোর যাচাই বাকি। SHA-256 `a7471a340b72f3e553ac3a2913217c7879e923eb1889d49af17fbb58925dba66`। [APK](https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk) · [পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/46678332706) · [প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/46680165718)

## PLAY80 আপডেট বিল্ড 57

একই অ্যাপ আইডি ও স্থায়ী সই দিয়ে পরীক্ষিত বিল্ড প্রকাশিত। Android 14-এ নতুন ইনস্টল, আগের প্রকাশিত APK চালু ও তার ওপর আপডেট সফল। মালিকের অনুমতিতে একই রিলিজে আগের APK সরিয়ে একমাত্র `PLAY80.apk` রাখা হয়েছে। SHA-256 `44e45c8ec2ae06b007a0447414ff17901c18a1cbc48e20d2163146d0d04cd248`। [APK](https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk) · [বিল্ড ও Android পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/46651719654) · [প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/46653069853)

এই আপডেটে কয়েনের পরিভাষা, যোগ্য খেলোয়াড়ের বোনাসের বিস্তারিত পপআপ এবং আগের পরীক্ষিত সংশোধন রয়েছে। র‍্যান্ডম প্রচার, Owner ক্যাম্পেইন এবং একাধিক সাপোর্ট সেশন আলাদা অসম্পূর্ণ কাজ।

বর্তমান উন্নয়ন শাখার কোড, সোর্স টেস্ট এবং অসম্পূর্ণ রিলিজ যাচাইয়ের হিসাব [রিলিজ চেকলিস্টে](MASTER_RELEASE_CHECKLIST.md) আছে।

## মেনু নেভিগেশন

V5.2 বিল্ড 54 একই GitHub Release-এ প্রকাশিত। Owner, Admin, DSR ও Player-এর মেনু ও নিচের বার, রিকোয়েস্ট ইতিহাস এবং Back মোবাইল ব্রাউজারে যাচাই হয়েছে। একই স্থায়ী সই দিয়ে Android 14-এ নতুন ইনস্টল ও বিল্ড 53-এর ওপর আপডেট করে অ্যাপ চালানো সফল। রিলিজের SHA-256 `6e548a426ae8c70d261087dcc1684b9324483cae64314bb8bd24bf6fed01e5a1` পরীক্ষিত APK-এর সঙ্গে মেলে। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45863086784)

গেমের নিয়ম ও সার্ভারে ফল যাচাই আলাদা ধাপে হবে। টার্নওভারের উইথড্র লক পরীক্ষামূলক শাখায় আছে। [টার্নওভারের খসড়া](https://github.com/alifhosen302/play80/pull/12)

## বিল্ড 53-এর রিলিজ

২৬ নভেম্বর ২০২৬। একই V5.2 Release-এ বিল্ড 53 প্রকাশিত। রিলিজের SHA-256 `59355a7527b0c85ea2590fa9f7194e9af424072dce11e28104d4e4aefe519cf1` GitHub-এ পরীক্ষিত APK-এর সঙ্গে মিলেছে। Android 14-এ নতুন ইনস্টল, প্রকাশিত বিল্ড 52-এর ওপর আপডেট এবং অ্যাপ চালুর পরীক্ষা সফল। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45837274967)

- নতুন যাচাইকৃত Player সাইন আপে রেফার কোড ব্যবহার করলে রেফারকারী একবার ৫০০ ভার্চুয়াল কয়েন পান। শেয়ার বার্তায় APK লিংক ও কোড থাকে। GitHub রিলিজ প্রাইভেট হওয়ায় APK ডাউনলোডে রিপোজিটরির অ্যাক্সেস লাগে।
- বোনাসে ২৪ ঘণ্টার কাউন্টডাউন ও স্বয়ংক্রিয় ৫০ কয়েন যোগ হয়েছে। প্রথম অনুমোদিত ডিপোজিট ঠিক ১,০০০ হলে একবার ৫,০০০ কয়েনের ক্লেম স্ট্যাটাস দেখায়। Supabase Cron-এর লাইভ রান সফল।
- ডিপোজিট ও উইথড্র ডেমো সাপোর্টের নির্বাচিত নির্দেশনা, পাঠানোর স্বীকৃতি এবং Owner-এর জন্য ইউজারভিত্তিক ইনবক্স যোগ হয়েছে। কথোপকথন পড়া ও উত্তর দেওয়া পর্যন্ত লাল ডট থাকে। সমাধান হওয়া কথোপকথন মোছার আগে ইউজার আইডি, মেসেজের সংখ্যা এবং লগইন PIN যাচাই করা হয়।
- Supabase মাইগ্রেশন `play80_rewards_referrals_owner_support` লাইভে প্রয়োগ করা হয়েছে। Supabase ইতিহাসে সংস্করণ `20261126140917`। এই প্রয়োগের SQL রিপোজিটরিতে `supabase/migrations/20261126193000_rewards_referrals_owner_support.sql` নামে আছে। লাইভে এটি আবার চালানোর দরকার নেই। [কোড ও পরীক্ষা](https://github.com/alifhosen302/play80/pull/11)

## আগের বিল্ডের রিলিজ রেকর্ড

২৬ নভেম্বর ২০২৬। সংশোধিত APK একই V5.2 Release-এ প্রকাশিত। [বিল্ড ও পরীক্ষার রিপোর্ট](https://github.com/alifhosen302/play80/actions/runs/45749706033)

- বর্তমান APK-এর SHA-256 `8b5f478b87b7f4470b97c2d3db820887092af08f2da5ccb236a644eab72542c1`। GitHub Release-এর digest পরীক্ষিত ফাইলের সঙ্গে মিলেছে।
- Android 14-এ নতুন ইনস্টল, অ্যাপ চালু, একই স্থায়ী চাবির কম versionCode থেকে আপডেট ও আবার চালু করা সফল। পুরোনো অস্থায়ী চাবির V5.2 একবার নতুন করে ইনস্টল করতে হবে। আনইনস্টল করলে ফোনে থাকা স্থানীয় তথ্য মুছে যেতে পারে।
- অ্যাকাউন্টের ব্রাউজার পরীক্ষা ও DSR অনুমতির স্বয়ংক্রিয় পরীক্ষা সফল। বাস্তব ব্যবহারকারীর ইমেইল পৌঁছানো এই পরীক্ষার অন্তর্ভুক্ত ছিল না।
- মালিকের [Google Drive ব্যাকআপ](https://drive.google.com/file/d/1sRl7dxlytHTfApe9h3xCwLWpw8BH6sMd/view) এবং GitHub-এ তৈরি এনক্রিপ্টেড ZIP-এর SHA-256 একই। মালিক পাসওয়ার্ড আলাদাভাবে সংরক্ষণ করেছেন।
- ভবিষ্যতের সব বিতরণে একই স্থায়ী চাবি ব্যবহার করতে হবে। নতুন চাবি তৈরির দরকার নেই। PLAY80_SIGNING_KEYSTORE_B64 স্থায়ী Secret লেখার জন্য GitHub CLI অনুমোদনের অপেক্ষা। বর্তমান বিল্ডের সইয়ে যাচাইকৃত ব্যাকআপ ব্যবহৃত হয়েছে। Secret লেখা হলে এন্ট্রিটি হালনাগাদ করতে হবে।

## প্রথম ডিপোজিট বোনাস ও ডেমো বিকাশ ফর্ম

- প্রথম অনুমোদিত ডিপোজিট ঠিক ১,০০০ ভার্চুয়াল কয়েন হলে একবার ৫,০০০ বোনাস। অন্য প্রথম পরিমাণ বা পরের ডিপোজিটে বোনাস নেই। সার্ভারে দুই ধরনের প্রথম ডিপোজিট ও পুনরাবৃত্তি রোলব্যাক পরীক্ষায় যাচাই হয়েছে।
- Player-এর আগে অনুমোদিত ডিপোজিট না থাকলে অফার দেখা যায়। ডিপোজিটে বিকাশ সেন্ড মানি ডেমো, কপি করা যায় এমন `00000000000` এবং ডেমো ট্রান্সেকশন নম্বর। উইথড্রতে বিকাশ ডেমো পদ্ধতির নাম ও আইকন, কোনো নোট বা ট্রান্সেকশন নম্বরের ঘর নেই। [বিকাশ মার্কের উৎস](https://commons.wikimedia.org/wiki/File:Bkash.webp)
- বিল্ড 52 প্রকাশের আগে মোবাইল ফর্ম, সই, Android 14 ইনস্টল ও আপডেট যাচাই হয়েছে। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45826229894)

## মেনু কার্ডে ইউজারনেম

- বিল্ড 51-এ অ্যাকাউন্ট কার্ডে `@username` দেখা যায়। পুরো সিস্টেম আইডি প্রোফাইলে দেখা যায়।
- মোবাইল ব্রাউজারে `@play80`, APK-তে সংশোধিত কোড, এবং Android 14-এ ইনস্টল ও আপডেট যাচাই হয়েছে। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45823014427)

## নতুন সদস্য মেনু ও কয়েন রিকোয়েস্টের ডিজাইন

- PLAY80-এর সারাংশ কার্ডে অ্যাভাটার, পূর্ণ নাম, ইউজার আইডি ও সার্ভার ব্যালেন্স। Player-এর ডিপোজিট–উইথড্র শর্টকাটের নিচে অ্যাকাউন্টের ছোট আইকন গ্রিড। Owner একই বিন্যাসে রিকোয়েস্ট ও ড্যাশবোর্ড শর্টকাট পান।
- কয়েন রিকোয়েস্ট স্ক্রিনে পৃথক ধরন, প্রস্তুত পরিমাণ, নিজের পরিমাণ ও ইতিহাসের বোতাম যোগ হয়েছে। কাজগুলো বিদ্যমান ভার্চুয়াল ওয়ালেট এবং PIN যাচাই ব্যবহার করে।
- APK বিল্ড 50 প্রকাশের আগে মোবাইল মেনু, চার কলামের বিন্যাস, পরিমাণ বাছাই, PIN ধাপ এবং Android 14 ইনস্টল ও আপডেট সফল হয়েছে। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45809792173)

## মেনু গ্রিড ও সঠিক অ্যাকাউন্ট ব্যালেন্স

- স্ক্রিনশটে পুরোনো `PTS` হেডার ও এক কলামের মেনু ছিল। রিপোর্ট করা Player-এর প্রকৃত সার্ভার ওয়ালেট ০ এবং Owner-এর ৫০,০০০ যাচাই হয়েছে।
- নতুন APK-এর মেনুতে বিল্ড 49 দেখা যায়। প্রোফাইলের গোল অ্যাভাটার, পূর্ণ নাম, আইডি, আলাদা ব্যালেন্স বক্স ও দুই কলামের আইকন দেখা যায়। হেডারে শুধু লগইন করা অ্যাকাউন্টের সার্ভার কয়েন দেখানো হয়। লোকাল PTS হেডার থেকে সরানো হয়েছে।
- মোবাইল ব্রাউজারে একই ডিভাইসে Owner ৫০,০০০ এবং Player ০, টাইলের সারি ও ক্রম যাচাই হয়েছে। রোলব্যাক করা সার্ভার পরীক্ষায় নতুন Player ০, অপেক্ষমাণ ডিপোজিটেও ০ এবং অনুমোদনের পর ঠিক অনুরোধের পরিমাণ পেয়েছে।
- প্রকাশের আগে APK খুলে ভেতরের বিল্ড নম্বর ও মেনু যাচাই করা হয়েছে। Android 14 নতুন ইনস্টল ও আগের সংস্করণের ওপর আপডেট পাস। [প্রকাশ ও পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45808083630)

## ইমেইল যাচাইয়ের গন্তব্য

- রিপোর্ট করা Customer অ্যাকাউন্ট Supabase-এ তৈরি ও ইমেইল-যাচাইকৃত ছিল। PLAY80 Auth-এর Site URL `http://localhost:3000` এবং redirect allowlist খালি দেখা গেছে। তাই email signup সফল হলেও ফোনে পরের পেজ খুলছিল না।
- [PLAY80 HTTPS ফেরত যাওয়ার পেজ](https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-auth-confirmed) আপডেট ও ব্রাউজারে যাচাই করা হয়েছে। মালিকের অনুমোদনে Supabase Auth Site URL এই HTTPS পেজে সেভ করা হয়েছে। Dashboard পুনরায় খুলে মানটি সংরক্ষিত দেখা গেছে। নতুন ইমেইল পাঠিয়ে সম্পূর্ণ প্রবাহ পরীক্ষা করা হয়নি।
- Auth Emails পেজে ডিফল্ট Supabase email service সক্রিয়। PLAY80 প্রেরকের জন্য নিজের অনুমোদিত SMTP সেটআপ প্রয়োজন। লগ বা রেকর্ডে Auth token, পরীক্ষা ব্যবহারকারীর তথ্য ও SMTP credentials রাখা যাবে না।

## Owner ড্যাশবোর্ড, প্রোফাইল ও এক ব্যালেন্স প্রদর্শন

- লগইন করা Owner/Admin সরাসরি অনুমোদিত মেনু পেজ খুলতে পারেন। Owner ডিপোজিট–উইথড্র প্যানেল এবং সংবেদনশীল কাজ লগইনের PIN দিয়ে সুরক্ষিত।
- মেনুতে আইকন, নাম, ইউজার আইডি ও ওয়ালেট ব্যালেন্স। হেডারেও একই সার্ভারের মোট কয়েন। অফলাইন গেমের নিজস্ব স্কোর ওয়ালেটে রূপান্তর করা হয়নি।
- ড্যাশবোর্ডে বাংলাদেশ সময়ের আজকের ও মোট অনুমোদিত ডিপোজিট–উইথড্র, পৃথক ইউজার সংখ্যা, এখনকার গেম সেশন, নিট কয়েন প্রবাহ ও Player ওয়ালেটের মোট কয়েন আছে। নিট ভার্চুয়াল প্রবাহ বাস্তব লাভ হিসাব করে না।
- তালিকায় আইডি সার্চ, মোট ইউজারের সংখ্যা এবং প্রোফাইল। উভয় ওয়ালেটে কয়েন পাঠানো বা নেওয়ার হিসাব, নোট, PIN এবং একই অনুরোধ পুনরায় এলে একবার গণনার পরীক্ষা পাস।
- একই V5.2 Release-এ APK প্রকাশিত। Android 14-এ ইনস্টল ও আপডেট পাস। [পরীক্ষা ও প্রকাশ](https://github.com/alifhosen302/play80/actions/runs/45804325826)

## আলাদা Owner ডিপোজিট ও উইথড্র পেজ

- মেনু থেকে আলাদা পেজে অপেক্ষমাণ ডিপোজিট ও উইথড্রের কয়েন ও সংখ্যা, ধরন/অবস্থা ফিল্টার, এবং সিদ্ধান্তের ইতিহাস দেখা যায়। বর্তমান লগইন PIN দিয়ে পেজ খোলা এবং অনুমোদন বা বাতিলের যাচাই বহাল।
- Casino, Bet ও Tournament গেমের বিভাগেই দেখা যায়। Owner-এর ব্যবহারযোগ্য ভার্চুয়াল ব্যালেন্স ৩০,০০০ বা কম হলে ৫০,০০০-এ ফেরে, লেজারে যোগের এন্ট্রি থাকে। বাস্তব Owner-এর বর্তমান ব্যবহারযোগ্য ব্যালেন্স ৫০,০০০ যাচাই হয়েছে। Threshold ও history SQL পরীক্ষাগুলো রোলব্যাক করা হয়েছে।
- একই V5.2 Release-এ APK প্রকাশিত। Android 14-এ পরিষ্কার ইনস্টল ও আগের APK-এর ওপর আপডেট সফল। [প্রকাশ ও পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45764994379)

## একটিই লগইন PIN

- Owner প্যানেল এবং ডিপোজিট–উইথড্র অনুমোদন বা বাতিলের জন্য একই লগইন PIN ব্যবহার। অপেক্ষমাণ ডিপোজিট ও উইথড্রের সংখ্যা ও মোট ভার্চুয়াল কয়েন আলাদা দেখানো হয়। কয়েন যোগ–কাটা, সংবেদনশীল Owner পরিবর্তন এবং Player-এর ডিপোজিট–উইথড্র রিকোয়েস্টের সময় PIN পুনরায় চাওয়া হয়। Guest-এর ক্ষেত্রে লগইন দরকার।
- সার্ভারে রোল, PIN ও ভুল চেষ্টার সীমা যাচাই হয়। পরীক্ষামূলক ডেটায় ভুল PIN আটকানো, সঠিক PIN দিয়ে রিকোয়েস্ট ও অনুমোদন, এবং Guest-এর অনুমতি না থাকা যাচাই হয়েছে। পরীক্ষার ডেটা লেনদেন শেষে রোলব্যাক করা হয়েছে।
- নতুন APK একই V5.2 Release-এ প্রকাশিত। versionCode 46। Android 14-এ নতুন ইনস্টল ও আগের APK-এর ওপর আপডেট সফল। পুরোনো Staff PIN ও সরাসরি লেনদেনের পথ সার্ভারে বন্ধ এবং নতুন অনুমতির অবস্থা যাচাই করা হয়েছে। এই কাজগুলোর জন্য পুরোনো APK ব্যবহারকারীদের আপডেট করতে হবে। [প্রকাশ ও Android পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45760695497)
- [কোড](https://github.com/alifhosen302/play80/pull/4) · [মোবাইল ব্রাউজার পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45759657815)

## Owner Staff PIN সেটআপের আগের সংশোধন (ঐতিহাসিক)

- Owner-এর Staff PIN সেট ছিল না। পুরোনো বাটন Android WebView-তে JavaScript নিশ্চিতকরণ ডায়ালগের ওপর নির্ভর করত। এখন প্রথমবারের বাটন বা `PIN not set yet` উত্তর একই স্ক্রিনে দুইটি গোপন PIN ঘর দেখায়। সেভ হলে বিদ্যমান সার্ভার যাচাই দিয়ে প্যানেল খুলে যায়।
- PIN-এর দুই ঘর না মিললে সার্ভারে পাঠানো হয় না। আগে সেট করা PIN সার্ভার প্রতিস্থাপন করতে দেয় না। Owner নিজের PIN সেট করবেন। কোনো PIN বা অ্যাকাউন্ট বদলানো হয়নি।
- [কোড পরিবর্তন](https://github.com/alifhosen302/play80/pull/3) · [সফল মোবাইল ব্রাউজার পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45758068707)

## Owner ও Player মেনু পুনর্বিন্যাস

মেনু পরিবর্তনসহ APK একই V5.2 Release-এ প্রকাশিত। Android 14-এ পরিষ্কার ইনস্টল ও আগের স্থায়ী চাবির APK-এর ওপর আপডেট পাস করেছে। [বিল্ড ও Android 14 পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45756502578)

- নিচের Profile শর্টকাটের জায়গায় ভূমিকা অনুযায়ী Menu। Owner-এর ইউজার তালিকায় সার্চ ও পৃষ্ঠা পরিবর্তন, প্রোফাইলে কয়েন যোগ/কাটা, ডিপোজিট/উইথড্র অনুমোদন, সাপোর্টে মেসেজ পড়া চিহ্নিত করা এবং অপেক্ষমাণ কাজের লাল ডট যুক্ত।
- Player মেনুতে প্রোফাইল, ভার্চুয়াল কয়েনের ডিপোজিট/উইথড্র ও রিকোয়েস্ট ইতিহাস, বোনাস, আমন্ত্রণ লিংক ও সাপোর্ট। রেফার বোনাসের পরিমাণ ও যোগ্যতা নির্ধারণ বাকি।
- PLAY80 Supabase-এ মেনুর সার্ভার পরিবর্তন যোগ করা হয়েছে। Player-এ Owner-এর গণনা ফাঁস হয় না এবং Owner-এর মোট সংখ্যা সঠিক, তা যাচাই হয়েছে। বাস্তব ব্যবহারকারীর কয়েন বা সাপোর্ট মেসেজে পরীক্ষা চালানো হয়নি।
- [কোড](https://github.com/alifhosen302/play80/pull/2) · [মোবাইল ব্রাউজার পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45756379243)

## কাজ, ভুল ও সংশোধন থেকে শেখা

| ঘটনা | সংশোধন ও পরের কাজের নিয়ম |
| --- | --- |
| পুরোনো V5.2 অস্থায়ী চাবিতে প্রকাশ করা হয়েছিল। সেই চাবির ব্যবহারযোগ্য কপি পাওয়া যায়নি। | কোনো বিতরণযোগ্য APK-তে অস্থায়ী চাবি ব্যবহার করা যাবে না। বর্তমানে প্রকাশিত স্থায়ী চাবির পরিচয় ও Android package ID ধরে পরের সব সংস্করণ তৈরি করতে হবে। |
| প্রথম স্থায়ী চাবির ব্যাকআপ রাখা হলেও তার পাসওয়ার্ড শুধু একটি Work সেশনে ছিল। সেশন বন্ধ হলে ব্যাকআপ ব্যবহার করা যায়নি। | মালিকের কাছে পাসওয়ার্ড আলাদাভাবে সেভ এবং এনক্রিপ্টেড ZIP Drive-এ সেভ করতে হবে। প্রকাশের আগে ব্যাকআপ খুলে স্বাক্ষর করতে পারা ও সার্টিফিকেট মেলা যাচাই করতে হবে। বর্তমান ZIP ও পাসওয়ার্ডের ব্যবস্থা যাচাই হয়েছে। |
| আগের দুই অব্যবহৃত ব্যাকআপ নিয়ে বিভ্রান্তি হয়েছিল। | মালিক নির্দিষ্ট দুই ফাইল মোছার অনুমতি দেওয়ার পর সেগুলো ট্র্যাশে সরানো হয়েছে। বর্তমান সাইনিং চাবি একবারই তৈরি হয়েছে। ভবিষ্যতে কোনো ফাইল মোছার আগে সঠিক তালিকা ও প্রভাব জানিয়ে অনুমতি নিতে হবে। |
| একবার পাসওয়ার্ড স্ক্রিনশটে দেখা গিয়েছিল। দুটি CLI অনুমোদনও ব্যবহারযোগ্য সেশনে কাজে লাগানো যায়নি। | মালিক পাসওয়ার্ড বদলেছেন। পাসওয়ার্ড, ব্যক্তিগত চাবি ও লগইন কোড রেকর্ডে রাখা যাবে না। নতুন অনুমোদন দরকার হলে আগে প্রস্তুত থাকা, একবারে প্রয়োজন জানানো এবং অনুমোদিত সেশনেই Secret লেখা ও যাচাই শেষ করতে হবে। প্রতি APK আপডেটে CLI অনুমোদন চাওয়া যাবে না। |
| ব্রাউজার রানারের অসামঞ্জস্য, APK সার্টিফিকেটের আউটপুট পড়ার ভুল, Android এমুলেটরের ডিস্ক এবং Actions artifact সীমা প্রকাশ আটকে দিয়েছিল। | সমর্থিত রানার, সার্টিফিকেটের সরাসরি তুলনা, এমুলেটরের উপযুক্ত ডিস্ক এবং প্রকাশের সময় আলাদা APK artifact বাদ দিয়ে সমস্যা সংশোধন করা হয়েছে। GitHub-এ পরীক্ষিত APK-র digest প্রকাশিত APK-র সঙ্গে মিলিয়ে দেখতে হবে। |

## মালিকের কাজের পছন্দ

- একটি PLAY80 অ্যাপ, মূল GitHub রিপোজিটরি এবং বর্তমান PLAY80 Supabase। ফিচার, ডিজাইন ও বাগের পরিবর্তন একই কোডবেসে করতে হবে। Hossain Group আলাদা প্রকল্প।
- মালিক পরের বার শুধু ফিচার, ডিজাইন বা সমস্যা জানাবেন। অনুমোদিত সংশোধন, বিল্ড, পরীক্ষা এবং প্রকাশের কাজ সহকারী সামলাবে। মালিকের কোনো সিদ্ধান্ত বা কাজ সত্যিই লাগলে একবারেই কী করতে হবে জানাতে হবে।
- প্রতিটি পরিবর্তনে কী করা হয়েছে, কী পরীক্ষা করা হয়েছে, কী বাকি এবং প্রকাশিত ডাউনলোড লিংক এই নথিতে হালনাগাদ করতে হবে। APK প্রকাশ সফল হলেও ভবিষ্যতের স্থায়ী Secret, কিংবা বাস্তব ইমেইল পরীক্ষা বাকি থাকলে সেটি স্পষ্ট লিখতে হবে।
- বিদ্যমান ব্যবহারকারীর ডেটা সুরক্ষিত রাখতে হবে। চলমান অ্যাপ বা রিলিজ মুছতে হলে আগে নির্দিষ্ট অনুমোদন নিতে হবে।

[অ্যাকাউন্ট ও আপডেটের কোড পরিবর্তন](https://github.com/alifhosen302/play80/pull/1) · [স্থায়ী ব্যাকআপ খোলার পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45679427641)

## আগের কাজের রেকর্ড

নিচের অংশটি ইতিহাস। বর্তমান অবস্থা নথির শুরুতে আছে।

**বর্তমান অবস্থা।** মালিক পাসওয়ার্ড বদলানোর কথা নিশ্চিত করেছেন। তাঁর অনুমতিতে play80_Master_signing_key_ENCRYPTED.bin ও PLAY80_Release_Backup.p12 দুটিই ট্র্যাশে সরানো হয়েছে। নতুন স্থায়ী চাবি একবার তৈরি হয়েছে। GitHub Actions সংরক্ষিত PKCS12 কপি খুলে স্বাক্ষর পরীক্ষা ও সার্টিফিকেট মিলিয়েছে। পুনরায় চাবি তৈরির চেষ্টা স্থায়ী রিজার্ভেশন দিয়ে আটকে রাখা হয়েছে। মালিকের নিজের কাছে ব্যাকআপের কপি সংরক্ষণ, GitHub keystore Secret সেট, নতুন সার্টিফিকেটের সঙ্গে প্রকাশের নিয়ম মেলানো এবং APK বিল্ড ও Android পরীক্ষা বাকি। [সফল পরীক্ষা ও সংরক্ষিত ব্যাকআপ](https://github.com/alifhosen302/play80/actions/runs/45679427641)

### আগের কাজের রেকর্ড


মালিক PLAY80_SIGNING_PASSWORD বদলানোর কথা নিশ্চিত করেছেন। আগের প্রকাশিত পাসওয়ার্ড ব্যবহার করা যাবে না। নতুন চাবি তৈরির আগে পুরোনো ব্যাকআপ মোছার সুনির্দিষ্ট তালিকায় মালিকের সিদ্ধান্ত বাকি।

**বর্তমান সিদ্ধান্ত।** মালিক অব্যবহৃত চাবিটি বাদ দিয়ে একবার নতুন চাবি তৈরির অনুমতি দিয়েছেন। আগের চাবি উদ্ধারের অপেক্ষা শেষ। প্রথমে মালিক তাঁর পাসওয়ার্ড ম্যানেজারে নতুন পাসওয়ার্ড সংরক্ষণ করে PLAY80_SIGNING_PASSWORD হিসেবে GitHub Actions-এ রাখবেন। নতুন চাবি এখনও তৈরি হয়নি। পরবর্তী ধাপে এনক্রিপ্টেড ব্যাকআপ আলাদা স্থানে রেখে সেটি দিয়ে চাবি খুলে সার্টিফিকেট মেলাতে হবে। পুরোনো ফাইল মুছতে হলে আগে নির্দিষ্ট তালিকা নিশ্চিত করতে হবে।

পূর্ববর্তী অবস্থার সর্বশেষ আপডেট ২৬ নভেম্বর ২০২৬ (ঢাকা)। পরের কাজ শেষে এই এক নথিতেই ফল ও পরীক্ষার লিংক যোগ করতে হবে।

- মূল অ্যাপ ও কোড এই রিপোজিটরিতে। বর্তমান প্রকাশিত APK পুরোনো V5.2 QA। সেই বিল্ডে অস্থায়ী চাবি ব্যবহার হয়েছিল।
- সাইন ইন, সাইন আপ, Owner থেকে DSR তৈরি, PIN রিসেট ও প্রকাশের সংশোধন main-এ যুক্ত। GitHub ব্রাউজার পরীক্ষা সফল। বাস্তব DSR তৈরি ও ইমেইল পৌঁছানো পরীক্ষা বাকি।
- নতুন স্থায়ী চাবি একবার তৈরি হয়েছে। তার পাসওয়ার্ড-সুরক্ষিত ব্যাকআপ PLAY80_Release_Backup.p12। সার্টিফিকেটের প্রকাশ্য পরিচয় main-এর release-qa.yml-এ আছে। এই চাবি দিয়ে এখনও APK প্রকাশ হয়নি।
- পুরোনো play80_Master_signing_key_ENCRYPTED.bin ভিন্ন ব্যাকআপ। তার পাসফ্রেজ অনুপলব্ধ। দুটি ফাইল গুলিয়ে ফেলা যাবে না।
- মালিক GitHub Device Login অনুমোদন করেছেন। নতুন চাবির পাসওয়ার্ড যে সেশনে তৈরি হয়েছিল সেটি বর্তমানে অনুপলব্ধ। Device Login কোড দিয়ে ব্যাকআপ খোলা যায় না।
- পরবর্তী কাজ আগের সেশন থেকে বিদ্যমান চাবি পুনরুদ্ধার, মালিকের কাছে আলাদা নিরাপদ জায়গায় পাসওয়ার্ড সংরক্ষণ ও ব্যাকআপ খুলে যাচাই। এরপর GitHub Actions Secrets সেট, GitHub বিল্ড, Android 14-এ পরিষ্কার ইনস্টল ও একই নতুন চাবির সংস্করণের ওপর আপডেট পরীক্ষা এবং অনুমোদিত প্রকাশ। পুরোনো অস্থায়ী চাবির V5.2 থেকে একবার পরিষ্কার ইনস্টল লাগবে।
- মালিক একটি অ্যাপ ও একটি স্থায়ী চাবি চান। সেশন হারালে নিজের সিদ্ধান্তে নতুন চাবি বানানো যাবে না। বদলানোর প্রয়োজন হলে আগে পুরোনো উপকরণের সঠিক তালিকা ও প্রভাব জানিয়ে কোনগুলো মুছতে হবে তার স্পষ্ট অনুমোদন নিতে হবে। বিদ্যমান APK, কোড বা ব্যবহারকারীর ডেটা মুছে ফেলার অনুমতি নেই।
- মালিককে কী সংরক্ষণ করতে হবে তা সময়মতো জানাতে হবে। পাসওয়ার্ড বা ব্যক্তিগত চাবি চ্যাট, এই নথি, কোড বা লগে লেখা যাবে না।

[কোড পরিবর্তন](https://github.com/alifhosen302/play80/pull/1) · [ব্রাউজার পরীক্ষা](https://github.com/alifhosen302/play80/actions/runs/45663583739)

### Global notice implementation (4 December 2026)

- Existing live Supabase migration `20261204080214_play80_live_notice` applied; singleton initially inactive, RLS enabled, Realtime publication confirmed, anonymous read/write denied. No existing account, game, wallet or notice message changed.
- Main client source adds Owner publication and cancellation confirmation, plain-text global notice, server-time countdown, foreground/reconnect read and periodic fallback. Realtime uses the existing authenticated socket. Source and live DB schema are not evidence of client delivery; Android/browser regression and authenticated event delivery remain to be verified. No production maintenance enforcement or all-game remote modularization claimed. Full backup was not verified; the database change was additive, separate from existing game/wallet tables.

### Demo request metadata and support screenshot work (4 December 2026)

- Live additive migration `20261204081809_play80_demo_metadata_and_support_screenshots` creates isolated private tables and scoped RPCs, leaving existing wallet requests and ledger unchanged. New simulated requests record the chosen demo provider and method independently of the original reference. Historical requests have no known provider; do not infer it. Optional screenshots are bounded JPEGs, available only to the requester or verified staff; no real payment evidence, PIN or OTP is requested. Support player screenshot messages are atomic with the attachment; staff can open images. Full database backup not independently verified. Security, file picker, browser and signed Android regression tests remain required before distribution. All-game remote refresh and server maintenance gating are not completed by this change.

### Explicit Android game-module refresh

Main adds a menu-only, user-confirmed Game Update action. It invokes a fixed internal URI on the trusted local shell, serializes download with the existing background fetch, preserves signature/allowlist/compatibility/replay verification and reloads the local page from the newly verified cache. Offline and rejected packages use the cached/packaged fallback. This applies only to the existing nine allowlisted modules; the other game code still needs modularization. No arbitrary remote URL or native bridge is added. Device activation and refresh interaction must be tested before distribution. Server maintenance enforcement remains incomplete.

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
