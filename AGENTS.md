# PLAY80 — স্থায়ী Development Guidelines

**Owner-approved policy — updated 6 December 2026.** Applies to all future work in this repository. Later explicitly approved instructions supersede conflicting historical instructions. This document records authorized scope; it does not grant permission for unrelated, destructive, paid or unverified production changes.

## মূল নির্দেশনা (মালিকের অনুমোদিত)

১. বর্তমান অ্যাপের কার্যকর ফাংশন, ডিজাইন, বৈধ ব্যবসায়িক নিয়ম, হিসাব, ডাটাবেজ এবং ইউজার ফ্লো অক্ষত রাখতে হবে।

২. Android ও প্রকাশিত Web/PWA একই PLAY80, একই main কোডবেস ও Supabase backend ব্যবহার করবে।

৩. এখন কোনো বিজ্ঞাপন সংযুক্ত করা যাবে না।

৪. বর্তমান Framework, GitHub Repository এবং Supabase Project অপ্রয়োজনীয়ভাবে পরিবর্তন করা যাবে না।

৫. Android ও Web/PWA-এর Authentication, Database, Game API ও Wallet একই এবং Supabase-নিয়ন্ত্রিত হবে।

৬. ভবিষ্যতে ৫০,০০০ বা তার বেশি Concurrent User পরিচালনার লক্ষ্য মাথায় রেখে সম্প্রসারণযোগ্য Architecture অনুসরণ করতে হবে। এখনই অপ্রয়োজনীয় জটিল অবকাঠামো তৈরি করা যাবে না।

৭. বর্তমান কার্যকর কোড অপ্রয়োজনীয়ভাবে Rewrite বা Refactor করা যাবে না।

৮. পরিবর্তনের ফলে পুরোনো ফাংশন নষ্ট হওয়ার ঝুঁকি থাকলে আগে মালিককে জানাতে হবে এবং তাঁর অনুমোদন নিতে হবে।

৯. Database Reset, Data Delete, Destructive Migration অথবা অননুমোদিত পুরোনো ইউজার তথ্য পরিবর্তন করা যাবে না। প্রমাণভিত্তিক, নির্দিষ্ট মালিক-অনুমোদিত virtual-wallet correction কেবল audit history ও বৈধ বোনাস অক্ষত রেখে করা যাবে।

১০. গুরুত্বপূর্ণ পরিবর্তনের আগে নিরাপদ rollback নথিভুক্ত করুন। এই রিলিজ পর্যায়ে নতুন database backup-এর শর্ত মালিক মওকুফ করেছেন।

১১. প্রতিটি কার্যকর পরিবর্তনের পর Regression Testing করে নিশ্চিত করতে হবে যে পুরোনো ফাংশন আগের মতো কাজ করছে।

১২. Web/PWA, SEO ও ফ্রি PLAY80-নামের ঠিকানা অনুমোদিত। Paid hosting, domain বা ads-এর জন্য আলাদা অনুমোদন দরকার।

১৩. বর্তমানে কোনো পেইড সার্ভিস চালু করা যাবে না।

১৪. প্রধান অগ্রাধিকার: বর্তমান Android অ্যাপের সমস্ত বৈধ ফিচার সম্পূর্ণ করা এবং নিরাপদ, স্থিতিশীল, নির্ভুল Final APK তৈরি করা।

১৫. ভবিষ্যতের অবকাঠামো প্রস্তুতির নামে বর্তমান অ্যাপের কোনো কার্যকর ফাংশন পরিবর্তন, বাদ বা নষ্ট করা যাবে না।

১৬. Android remote delivery, Web/PWA, Supabase ও GitHub main একসঙ্গে বিবেচনা করে প্রযোজ্য deployment ও যাচাই শেষ করুন।

১৭. নতুন hostname লাইভ যাচাইয়ের পর canonical, sitemap, PWA, APK banner এবং Search Console property সমন্বয় করুন।

## পরের চ্যাট ও সমন্বিত প্রকাশ

- নতুন চ্যাটে কাজ শুরুর আগে main-এর [README](README.md), [বর্তমান রিলিজ](docs/PLAY80_RELEASE_STATUS.md) এবং [খোলা কাজ](docs/PLAY80_OPEN_ISSUES.md) পড়ুন। আগের চ্যাটের স্মৃতির বদলে বর্তমান লাইভ প্রমাণ ব্যবহার করুন।
- Backend/API বদলালে আগে existing Supabase-এ compatible migration ও regression যাচাই করুন। তারপর একই main source থেকে বদল প্রযোজ্য হলে Android Remote Update বা APK এবং Web/PWA প্রকাশ করুন। Active round-এর নিয়ম মাঝপথে বদলাবেন না।
- প্রতিটি কাজের জন্য GitHub commit, Supabase status, প্রযোজ্য APK/remote SHA-256 ও web deploy এবং বাকি পরীক্ষার ফল নথিভুক্ত করুন।

## প্রয়োগ ও release gates

- Repository: `alifhosen302/play80`; branch: `main`; existing Supabase project: `suhpmjqrcqkzaslptpca`. Keep this project separate from Hossain Group. Preserve the current Android application ID and signing identity.
- Preserve approved Deposit and Withdraw page layout and user flow. Existing PLAY80 demo-only, nonredeemable-point boundary remains in force; do not introduce real-money payments, cash redemption or unlawful functionality.
- Before a consequential change, record the known-good commit, schema/deployment version and appropriate recovery point. Never claim a backup exists without evidence; if backup or recovery cannot be verified, disclose the blocker before proceeding. No secrets or personal records in Git.
- Prefer focused backward-compatible changes. Assess affected consumers and schema/API compatibility; seek approval before risking existing features. No destructive schema or historical data changes.
- For functional changes use the existing verification workflow: source checks, database fixture tests, mobile browser regression tests and signed Android installation/upgrade tests as appropriate. Record results and unresolved issues. Do not declare final release readiness based on partial tests. Publish/replace distribution APK only with required owner approval.
- For documentation-only changes, verify the diff contains only documentation; do not trigger an APK build or database deployment merely to record policy.
- Future infrastructure: [Roadmap](docs/FUTURE_PLATFORM_ROADMAP.md). Existing [development guide](docs/DEVELOPMENT.md) provides implementation context; dated descriptions there are historical, not authority to override this policy or later verified owner decisions.

## মালিকের স্থায়ী আপডেট ও ডেলিভারি নির্দেশনা

একটি PLAY80 অ্যাপ, একটি মূল কোডবেস এবং একই রিপোজিটরির main শাখা ব্যবহার করতে হবে। সংশোধন, নতুন ফিচার ও রিলিজ এই অ্যাপেই হবে। পরবর্তী সেশনে কাজ শুরুর আগে এই নির্দেশনা পড়তে হবে। আগে অনুমোদিত একই কাজের জন্য বারবার অনুমতি চাওয়া যাবে না।

Compatible game resource পরিবর্তনে স্বাক্ষরিত Remote Update প্রকাশ করুন, Production endpoint থেকে নিয়ে SHA-256 মিলান। Native/shell বা bundled Android পরিবর্তনে আগের app ID, স্থায়ী signing key ও বাড়তি versionCode দিয়ে APK প্রকাশ করুন এবং clean install ও upgrade যাচাই করুন। আপডেট safe launch-এ স্বয়ংক্রিয় হবে। ম্যানুয়াল Game Update বাটন থাকবে না।


## চূড়ান্ত ডিজাইন ও বাধ্যতামূলক রেফারেন্স নীতি (১ ডিসেম্বর ২০২৬)

- PLAY80-এর যেকোনো ডিজাইন, UI সংশোধন, কোডিং বা রিলিজ কাজ শুরুর আগে AGENTS.md এবং সংশ্লিষ্ট সর্বশেষ মালিক-অনুমোদিত Final Design (ছবি, স্পেসিফিকেশন, সংস্করণ ও ফাইলের অবস্থান) PLAY80-এর ফোল্ডার অথবা ChatGPT Library থেকে খুঁজে খুলে দেখতে হবে। শুধু নাম বা পুরোনো চ্যাটের সারাংশ যথেষ্ট নয়। রেফারেন্স অনুপলব্ধ হলে সেটি স্পষ্টভাবে জানাতে হবে; অনুমান করে চূড়ান্ত ডিজাইন পাল্টানো যাবে না।
- নতুন ডিজাইন প্রথমে Draft হিসেবে দেখাতে হবে। মালিকের স্পষ্ট “হ্যাঁ” পাওয়ার পরই Final হিসেবে নির্দিষ্ট PLAY80 ফোল্ডার/Library-তে সংরক্ষণ করতে হবে। প্রতিটি ডিজাইনের সংশ্লিষ্ট স্ক্রিন/উপাদান, অনুমোদনের তারিখ, সংস্করণ এবং সঠিক ফাইলের অবস্থান নথিভুক্ত করতে হবে।
- একই স্ক্রিন বা উপাদানের জন্য একটিমাত্র সক্রিয় Final Design থাকবে। একই জিনিসের নতুন ডিজাইন অনুমোদিত ও সফলভাবে সংরক্ষিত হলে সেটিই পুরোনো Final-এর স্থলাভিষিক্ত হবে। পুরোনো ডিজাইন আর সক্রিয় রেফারেন্স হিসেবে ব্যবহার করা যাবে না।
- নতুন ডিজাইন অনুমোদনের আগে প্রতিস্থাপিত পুরোনো ফাইলগুলোর সুনির্দিষ্ট নাম ও অবস্থান দেখাতে হবে। মালিকের “হ্যাঁ” যদি নতুন ডিজাইন ও ওই নির্দিষ্ট তালিকার অপসারণ উভয়ই অন্তর্ভুক্ত করে, নতুন ফাইল সংরক্ষণ ও যাচাই করার পর তালিকাভুক্ত পুরোনো ডিজাইন ফাইল সরাতে হবে। শুধু ডিজাইনের অনুমোদন পাওয়া গেলে পুরোনো ফাইল মোছার জন্য নির্দিষ্ট তালিকাসহ পৃথক অনুমোদন নিতে হবে। অন্য স্ক্রিনের ডিজাইন, সোর্স কোড, Git ইতিহাস, APK, ডাটাবেজ বা ইউজারের তথ্য এই নিয়মে মোছা যাবে না।
- সব ভবিষ্যৎ ChatGPT, Work, Codex ও অন্যান্য ডেভেলপমেন্ট সেশনে এই নীতি অনুসরণ করতে হবে। সংশ্লিষ্ট চূড়ান্ত রেফারেন্সের সঙ্গে বাস্তব UI মিলিয়ে পরীক্ষা করতে হবে। কোনো সেশনের Library অ্যাক্সেস না থাকলে অনুমোদিত রেফারেন্সের ফাইল বা অবস্থান সরবরাহ করতে হবে।

## একমাত্র main শাখা — মালিকের নির্দেশ (২ ডিসেম্বর ২০২৬)

- সমস্ত নতুন উন্নয়ন, বাগ সংশোধন, টেস্ট ও APK বিল্ডের একমাত্র সক্রিয় শাখা `main`। নতুন আলাদা development/fix/release branch বা আলাদা কোডবেস তৈরি করা যাবে না। পরীক্ষার জন্য অস্থায়ী local working tree ও isolated fixtures ব্যবহার করা যাবে; Git ইতিহাস অক্ষত রাখবে।
- পরিবর্তনের সার্ভার অংশ প্রয়োজন হলে একই PLAY80 Supabase প্রকল্পে বিদ্যমান migration history, recovery point, RLS ও API compatibility যাচাই করে প্রয়োগ এবং পরীক্ষা করতে হবে। কেবল UI পরিবর্তনের জন্য অপ্রয়োজনীয় SQL/ডাটাবেজ পরিবর্তন নয়। Hossain Group বা অন্য প্রকল্প স্পর্শ করা যাবে না।
- main-এর সোর্স, লাইভ Supabase schema/function ও signed APK-এর সামঞ্জস্য যাচাই ছাড়া প্রকাশ করা যাবে না। একই app ID, signing certificate এবং ক্রমবর্ধমান versionCode বজায় রাখতে হবে। পুরোনো branch বা অন্য কোনো ফাইল মোছার আগে নির্দিষ্ট তালিকা অনুযায়ী মালিকের অনুমতি লাগবে।

## একক PLAY80 অ্যাপ ও পরীক্ষার চক্র — মালিকের চূড়ান্ত নির্দেশ

- ফোনের launcher/app label এবং GitHub release title ঠিক `PLAY80`; বিতরণযোগ্য ফাইল ঠিক `PLAY80.apk`। নামের সঙ্গে GitHub, QA, Demo, Test, V1/V2 বা অন্য suffix যোগ করা যাবে না। অভ্যন্তরীণ versionCode বাড়বে; বর্তমান Android package ID ও স্থায়ী signing certificate বদলানো যাবে না।
- একমাত্র main শাখায় সব পরিবর্তন হবে। আলাদা শাখা বা বিতরণযোগ্য অ্যাপ ভেরিয়েন্ট তৈরি করা যাবে না। একই main থেকে পরীক্ষা করে একটিমাত্র স্বাক্ষরিত APK প্রকাশ করতে হবে। মালিক সেটি ইনস্টল করে পরীক্ষা করবেন; তাঁর জানানো বাগ আবার main-এ সংশোধন করে একই অ্যাপের in-place update দিতে হবে।
- পুরোনো ৩১টি শাখা অপসারণে মালিক সম্মতি দিয়েছেন, শর্ত: কার্যকর/প্রয়োজনীয় পরিবর্তন main-এ সংরক্ষণ ও যাচাই করার পরেই branch ref সরানো। পুরোনো কোড অন্ধভাবে merge করে নতুন সংশোধন নষ্ট করা যাবে না; Git commit history, user data, release signing key ও অন্য প্রকল্প অক্ষত থাকবে।
- অভ্যন্তরীণ automated tests থাকবে, কিন্তু আলাদা test APK মালিককে বিতরণ করা হবে না। একবার বানানো ও যাচাই করা signed APK-ই প্রকাশ করতে হবে।


## সার্ভার-নির্ভর গেম ও ভবিষ্যৎ সেশনের বাধ্যতামূলক নীতি — ৪ ডিসেম্বর ২০২৬

- PLAY80 একটি দীর্ঘমেয়াদি, উচ্চ-গুরুত্বের প্রকল্প। কোনো নতুন ChatGPT, Work, Codex বা coding session-এ পরিবর্তনের আগে এই AGENTS.md, docs/DEVELOPMENT.md, docs/PLAY80_RELEASE_STATUS.md এবং সংশ্লিষ্ট সর্বশেষ অনুমোদিত design reference পড়তে হবে। প্রয়োজন হলে সর্বশেষ main commit, live Supabase schema/RPC/Edge Functions/Storage/Realtime এবং বিতরণ করা signed APK-এর প্রকৃত অবস্থা read-only যাচাই করতে হবে। পুরোনো কথোপকথনের দাবি বা অসম্পূর্ণ test result-কে বর্তমান সত্য হিসেবে ধরা যাবে না।
- অনুমোদিত নতুন architecture: Android shell + versioned remote web-game modules; Supabase Database/RPC এবং প্রয়োজনমতো Edge Functions authoritative rules, game state, validated outcomes ও nonredeemable demo wallet settlement পরিচালনা করবে। Supabase Storage-এ versioned immutable UI/assets রাখা হবে; শুধু trusted HTTPS origin থেকে verified manifest/hash অনুযায়ী লোড হবে। অনুমোদিত Web/PWA একই backend ও game contracts ব্যবহার করবে। Real-money functionality ও অনুমোদনহীন paid service যোগ করা যাবে না।
- Game logo থেকে সংশ্লিষ্ট approved remote game module খোলার ব্যবস্থা করতে হবে। প্রতিটি game's identifier, UI version, API compatibility, enabled/maintenance status ও tested rollback version catalog/manifest-এ রাখতে হবে। নতুন রাউন্ডে নতুন compatible rules version ব্যবহার; চলমান রাউন্ড পূর্বনির্ধারিত version-এ শেষ হবে। অপরীক্ষিত module সক্রিয় নয়। APK-তে privileged native bridge দিয়ে arbitrary remote code চালানো যাবে না; secret/service-role keys কখনো client-এ নয়।
- Supabase wallet-ই একমাত্র authoritative balance; user-specific RLS, authenticated REST reconciliation, Realtime updates, reconnect/foreground refresh, transaction idempotency ও audit history বাধ্যতামূলক। Offline/invalid session-এ wallet-based round fail closed। No client-generated authoritative outcomes, no concealed manipulation of results, no unreviewed game-rule changes. Any balance correction requires individually verified ledger evidence, authorized scope, transparent support notice and an immutable audit record; preserve valid bonuses and legitimate transactions.
- কোনো APK প্রকাশের আগে source/database/browser/signed Android install ও in-place upgrade পরীক্ষা করতে হবে। একবার compatible online shell প্রকাশিত হলে remote modules ও server rules-এর supported update-এ APK লাগবে না; native shell/security/API compatibility পরিবর্তনে same-app APK update প্রয়োজন হতে পারে। Realtime publication alone is not a verified mobile subscription.
- প্রতিটি কাজ শেষে docs/PLAY80_RELEASE_STATUS.md বা পৃথক dated incident/deployment record-এ commit SHA, migrations/deployments, test coverage, actual blockers ও next actions লিখতে হবে। Player identifiers, passwords, session tokens, payment details বা ব্যক্তিগত support content Git-এ রাখা যাবে না। কোনো কাজ পরীক্ষা না হলে 'সম্পন্ন' ঘোষণা নয়। Memory is supplementary; repository records are authoritative and must be reopened in future sessions.

### বর্তমান অবস্থা পড়ার বাধ্যতামূলক নিয়ম

- বর্তমান deployment, database advisor, game catalog, Storage, Realtime, Edge Functions, পরীক্ষিত APK এবং অসম্পূর্ণ কাজের **একমাত্র বর্তমান snapshot** হলো [docs/PLAY80_RELEASE_STATUS.md](docs/PLAY80_RELEASE_STATUS.md)-এর প্রথম অংশ। আগের snapshot-এর তথ্য দিয়ে সেটিকে override করা যাবে না। নতুন কাজ শেষে ওই অংশ প্রতিস্থাপন করতে হবে; পুরোনো build/incident ইতিহাসকে শুধু ঐতিহাসিক রেকর্ড হিসেবে চিহ্নিত রাখতে হবে।
- Remote module delivery বর্তমানে ধাপে ধাপে: APK-তে স্থায়ী সইয়ের certificate দিয়ে যাচাই, নির্দিষ্ট module allowlist, exact shell compatibility, monotonic sequence, bounded download, private cache, bundled fallback। চলমান গেমে কোড প্রতিস্থাপন নয়; পরবর্তী app launch-এ যাচাইকৃত version ব্যবহার। লগইন, Wallet, Owner code ও native shell remote allowlist-এর বাইরে। পূর্ণ game-by-game integration যাচাইয়ের আগে কোনো module/game চালু বা প্রকাশ করা যাবে না।
- Storage bucket private থাকবে। Edge delivery শুধু নির্দিষ্ট স্বাক্ষরিত client module bundle পড়বে; কোনো user data, arbitrary object path, upload বা secret প্রকাশ নয়। নতুন key, paid service বা APK signing identity পরিবর্তন করা যাবে না।

### কার্যসম্পাদন ও রক্ষণাবেক্ষণ নীতি — ৪ ডিসেম্বর ২০২৬

- Shared modules, small bounded APIs, typed/versioned contracts, deterministic regression fixtures, lazy loading, immutable cacheable assets, and measured performance improvements are preferred to duplicated logic or wholesale rewrites. Keep animation frame work local; server requests are for state and authoritative validation, not every rendered frame. Use reconnect backoff and a bounded polling fallback. No performance claim without a measured baseline and repeatable comparison.
- Game catalog entries, client game screens and proposed game inventory are distinct counts. Reconcile by stable game ID before claiming completion; enabled does not equal tested. No unverified releases or blanket activation. Preserve the current tested APK as rollback until full gates pass. Same-app routine publication authorization does not waive those gates.

### বর্তমান Referral ও registration নীতি

- সব অ্যাকাউন্টে Referral পেজ, স্থায়ী কোড এবং copy সুবিধা প্রযোজ্য। শুধু নতুন registration-এ ৫৮ কয়েন। কোডসহ নতুন অ্যাকাউন্টের প্রথম অনুমোদিত যোগ্য ১,০০০ বা ৫,০০০ demo coin deposit-এ referrer একবার যথাক্রমে ৫০০ বা ৩,০০০ পাবে। Bonus turnover ৩×, newest-first এবং server-side। মালিক Referral history দেখতে পারবেন। ৪ ডিসেম্বরের সাময়িক Referral বন্ধের নির্দেশ superseded।
- ৭ ডিসেম্বর ২০২৬: একই profile mobile number একাধিক distinct account-এ গ্রহণযোগ্য; referral attribution confirmed unique user identity-ভিত্তিক, phone number-ভিত্তিক নয়। Case-insensitive unique username, email uniqueness, self-referral rejection ও একবারের award অপরিবর্তিত।

### Asset inventory and fair-play verification

- Before changing or packaging game assets, read [asset inventory](docs/PLAY80_ASSET_INVENTORY.md) and regenerate it from the current Git tree when asset contents change. Inventory is not proof of deployment. The uploaded pilot is restricted to shell 1194; new shell versions require separately verified compatible signed bundles.
- Preserve impartial published game rules; no hidden or player-specific outcome manipulation. Owner-approved exception (7 December 2026): Scratch Path v1 is a disclosed nonredeemable virtual-coin risk demonstration, with three scripted losses on each visit, then independent uniform star placement. The English entry rules must clearly disclose this before any coin stake. Do not extend the exception to other games without separately reviewed rules and tests.
- Separate owner-approved exception (7 December 2026): Plinko v2 uses a disclosed, server-enforced 100-accepted-stake visit cycle. Rounds 1–60: 43×0, 12×1, 5×2, 0×5; rounds 61–80: 13×0, 4×1, 3×2, 0×5; rounds 81–100: 10×0, 4×1, 2×2, 4×5. Outcome order is randomized within each stage, but the game is not fully random. A new visit token resets the cycle; an already accepted round remains recorded and settles before the next visit's first bet. The English entry Rules Panel must disclose the exact distribution, six-second betting window, reset behavior and 60% total return/40% average net loss for equal stakes. Plinko uses the main nonredeemable virtual-coin wallet; no cash value or redemption. This exception applies only to Plinko v2.
Audit legitimate and defective results separately. Do not treat real-money payments or cash redemption as demo coins; no changes to real-money withdrawal eligibility or new wagering requirements.

## Live notices and remote-update policy — 4 December 2026

- Live notice migration `20261204080214_play80_live_notice.sql` applied to the existing PLAY80 project. Authenticated users read the singleton; only Owner writes, checked by RLS and an invoker RPC. Expiry is server-timed. The notice is informational, not a server-side maintenance lock. No live announcement has been published during implementation.
- The Android shell must be installed once before clients can use new shell functionality. Signed compatible allowlisted modules only; no arbitrary remote code, no live replacement during a round. The existing pilot still stages for next launch. Refresh-time activation and remaining games require separate integration and testing. Never equate a Git push with a live deployment. Preserve wallet data and nonredeemable points; no real-money functionality.
- Release only after regression tests, security review and Android signed install/upgrade/remote activation evidence. Main is the only branch; keep historical audit records and do not delete files. See [release status](docs/PLAY80_RELEASE_STATUS.md) and `docs/DEVELOPMENT.md`.

## Online-first delivery policy — owner instruction, 4 December 2026

- Defer all 56 proposed new games. Prioritize the existing application, with one main branch and one Supabase project. Preserve accounts, history, balances and the nonredeemable virtual-points boundary. No real-money wagers or cash redemption.
- Use signed immutable releases and a compatible shell. Download and verify updates while the foreground app is in use; never replace executing modules, reload a live round, or change the terms of an existing tournament or session. Apply a verified snapshot on the next safe launch. The earlier manual menu refresh policy is superseded. Native changes still require an APK. No promise of arbitrary live interface replacement.
- Code commit 2887e688053c9aed00a415cdb87d836f59b97bac expands the signed allowlist from 9 to 12 modules (cup rendering, tournament selection UI and presentation-only module added), adds foreground polling with the existing 15-minute fetch throttle, a staged-update indicator, and avoids reloading when no new verified update exists. Login, wallet, Owner permissions, inline game logic and core HTML remain bundled. Tournament/game terms must not be altered mid-session; future configuration changes require versioned server contracts and independent fairness/compatibility tests.
- Future work: migrate remaining inline game/UI code and static assets, versioned compatible UI/asset manifests, publish and rollback workflow, per-shell compatible delivery, server maintenance gating, version-pinned tournament state, authenticated end-to-end device tests. A signed bundle for the new allowlist/shell must be published before remote activation; current Storage pilot is not compatible. No production database or balance change in this step. Do not declare all online or publish an unverified APK.


## PLAY80 support chat — owner-approved requirements (6 December 2026)
- Continue the existing support messenger; preserve every historical message and private screenshot.
- Current support UI source: assets/play80_online.js. Shared presentation: assets/play80_support_bubbles_styles.js. Android routes allowlisted resources through the signed remote-module loader.
- Keep the one-time server-stored welcome, optional Deposit / Withdrawal / Others choices, exact prompts and “অপশন বদলান” behavior documented in docs/PLAY80_SUPPORT_CHAT_IMPLEMENTATION_20261206.md.
- Support screenshots remain private and use the existing authenticated RPC/validation path. Show local preview and remove/reselect controls; warn users never to send PIN, OTP or passwords.
- Cloudflare Pages is configured to auto-deploy from main; verify the public production revision before calling it live. Android support UI must use the already-allowlisted play80_support_bubbles_styles.js remote patch for Build 1285; do not add a new allowlist item or rebuild the APK for this compatible UI-only change. The signed 61-resource shell-1285 bundle is published; real-device activation and end-to-end screenshot/agent reply remain to be verified.

- 7 December 2026: Owner approved Plinko final visual design (conversation screenshot 1000039210.jpg, gold/purple 14-row pyramid, 15 multiplier bins and existing stake panel). Preserve board geometry, colors, labels and multiplier order. Only add a six-second betting window, automatic drop, lock during drop/result, and a fresh window after settlement. No-stake rounds do not debit coins.

- 7 December 2026: First approved simulated credit of exactly 1,000 virtual coins grants 5,000 bonus, combined 6,000 and 18,000 turnover; first approved simulated credit of exactly 5,000 grants 25,000 bonus, combined 30,000 and 150,000 turnover. One first-credit bonus per account. Existing referral rewards remain 500/3,000 with 3x turnover. Guard enabled for nonredeemable demo-point removal only: fully completed items release their corresponding coins; while any item remains open, only unused released coins within available balance may be removed. With no remaining turnover, all available virtual coins are eligible subject to existing request limits and verification. No actual payments or cash redemption.

- Owner-approved Support Chat composer final layout: 7 December 2026, conversation screenshot 1000039157.jpg and subsequent approved mockup. Both Player and Owner use a left image icon, textarea filling remaining first-row width, and a second-row full-width Send button. Keep existing upload/reply handlers and permissions. Implementation: assets/play80_support_bubbles_styles.js; responsive regression: tests/test_support_legacy_patch.py. Publication and actual phone activation require separate verification.

- 7 December 2026: Avatar Dice disclosed educational risk v1, only nonredeemable virtual coins: owner approved 50 staked rounds as defined in docs/PLAY80_AVATAR_DICE_DISCLOSED_RISK_20261207.md. No real-money functionality. Preserve six-second timer, wallet authority, old accepted rounds and explicit English disclosure. No hidden or unrelated outcome changes.

- Remote-first owner instruction (8 December 2026): ordinary UI/asset changes must be delivered through the existing signed compatible Android remote modules and Web/PWA deployment; do not start a new APK for presentation changes. Reconcile the verified installed-shell baseline after any approved APK release. Preserve existing auth/wallet/Owner controls and only use the existing safe presentation hooks; distinguish source, staged, published, and device-active states.
