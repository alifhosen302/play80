# PLAY80 প্রকাশের কাজের হিসাব

## বর্তমান যাচাইকৃত অবস্থা — ৪ ডিসেম্বর ২০২৬ (ঢাকা)

এই অংশই বর্তমান snapshot। নিচের পুরোনো বিল্ড রেকর্ডগুলো ইতিহাস; নতুন কাজের পরে শুধু এই snapshot হালনাগাদ করতে হবে। খোলা কাজের অগ্রাধিকারভিত্তিক তালিকা: [PLAY80_OPEN_ISSUES.md](PLAY80_OPEN_ISSUES.md)।

| ক্ষেত্র | বর্তমান অবস্থা |
|---|---|
| Repository / branch | `alifhosen302/play80`, একমাত্র main; নতুন branch নেই |
| Supabase | `suhpmjqrcqkzaslptpca`, Free plan; database size approximately 40 MB |
| Performance Advisor | missing FK indexes 0, duplicate indexes 0, RLS initplan warnings 0; 34 unused-index INFO notices, 1 overlapping campaign SELECT warning |
| Storage | private `play80-game-bundles`; `releases/current.p8b` uploaded, object size 29,286 bytes verified; HTTP content hash verified; Android device fetch still unverified |
| Edge Functions | 5 active including new `play80-game-bundle` v1; fixed read-only delivery of `releases/current.p8b`; HTTP GET/hash/ETag and method/key rejection passed; Android delivery remains unverified |
| Realtime | wallet publication + authenticated client listener in main; source/browser checks passed; live authenticated event delivery not separately verified |
| Game catalog | 21 rows, 16 enabled. Five disabled: blockpuzzle, bubbles, game2048, match3, sudoku. Catalog rows are not equivalent to complete or online games. |
| Remote module code | Nine game/skill modules, signed envelope verifier, exact shell compatibility, replay guard, cache, packaged fallback and Android integration in main. Pilot only; inline games not yet migrated. |
| Storage upload/activation | Uploaded; private bucket contains `releases/current.p8b` (29,286 bytes). HTTP delivery and exact content hash verified in run 47283706305; device activation remains unverified. Verified downloadable `current.p8b` package: 29,286 bytes, SHA-256 `32e90cda1de73975261574a15528f06c8f356936b46035a34899462ad1da0c16`; ZIP contains nine allowlisted JavaScript modules and metadata only, not the full image/audio/game asset library. |
| Distribution APK | Existing single release asset still build 60 digest `8922c680427f43e3d826a48db17319673907868259733f858327cc2b12175232`, 4,882,126 bytes. [Existing release](https://github.com/alifhosen302/play80/releases/tag/qa-v5.2-unified-login-20261125). Do not claim new publication. |

### Verified code and database changes

- Referral link temporarily paused: migration `20261204063933_play80_pause_referral_links_and_attribution` applied; backend returns null referral code and ignores new signup referral attribution, daily rewards and existing claims preserved. Main UI removes visible URL, copy/share, signup referral input; label retained. Existing APK may still show empty controls until an updated shell is installed. Source tests passed on commit `69cc7dda3f7f70c97e8a9b714b40077a4712dbe3`; mobile-browser run 47283316928 passed after updating obsolete assertion; device/release checks for revised UI pending. Generic APK download and game-room invites unchanged.

- Live migrations `20261203192743_play80_fk_indexes_and_rls_initplan` (27 valid indexes), `20261203193548_play80_remove_two_verified_duplicate_indexes` (both redundant indexes removed, retained uniqueness verified), and `20261203194254_play80_rls_canonical_jwt_initplan` (six equivalent policy expressions, seven synthetic JWT equivalence checks passed). Exact inverse SQL in [performance record](PERFORMANCE_CHANGE_20261204.md). No additional player data changed; no full backup independently verified. Unused index notices do not justify deletion. Campaign owner/current SELECT policies intentionally differ; do not remove without equivalent authorization tests.
- Current Security Advisor: 26 RLS-enabled/no-policy informational findings, 2 anon and 64 authenticated SECURITY DEFINER execution warnings, and 1 leaked-password protection warning. Private-schema no-policy findings require access-path review, not automatic policy creation. Current Performance Advisor: 34 unused-index informational notices and 1 overlapping `play80_campaigns` authenticated SELECT policy warning. Unused indexes are not safe to drop without workload/query-plan review. Two anon functions were inspected as public tournament summary/leaderboard readers. The other warnings require individual authorization review; do not claim a full security audit or revoke RPC privileges indiscriminately.
- Read-only sample query execution times: active catalog 6.177 ms, wallet lookup 0.756 ms, wallet history (25 rows) 6.309 ms. These are single database execution measurements, not network latency, device FPS, concurrency benchmarks or proof of improvement.
- Legacy defective Plinko RPC blocked; newer timed-table path not fully validated. Prior individual virtual-wallet correction and support notice remain auditable; Individual virtual-wallet turnover reconciliation, pending-request release and support notice were subsequently completed and audited; global settlement and guard remain unverified.
- Both authorized obsolete instruction files removed from main; Git historical recovery at `b070db025da2864e0718c8142bc1c4485b57e4a7`. Current AGENTS.md, README.md, DEVELOPMENT.md and approved design references retained.
- Remote module integration commits `60d1c2e874ea4eea9a6f84c629639a2b047bc4e0` and `a78c8f1fa10e44559e33947d8966e7688b54663a`. First signing pipeline caught a Java signer compilation error; corrected and added signer compilation to source checks. [Source/database run 47189423694](https://github.com/alifhosen302/play80/actions/runs/47189423694) passed, including 17 signed verifier tests and 74,797 bytes expanded payload. [Mobile browser run 47189423434](https://github.com/alifhosen302/play80/actions/runs/47189423434) passed. [Signed APK and Android run 47189423375](https://github.com/alifhosen302/play80/actions/runs/47189423375): permanent signing, Android 14 clean install and in-place upgrade, and all nine virtual module requests passed. Candidate versionCode 1194; private artifacts PLAY80 (15767347184) and PLAY80-remote-modules (15768355957) available. Signed envelope checked against the permanent certificate. Public release replacement deliberately skipped; actual remote delivery remains unverified.

- [Asset inventory](PLAY80_ASSET_INVENTORY.md): 48 source assets, 5,038,804 bytes; nine eligible JS modules. Source inventory is not remote deployment. Pilot exact-shell 1194 only; new APK requires a matching signed envelope. No new APK published. Legacy Plinko guard present; zero legacy Plinko rounds recorded after guard installation; newer path not fully audited.

### Latest pre-delivery verification

- Commit `aefe47f75c9e4b104bb301315131b7ba730c3144`: remote refresh retry interval is scoped to installed shell version; five new retry lifecycle assertions and an APK-content referral absence assertion added. Build [47284732669](https://github.com/alifhosen302/play80/actions/runs/47284732669) triggered; completion and artifacts not yet verified at this snapshot. No release replaced.
- Live read-only integrity checks: invalid wallet ranges 0, duplicate non-null operation-key groups 0, pending simulated-debit hold mismatches 0, invalid turnover ranges 0. These are snapshot invariants, not proof of correct historical game settlement or concurrent behavior.
- Global withdrawal guard remains disabled; do not enable wagering-based restrictions on actual funds or release unverified settlement changes. No wallet, request, turnover or game odds changed in this session. Full database backup not verified. Preserve lawful claims and impartial outcomes.

### Remaining release gates

1. Candidate 1194 passed the signed build and Android install/upgrade/fallback checks. Retain it for end-to-end remote delivery testing; do not confuse the private artifact with a published release.
2. Owner uploaded `releases/current.p8b`; live object path and size verified. HTTP exact content hash, key/method rejection and ETag 304 passed in run 47283706305. Actual signed device fetch/cache activation remains to be verified.
3. Verify signed remote load on Android, tamper rejection, cache/restart/offline fallback and game-specific behavior, then publish only the single same-signer APK under the existing release. Future compatible module updates use the remote-only staging workflow without an APK build.
4. Modularize remaining inline games without touching login/wallet/owner; test each server-authoritative virtual gameplay path, live scores, real device frame time/network latency, rollback and full release gates. No blanket activation or unverified speed claim.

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
