# PLAY80 — স্থায়ী Development Guidelines

**Owner-approved policy — 29 November 2026.** Applies to all future work in this repository, including automated coding agents and release preparation. This document is a documentation-only policy, not authorization to modify running software or infrastructure.

## মূল নির্দেশনা (মালিকের অনুমোদিত)

১. বর্তমান অ্যাপের কার্যকর ফাংশন, ডিজাইন, বৈধ ব্যবসায়িক নিয়ম, হিসাব, ডাটাবেজ এবং ইউজার ফ্লো অক্ষত রাখতে হবে।

২. এখন কোনো ওয়েবসাইট তৈরি করা যাবে না।

৩. এখন কোনো বিজ্ঞাপন সংযুক্ত করা যাবে না।

৪. বর্তমান Framework, GitHub Repository এবং Supabase Project অপ্রয়োজনীয়ভাবে পরিবর্তন করা যাবে না।

৫. নতুন ফিচারের সময় ভবিষ্যতে Android অ্যাপ ও ওয়েবসাইট যেন একই Database, Authentication, API এবং Business Logic ব্যবহার করতে পারে, তা বিবেচনা করতে হবে।

৬. ভবিষ্যতে ৫০,০০০ বা তার বেশি Concurrent User পরিচালনার লক্ষ্য মাথায় রেখে সম্প্রসারণযোগ্য Architecture অনুসরণ করতে হবে। এখনই অপ্রয়োজনীয় জটিল অবকাঠামো তৈরি করা যাবে না।

৭. বর্তমান কার্যকর কোড অপ্রয়োজনীয়ভাবে Rewrite বা Refactor করা যাবে না।

৮. পরিবর্তনের ফলে পুরোনো ফাংশন নষ্ট হওয়ার ঝুঁকি থাকলে আগে মালিককে জানাতে হবে এবং তাঁর অনুমোদন নিতে হবে।

৯. Database Reset, Data Delete, Destructive Migration অথবা পুরোনো ইউজারের তথ্য পরিবর্তন করা যাবে না।

১০. গুরুত্বপূর্ণ পরিবর্তনের আগে Backup ও Recovery Point তৈরি করতে হবে।

১১. প্রতিটি কার্যকর পরিবর্তনের পর Regression Testing করে নিশ্চিত করতে হবে যে পুরোনো ফাংশন আগের মতো কাজ করছে।

১২. ভবিষ্যতের Website Integration, Cloudflare Hosting, AdSense, AdMob এবং Infrastructure Scaling-এর Roadmap সংরক্ষণ করতে হবে। এখন সেগুলো বাস্তবায়ন করা যাবে না।

১৩. বর্তমানে কোনো পেইড সার্ভিস চালু করা যাবে না।

১৪. প্রধান অগ্রাধিকার: বর্তমান Android অ্যাপের সমস্ত বৈধ ফিচার সম্পূর্ণ করা এবং নিরাপদ, স্থিতিশীল, নির্ভুল Final APK তৈরি করা।

১৫. ভবিষ্যতের অবকাঠামো প্রস্তুতির নামে বর্তমান অ্যাপের কোনো কার্যকর ফাংশন পরিবর্তন, বাদ বা নষ্ট করা যাবে না।

১৬. Android-এর বর্তমান কাজ এবং ভবিষ্যতের Infrastructure Development আলাদা পর্যায়ে পরিচালনা করতে হবে।

১৭. মালিকের অনুমোদন ছাড়া Website Development শুরু করা যাবে না।

## প্রয়োগ ও release gates

- Repository: `alifhosen302/play80`; branch: `main`; existing Supabase project: `suhpmjqrcqkzaslptpca`. Keep this project separate from Hossain Group. Preserve the current Android application ID and signing identity.
- Preserve approved Deposit and Withdraw page layout and user flow. Existing PLAY80 demo-only, nonredeemable-point boundary remains in force; do not introduce real-money payments, cash redemption or unlawful functionality.
- Before a consequential change, record the known-good commit, schema/deployment version and appropriate verified backup/recovery point. Never claim a backup exists without evidence; if backup or recovery cannot be verified, disclose the blocker before proceeding. No secrets or personal records in Git.
- Prefer focused backward-compatible changes. Assess affected consumers and schema/API compatibility; seek approval before risking existing features. No destructive schema or historical data changes.
- For functional changes use the existing verification workflow: source checks, database fixture tests, mobile browser regression tests and signed Android installation/upgrade tests as appropriate. Record results and unresolved issues. Do not declare final release readiness based on partial tests. Publish/replace distribution APK only with required owner approval.
- For documentation-only changes, verify the diff contains only documentation; do not trigger an APK build or database deployment merely to record policy.
- Future infrastructure: [Roadmap](docs/FUTURE_PLATFORM_ROADMAP.md). Existing [development guide](docs/DEVELOPMENT.md) provides implementation context; dated descriptions there are historical, not authority to override this policy or later verified owner decisions.

## মালিকের স্থায়ী আপডেট ও ডেলিভারি নির্দেশনা

একটি PLAY80 অ্যাপ, একটি মূল কোডবেস এবং একই রিপোজিটরির main শাখা ব্যবহার করতে হবে। সংশোধন, নতুন ফিচার ও রিলিজ এই অ্যাপেই হবে। পরবর্তী সেশনে কাজ শুরুর আগে এই নির্দেশনা পড়তে হবে। আগে অনুমোদিত একই কাজের জন্য বারবার অনুমতি চাওয়া যাবে না।

আপডেট চাওয়া হলে পরীক্ষা শেষে GitHub-এ একই application ID ও স্থায়ী signing certificate দিয়ে APK বিল্ড করতে হবে। versionCode প্রতিটি বিতরণযোগ্য আপডেটে বাড়বে। আগের প্রকাশিত APK-এর ওপর আপডেট, সই এবং SHA-256 যাচাই করে একই রিলিজে একটিমাত্র PLAY80.apk রাখতে হবে। একই রিলিজের নিয়মিত APK আপডেট ও প্রকাশের জন্য মালিকের স্থায়ী অনুমতি আছে। সফল ডেলিভারিতে সরাসরি APK ডাউনলোড লিংকটিই দিতে হবে। প্রকৃত বাধা থাকলে সেটি জানাতে হবে। অন্য ফাইল, রিলিজ, ডেটা বা ইতিহাস মুছতে হলে মালিকের নির্দিষ্ট তালিকাভিত্তিক অনুমতির নিয়ম প্রযোজ্য।
