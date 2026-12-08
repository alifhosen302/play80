# Sky Flight — চূড়ান্ত নকশা

সংস্করণ ১। মালিকের অনুমোদন ২ ডিসেম্বর ২০২৬। রেফারেন্স ছবি 1000038317 ও 1000038319।

- প্রতিবার Sky Flight-এ প্রবেশ করলে Auto Place Bet এবং Auto Cash Out দুটি সুইচই বন্ধ থাকবে। আগের ভিজিটের পছন্দ পুনরুদ্ধার করা হবে না। একই ভিজিটে পরবর্তী রাউন্ডে খেলোয়াড়ের বর্তমান পছন্দ বজায় থাকবে।
- দুটো সুইচ স্বাধীন। Auto Place Bet সক্রিয় থাকলে কাউন্টডাউনের সময় প্রতি রাউন্ডে নির্বাচিত পরিমাণে একবার বেট গ্রহণ করা যাবে। অপর্যাপ্ত ব্যালেন্সে বেট গ্রহণ করা হবে না। গেম ছাড়লে নতুন অটো বেট বন্ধ হবে।
- সার্ভার বেট গ্রহণের সময় উপরের মূল ভার্চুয়াল ওয়ালেট থেকে কয়েন কাটবে। Auto Cash Out চালু রেখে দেওয়া বেটের গুণক সার্ভার সংরক্ষণ করবে। গেম থেকে বেরিয়ে আবার ঢুকলেও ওই গৃহীত বেটের শর্ত বজায় থাকবে। ক্র্যাশের আগে নির্ধারিত গুণক পৌঁছালে স্বয়ংক্রিয় ক্যাশআউট হবে। ম্যানুয়াল ও অটো ক্যাশআউট একই বেটের পুরস্কার একবারই দিতে পারবে।
- প্লেনের ঘরের মাঝখানে ৬ থেকে ১ পর্যন্ত বড় অ্যানিমেটেড কাউন্টডাউন দেখা যাবে। শেষে কাউন্টডাউন সরে প্লেন উড়বে এবং চলতি গুণক দেখা যাবে।
- সফল ক্যাশআউটের সার্ভার রসিদ এলে প্লেনের ঘর থেকে সোনালি কয়েন হেডারের ওয়ালেটের দিকে উড়বে এবং সার্ভারের ব্যালেন্স দেখা যাবে।
- চিহ্নিত অনুশীলন ব্যানার, বড় Sky Flight শিরোনাম ও পরিচিতি, Music On বাটন, বোর্ডের নিচের কাউন্টডাউন, Available Free Coins এবং বেট দেওয়ার নির্দেশনার বক্স সরবে।

## ৮ ডিসেম্বর ২০২৬ — ন্যূনতম গুণক সংশোধন

- ভবিষ্যৎ nonredeemable demo round-এর সর্বনিম্ন ফলাফল 1.00×। আগের 35/100 তাৎক্ষণিক ক্র্যাশ এখন 1.00×; অন্যান্য band, Auto Cash Out minimum 1.15× এবং পূর্ববর্তী রাউন্ড/ওয়ালেট অপরিবর্তিত।
- Production migration `20261208054743_play80_sky_flight_minimum_100` applied and verified: 100 draws passed, original band counts preserved; rollback-only test restored original state. Anonymous/authenticated direct draw execution remains blocked. UI uses server results; no native APK change required for this server rule. Real-device retest and full regression pending.
- Recovery reference: pre-change main commit `579263892c83802820ae9a0c4e64cf2d59640fe4` and original draw definition in `20261205160000_sky_flight_distribution.sql`. No full backup independently verified. Do not retroactively change historical results.
