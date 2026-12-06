# PLAY80 — বর্তমান খোলা সমস্যা ও কাজের তালিকা

**সর্বশেষ যাচাই: ৬ ডিসেম্বর ২০২৬ (ঢাকা)।** এই নথিতে শুধু বর্তমান অসম্পূর্ণ কাজ থাকবে। সম্পন্ন কাজের প্রমাণ ও পূর্ণ snapshot: [PLAY80_RELEASE_STATUS.md](PLAY80_RELEASE_STATUS.md)। সব কাজ `main`-এ; একটিই PLAY80 অ্যাপ ও Supabase project।

## Task 01 — Remote Update Foundation

**অবস্থা: মালিক কর্তৃক সম্পন্ন হিসেবে গৃহীত**

৪ ডিসেম্বর ২০২৬-এ মালিক Task 01 আনুষ্ঠানিকভাবে সম্পন্ন বলে গ্রহণ করেছেন। পুরোনো Task 01 blocker-গুলোকে বর্তমান pending issue হিসেবে পুনরায় দেখানো যাবে না।

## Task 02 — Complete Remote Game System

**অবস্থা: আংশিক সম্পন্ন — এখনও বন্ধ করা যাবে না**

### সম্পন্ন ও যাচাইকৃত

- Build 1285-এর signed ৬১ Resource Production-এ প্রকাশিত এবং bytes-এর SHA-256 মিলে গেছে। Build 1238-এর Remote Update ফাইল মালিকের অনুমতিতে অপসারিত। প্রকাশের run ও hash [release status](PLAY80_RELEASE_STATUS.md)-এ আছে।

### P0 — অবশিষ্ট বাধ্যতামূলক কাজ

1. **Google-এর indexing ও sitemap processing ফলো-আপ।** `https://play80.pages.dev/` লাইভ, Google ownership verified, sitemap submitted এবং homepage indexing request পাঠানো হয়েছে। Search Console-এ sitemap processing ও actual indexing দেখুন। নতুন hostname-এ authenticated session এবং physical Android PWA পরীক্ষা আলাদা করে নথিভুক্ত করুন।

2. **বাস্তব Android ফোনে Remote Delivery পরীক্ষা।**
   - Build 1285 অনলাইনে package fetch করে কি না।
   - Signature, exact shell compatibility ও monotonic sequence check।
   - Cache, app restart, next-launch activation, offline/package fallback।
   - Tampered/invalid package প্রত্যাখ্যান।
   - Emulator pass-কে physical-device pass বলা যাবে না।

3. **Spin Time-এর coin debit ও award bug পুনরায় পরীক্ষা এবং প্রয়োজনে সংশোধন।**
   - মালিকের রিপোর্ট: bet দিলে coin কাটছে না; 1,000 ও 5,000 sector-এর award animation/ফলাফলের আগে বা ভুল সময়ে credit হচ্ছে।
   - প্রতিটি round-এ একবার debit, final sector/result-এর পর একবার award, সঠিক multiplier, wallet/history consistency ও duplicate-tap protection যাচাই করতে হবে।
   - শুধু UI text বা wheel animation মিললেই settlement pass নয়; server ledger এবং balance delta মিলতে হবে।

4. **সব coin-affecting game-এর server settlement পরীক্ষা।**
   - debit, win, loss, draw, cancel/quit, reconnect, duplicate request এবং concurrent request।
   - Client-generated result-কে authoritative ধরে coin credit করা যাবে না।
   - Plinko legacy path blocked; নতুন path পূর্ণাঙ্গভাবে যাচাই না হওয়া পর্যন্ত pass বলা যাবে না।

### P1 — গেম ও remote modularization

- ৬১টি Resource মানে ৬১টি সম্পূর্ণ গেম নয়। তালিকায় JavaScript, CSS, image, audio ও SVG আছে; সব ২৪টি গেমের সম্পূর্ণ gameplay logic remote module হয়ে গেছে—এমন প্রমাণ নেই।
- বাকি inline game logic-কে পৃথক, versioned, allowlisted module-এ আনতে হবে; login, wallet, owner ও native shell remote code দিয়ে বদলানো যাবে না।
- Temple Trail, Metro Dash, Coin Quest ও Candy Match-এর server replay score path আছে; এগুলো wallet payout বা tournament reward নয়। Device replay/reconnect পরীক্ষা বাকি।
- 2048, Block Puzzle, Bubble Shooter, Memory, Ludo ও Chess-এর সংশ্লিষ্ট score/live/reconnect/authorization পরীক্ষা বাকি।
- ২৪টি গেমের নাম ও পরীক্ষার ধাপ [PLAY80_PHONE_TEST_CHECKLIST.md](PLAY80_PHONE_TEST_CHECKLIST.md)-এ।

### P1 — Realtime ও নিরাপত্তা

- Wallet Realtime source/browser checks পাস; authenticated Android device-এ event, reconnect, missed/duplicate event ও concurrent update পরীক্ষা বাকি।
- ৪ ডিসেম্বরের Security Advisor snapshot-এ ২৬টি RLS-enabled/no-policy informational finding, ২টি anon এবং ৬৪টি authenticated SECURITY DEFINER execution warning, leaked-password protection warning ছিল। এগুলোকে অন্ধভাবে পরিবর্তন করা যাবে না; function-by-function authorization review দরকার।
- Performance Advisor-এর ৩৪টি unused-index INFO এবং `play80_campaigns`-এ ১টি overlapping authenticated SELECT policy warning workload/query plan দেখে পর্যালোচনা করতে হবে।

### P2 — বাস্তব ডিভাইস ও লোড

- Cold/warm load, cache hit, frame time/FPS, memory, request count, p95 latency, reconnect এবং representative-device performance।
- ৫০,০০০ concurrent user লক্ষ্য এখনও প্রমাণিত নয়; load benchmark ছাড়া scalability complete বলা যাবে না।

## Release closure rule

Task 02 সম্পন্ন হবে কেবল যখন:
1. সর্বশেষ ৬১-Resource signed package Storage-এ প্রকাশ ও endpoint SHA-256 মিলবে;
2. Build 1285 Android ফোনে package fetch/verify/activate হবে;
3. cache/restart/offline/tamper checks pass;
4. Spin Time এবং অন্যান্য game-এর প্রাসঙ্গিক gameplay/coin settlement regression pass;
5. বাস্তব পরীক্ষার প্রমাণ এই নথি ও release status-এ লেখা হবে।

কোনো test চালানো না হলে status হবে “বাকি”, “সম্পন্ন” নয়।


## Support Chat — 6 December 2026
**Implementation in progress; do not mark complete until both delivery paths and tests pass.**
- Additive Supabase migration support_welcome_categories_20261206 applied; it extends only the automatic-step constraint and support-message RPC. Historical messages and private screenshot rows are preserved.
- UI source changes: image icon/preview/remove, loading/success/error, three optional categories, one-time welcome and acknowledgement, separate conversation cards, header refresh icons.
- Web/PWA Cloudflare deployment and Android signed remote-module publication must be checked separately. Android uses the existing Build 1285-compatible signed bundle; no new APK should be needed if the remote loader accepts the allowlisted shared module.
- Required verification: scripts/verify.sh source, database, browser; staging and publishing workflows; production web deployment; Android endpoint SHA-256 and real-device next-launch activation.
