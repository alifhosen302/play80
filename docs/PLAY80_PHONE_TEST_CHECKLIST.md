# PLAY80 — Android ফোনে Task 02 পরীক্ষা তালিকা

**পরীক্ষার লক্ষ্য:** Build 1285, Remote Resource delivery, game controls, result integrity এবং demo-coin balance/ledger consistency যাচাই। PLAY80-এর coins non-redeemable demo currency; বাস্তব টাকা ব্যবহার বা cash redemption নেই।

## A. পরীক্ষা শুরুর আগে

- [ ] ফোনে ইনস্টল করা অ্যাপটি PLAY80, Build 1285।
- [ ] সঠিক test player account-এ login হয়েছে।
- [ ] স্থিতিশীল internet আছে।
- [ ] শুরুর Coin Balance-এর screenshot নাও।
- [ ] প্রথমে সর্বনিম্ন bet (১ বা ৫ coin) ব্যবহার করো; ছোট bet ঠিক না হওয়া পর্যন্ত ১,০০০ coin ব্যবহার কোরো না।
- [ ] একবারে একটি game test করো; চলমান round-এর মধ্যে app force-close বা refresh কোরো না।

## B. Remote package update

Publisher workflow সফল হওয়ার পরে এই অংশ পরীক্ষা করবে।

- [ ] ফোনে internet চালু রেখে PLAY80 খুলে রাখো, যাতে background refresh চলতে পারে।
- [ ] অ্যাপ পুরোপুরি বন্ধ করে আবার খোলো; নতুন Resource next launch-এ সক্রিয় হওয়ার কথা।
- [ ] যেসব remote UI/asset পরিবর্তন হয়েছে সেগুলো নতুন version-এ এসেছে কি না দেখো।
- [ ] একই game-এ বারবার ঢোকা/বের হওয়া; blank screen, পুরোনো asset বা crash হচ্ছে কি না।
- [ ] app restart-এর পর update অক্ষত আছে কি না।
- [ ] update cache থাকার পর সাময়িক internet বন্ধ করে game খোলো; cached/bundled fallback কাজ করে কি না।
- [ ] internet ফিরিয়ে দিলে app আবার স্বাভাবিকভাবে sync করে কি না।
- [ ] login, wallet, Owner menu ও account data অক্ষত আছে কি না।

**সতর্কতা:** App data clear, uninstall বা reinstall কোরো না। এগুলো local cache/test state মুছে দিতে পারে। Invalid/tampered bundle হাতে তৈরি করে পরীক্ষা করার দরকার নেই; সেটি automated verifier-এ পরীক্ষা হবে।

## C. Spin Time — সর্বোচ্চ অগ্রাধিকার

প্রতিটি ধাপে আগের ও পরের balance লিখে রাখবে।

- [ ] Bet ১ coin দিয়ে Spin চাপো: balance ঠিক একবার কমে কি না।
- [ ] Animation চলাকালে কোনো award আগেভাগে যোগ হয় কি না।
- [ ] Wheel সম্পূর্ণ থামার পরে pointer যে sector-এ আছে, result message সেটির সঙ্গে মেলে কি না।
- [ ] ১,০০০ sector হলে award amount/multiplier সঠিক কি না।
- [ ] ৫,০০০ sector হলে award amount/multiplier সঠিক কি না।
- [ ] Bomb/কোনো non-winning sector হলে ভুল award যোগ হয় কি না।
- [ ] Bet ৫ coin দিয়ে একই পরীক্ষা করো।
- [ ] Bet ৫০ coin দিয়ে একই পরীক্ষা করো।
- [ ] Spin চলার সময় দ্রুত একাধিকবার button চাপলে একাধিক debit/round তৈরি হয় কি না।
- [ ] Result message, header balance, Wallet page ও transaction history একই হিসাব দেখায় কি না।
- [ ] App বন্ধ করে আবার খুললে একই round-এর award দ্বিতীয়বার যোগ হয় কি না।

**গুরুত্বপূর্ণ:** ১,০০০/৫,০০০ লেখা দেখে অনুমান কোরো না। Wheel থামার পরে final sector, displayed multiplier, credited amount এবং wallet ledger একসঙ্গে মিলিয়ে দেখবে।

## D. অন্য গেমগুলো

প্রতিটি গেমে প্রথমে open/close, touch, animation, sound, pause/resume এবং result screen পরীক্ষা করবে। Bet button থাকলে ছোট bet দিয়ে debit/award পরীক্ষা করবে। যে গেমে server settlement এখনও প্রমাণিত নয়, সেখানে জোর করে balance change আশা করবে না; শুধু actual behavior নথিভুক্ত করবে।

| গেম | কী পরীক্ষা করবে |
|---|---|
| Temple Trail | jump, slide, collision, pause/resume, score |
| Candy Match | swap, match, cascade, level, score |
| Metro Dash | lane, jump, slide, obstacle collision |
| Coin Quest | jump, gap, token, shield, magnet |
| Memory | card match, timer, tournament state, reconnect |
| 2048 | tile move, merge, score, restart |
| Block Puzzle | drag/drop, line clear, score |
| Bubble Shooter | aim, shoot, collision, clear |
| Color Ludo | dice, legal move, turn, quit/draw behavior |
| Chess | legal move, check/checkmate, turn, reconnect |
| Cup Shuffle | shuffle speed, cup tracking, final result |
| Avatar Dice | bet debit, dice result, award |
| Spin Wheel / Spin Time | debit, final sector, multiplier, award |
| Sky Flight | multiplier, stop/crash, reconnect, final result |
| Crazy Show | countdown, round timing, result, award |
| Carnival Wheel | wheel stop, result mapping, award |
| Apple Trail | move, hazard, round end, server result |
| Fruit Slots | spin, symbol match, payout display |
| Roulette | selected number/color, final result, payout |
| Blackjack | deal, hit/stand, dealer turn, win/loss |
| Plinko | ball path, final slot, result; payout path এখনও আলাদাভাবে যাচাইযোগ্য |
| Mines | tile reveal, cash-out/round end, server result |
| Keno | number selection, draw, result |
| Scratch Cards | scratch interaction, revealed result, award |

কোনো গেম তালিকায় না থাকলে বা disabled থাকলে সেটি চালু করার চেষ্টা কোরো না; শুধু “দেখা যায়নি/বন্ধ” লিখে দেবে।

## E. Coin ও transaction consistency

যে গেমে coin bet/award আছে সেখানে:

- [ ] Bet শুরুতে ঠিক একবার debit।
- [ ] Loss হলে ভুল credit নয়।
- [ ] Win হলে final server result-এর পরে সঠিক award একবার।
- [ ] Draw/cancel/quit-এর নিয়ম অনুযায়ী সঠিক debit/refund।
- [ ] একই button double tap বা network retry-তে duplicate transaction নয়।
- [ ] Header, Wallet balance এবং transaction history একে অপরের সঙ্গে মেলে।
- [ ] Game থেকে বেরিয়ে আবার ঢুকলে balance বদলে যায় না।
- [ ] Internet বিচ্ছিন্ন হয়ে ফিরলে round-এর server result পুনরুদ্ধার হয়; duplicate payout হয় না।

## F. সমস্যা রিপোর্ট করার ফরম্যাট

প্রতিটি ব্যর্থ পরীক্ষার জন্য এই তথ্য পাঠাবে:

- গেমের নাম:
- Bet:
- আগের balance:
- Wheel/round-এর final result:
- দেখানো award:
- পরের balance:
- Wallet history-তে কী লেখা আছে:
- সমস্যা কখন হয়েছে:
- Screenshot বা screen recording:

একটি গেমে ভুল debit/award দেখা গেলে ওই গেমে বড় bet দিয়ে পরীক্ষা চালিয়ে যেও না। ফলাফল পাঠালে সংশ্লিষ্ট গেমের server logic, ledger এবং UI মিলিয়ে সংশোধন করা হবে।
