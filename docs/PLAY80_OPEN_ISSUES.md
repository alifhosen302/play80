# PLAY80 — বর্তমান খোলা সমস্যা ও কাজের তালিকা

**সর্বশেষ যাচাই: ৫ ডিসেম্বর ২০২৬ (ঢাকা)।** এই নথিতে শুধু বর্তমান অসম্পূর্ণ কাজ থাকবে। সম্পন্ন কাজের প্রমাণ ও পূর্ণ snapshot: [PLAY80_RELEASE_STATUS.md](PLAY80_RELEASE_STATUS.md)। সব কাজ `main`-এ; একটিই PLAY80 অ্যাপ ও Supabase project।

## Task 01 — Remote Update Foundation

**অবস্থা: মালিক কর্তৃক সম্পন্ন হিসেবে গৃহীত**

৪ ডিসেম্বর ২০২৬-এ মালিক Task 01 আনুষ্ঠানিকভাবে সম্পন্ন বলে গ্রহণ করেছেন। পুরোনো Task 01 blocker-গুলোকে বর্তমান pending issue হিসেবে পুনরায় দেখানো যাবে না।

## Task 02 — Complete Remote Game System

**অবস্থা: আংশিক সম্পন্ন — এখনও বন্ধ করা যাবে না**

### সম্পন্ন ও যাচাইকৃত
- Production Edge Function `play80-game-bundle` ACTIVE v5।
- Build 1238-এর জন্য version-specific endpoint ও exact Storage path নির্বাচন।
- GET-only, API-key, shell-version validation; missing/malformed/unknown version ও wrong method rejection।
- ৬১টি allowlisted Resource-এর signed package staging; permanent certificate self-verification সফল।
- Source checks সফল; publisher-only commits-এ APK workflow skipped।
- Android emulator install/upgrade baseline সফল।

### P0 — অবশিষ্ট বাধ্যতামূলক কাজ

1. **সর্বশেষ signed package Storage-এ publish করা।**
   - Source staging run: [47479308562](https://github.com/alifhosen302/play80/actions/runs/47479308562)
   - Artifact: `PLAY80-remote-modules`, ID `15914683271`
   - Package SHA-256: `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`
   - Target: private bucket `play80-game-bundles`, `releases/production-1238.p8b`
   - Endpoint verification run [47478718317](https://github.com/alifhosen302/play80/actions/runs/47478718317) বর্তমান Storage object-এর sequence `474732777770` এবং SHA-256 `cc51c0172dbeeccc4e2caa4f719c8349dd773d4ca34efb9bf39b745908dbd1a7` নিশ্চিত করেছে। সর্বশেষ Artifact-এর sequence `474793085620`, SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`; তাই বর্তমান object পুরোনো, যদিও সেটি valid signed package।
   - নতুন Staging run `47479308562` সফল; Artifact ID `15914683271`, package SHA-256 `cc879bf99b4193fc43da9899ce6cdc50ae38bb6b9cbcc9d76fe13869eee0e65e`। স্বয়ংক্রিয় Publisher run `47479439141` ব্যর্থ হয়েছে কারণ `PLAY80_SUPABASE_STORAGE_ADMIN_KEY` secret খালি/অনুপস্থিত। Secret যোগ করার পর এই Publisher run-এর failed job re-run করতে হবে; এটি ওই Artifact-ই ডাউনলোড করবে। ভবিষ্যৎ staging run স্বয়ংক্রিয়ভাবে publish হবে।
   - Publish সফল বলা যাবে কেবল Production endpoint থেকে ফেরত পাওয়া bytes-এর SHA-256 Artifact-এর সঙ্গে হুবহু মিলে গেলে।

2. **বাস্তব Android ফোনে Remote Delivery পরীক্ষা।**
   - Build 1238 অনলাইনে package fetch করে কি না।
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
2. Build 1238 Android ফোনে package fetch/verify/activate হবে;
3. cache/restart/offline/tamper checks pass;
4. Spin Time এবং অন্যান্য game-এর প্রাসঙ্গিক gameplay/coin settlement regression pass;
5. বাস্তব পরীক্ষার প্রমাণ এই নথি ও release status-এ লেখা হবে।

কোনো test চালানো না হলে status হবে “বাকি”, “সম্পন্ন” নয়।
