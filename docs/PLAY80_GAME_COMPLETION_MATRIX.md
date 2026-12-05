# PLAY80 গেম সম্পন্ন করার তালিকা

> **Remote delivery note — 5 December 2026:** `android/remote_modules.txt` has 61 allowlisted Resources (a mixture of game/rule JS, CSS, image, audio and SVG files). This does not mean 61 complete games or that all 24 games are fully remote-modularized. Current package, endpoint, upload and Android test status are authoritative in [PLAY80_RELEASE_STATUS.md](PLAY80_RELEASE_STATUS.md); owner phone steps are in [PLAY80_PHONE_TEST_CHECKLIST.md](PLAY80_PHONE_TEST_CHECKLIST.md).


পরিবর্তনের আগের মূল কোড `d7ddd34c40b7cc72e3e7f5038c473162f5a5e001`। লবি, টুর্নামেন্ট ও অ্যারিনায় ২৪টি আলাদা গেম শনাক্ত হয়েছে। দুই জায়গায় থাকা Ludo একবার গণনা করা হয়েছে।

| গেম | এই ধাপের অবস্থা | পরের কাজ |
|---|---|---|
| Temple Trail | রান, জাম্প, স্লাইড, বাধা ও হোঁচট | পৃথক পরিবেশ, অ্যানিমেশন ও সার্ভার যাচাই |
| Candy Match | ৮×৮ বোর্ড, চার লেভেল, ক্যাসকেড, বিশেষ টাইল ও বরফ | আরও লেভেল, শিল্পসম্পদ ও সার্ভার যাচাই |
| Metro Dash | রান, লেন, ট্রেন, জাম্প, স্লাইড ও পাওয়ার-আপ | স্টেশন শিল্পসম্পদ ও সার্ভার যাচাই |
| Coin Quest | রান, জাম্প, ফাঁক, টোকেন, শিল্ড ও ম্যাগনেট | পৃথক প্ল্যাটফর্ম লেভেল, সেভ ও সার্ভার যাচাই |
| Memory | বিদ্যমান সার্ভার টুর্নামেন্ট | পূর্ণ টুর্নামেন্ট ও পুনঃসংযোগ পরীক্ষা |
| 2048 | বিদ্যমান লোকাল নিয়ম | স্কোর যাচাই ও র‍্যাঙ্কিং |
| Block Puzzle | বিদ্যমান লোকাল নিয়ম | স্কোর যাচাই ও র‍্যাঙ্কিং |
| Bubble Shooter | বিদ্যমান প্রিভিউ | টাচ, সংঘর্ষ ও সার্ভার স্কোর পরীক্ষা |
| Color Ludo | বিদ্যমান বোর্ড ও লবি | অনুমোদিত বোর্ডের দৃশ্যমান মিল, চালের পরীক্ষা, লাইভ অ্যারিনা |
| Chess | বিদ্যমান ইঞ্জিন, নিয়মের টেস্ট আছে | লাইভ অ্যারিনা ও পুনঃসংযোগ পরীক্ষা |
| Cup Shuffle | বিদ্যমান কাপ গেম | শাফল, অ্যানিমেশন ও সার্ভার ফল পরীক্ষা |
| Avatar Dice | বিদ্যমান ডাইস | সার্ভার ফল ও কয়েন নিষ্পত্তির পূর্ণ পরীক্ষা |
| Spin Wheel | বিদ্যমান হুইল | সার্ভার ফল ও কয়েন নিষ্পত্তির পূর্ণ পরীক্ষা |
| Sky Flight | বিদ্যমান ফ্লাইট | পুনঃসংযোগ, ফল ও নিষ্পত্তি পরীক্ষা |
| Crazy Show | বিদ্যমান শো | রাউন্ড টাইমিং ও সার্ভার ফল পরীক্ষা |
| Carnival Wheel | বিদ্যমান হুইল | ফল ও নিয়ম যাচাই |
| Apple Trail | বিদ্যমান গেম | নিয়ম, রাউন্ড ও সার্ভার যাচাই |
| Fruit Slots | বিদ্যমান গেম | রিল অ্যানিমেশন, রাউন্ড ও সার্ভার যাচাই |
| Roulette | বিদ্যমান গেম | নির্বাচন, রাউন্ড ও সার্ভার যাচাই |
| Blackjack | বিদ্যমান গেম | ডিলারের চাল, ড্র ও রাউন্ড যাচাই |
| Plinko | বিদ্যমান গেম | সংঘর্ষ ও ফল সামঞ্জস্য পরীক্ষা |
| Mines | বিদ্যমান গেম | রাউন্ড ও সার্ভার যাচাই |
| Keno | বিদ্যমান গেম | নির্বাচন, রাউন্ড ও সার্ভার যাচাই |
| Scratch Cards | বিদ্যমান গেম | টাচ, রাউন্ড ও সার্ভার যাচাই |

রানার ও Candy Match-এ বিদ্যমান PLAY80 টুর্নামেন্ট কভার ব্যবহার হয়েছে। রানার দৃশ্য Canvas-এ আঁকা ও শব্দ Web Audio-তে তৈরি। এই চারটির স্কোর লোকাল। প্রোডাকশন ডাটাবেজে এই ধাপে কোনো মাইগ্রেশন নেই।

## প্রস্তাবিত ৫৬টি গেম

প্রতিটির জন্য স্বতন্ত্র নিয়ম, শিল্পসম্পদ, শব্দ, টাচ কন্ট্রোল ও পরীক্ষা যোগ করতে হবে। প্রযোজ্য গেমে সার্ভার স্কোর, র‍্যাঙ্কিং, পুনঃসংযোগ ও কয়েন নিষ্পত্তি যাচাই বাকি।

### Runner Games — 8

- [ ] 1. Rooftop Rush
- [ ] 2. Desert Relic Run
- [ ] 3. Snowline Sprint
- [ ] 4. Lava Tunnel Escape
- [ ] 5. Skybridge Dash
- [ ] 6. Jungle River Run
- [ ] 7. Hoverboard Highway
- [ ] 8. Cave Cart Rush

### Puzzle Games — 12

- [ ] 9. Jewel Cascade
- [ ] 10. Fruit Fusion
- [ ] 11. Hex Match
- [ ] 12. Color Sort
- [ ] 13. Number Merge
- [ ] 14. Slide Grid
- [ ] 15. Pipe Connect
- [ ] 16. Laser Mirror
- [ ] 17. Sokoban Quest
- [ ] 18. Sudoku Sprint
- [ ] 19. Nonogram Dash
- [ ] 20. Maze Shift

### Platform Adventure Games — 8

- [ ] 21. Forest Hopper
- [ ] 22. Gear Factory
- [ ] 23. Moon Base Hop
- [ ] 24. Pirate Island Jump
- [ ] 25. Ice Cavern
- [ ] 26. Tower Climb
- [ ] 27. Robot Workshop
- [ ] 28. Volcano Vault

### Arcade and Reflex Games — 10

- [ ] 29. Brick Breaker
- [ ] 30. Snake Sprint
- [ ] 31. Sky Tap
- [ ] 32. Neon Paddle
- [ ] 33. Stack Tower
- [ ] 34. Whack Target
- [ ] 35. Rhythm Lanes
- [ ] 36. Aim Trainer
- [ ] 37. Falling Catch
- [ ] 38. Color Gate

### Space and Defense Games — 8

- [ ] 39. Asteroid Dodge
- [ ] 40. Galaxy Defender
- [ ] 41. Space Patrol
- [ ] 42. Robot Arena
- [ ] 43. Meteor Shield
- [ ] 44. Drone Defender
- [ ] 45. Cosmic Survival
- [ ] 46. Alien Wave

### Racing, Sports, Physics and Word Games — 10

- [ ] 47. Top-Down Racing
- [ ] 48. Drift Time Trial
- [ ] 49. Mini Golf
- [ ] 50. Penalty Kick
- [ ] 51. Basketball Shot
- [ ] 52. Bowling
- [ ] 53. Marble Maze
- [ ] 54. Physics Stacker
- [ ] 55. Word Search Sprint
- [ ] 56. Typing Rush


## Catalog reconciliation and standalone skill-score deployment — 4 December 2026

- The original 24 client game inventory and 21 catalog rows were not identical sets: the database also contains Sudoku, which is absent from the 24-screen inventory; Candy Match corresponds conceptually to the existing Match-3 entry but the separate skill API uses `candy`. Do not assume a complete mapping or alter historical records. Missing known client IDs: `chess`, `temple`, `subway`, `coinrun`.
- Live migration `20261204083748_play80_register_missing_skill_games` inserted these four rows disabled. Verified live total: 25 catalog rows, 16 enabled, 9 disabled. No existing catalog status was changed. Sudoku, Block Puzzle, Bubble Shooter, 2048 and Match-3 remain disabled pending actual game/score and tournament tests. Registration is not activation.
- Existing source migration `20261202002000_verified_skill_scores.sql` was applied verbatim to production as migration version `20261204083751` (same migration name `verified_skill_scores`); do not execute twice. Edge Function `play80-skill-score` v1 deployed from main with JWT verification. Temple Trail, Metro Dash, Coin Quest and Candy Match have a standalone server replay score path, no wallet settlement or tournament payout. Authenticated role cannot execute service-only store RPC. A rollback-only database start/finish fixture passed; zero persisted fixture rounds. Real authenticated device round/Edge replay and reconnect still require verification. No full database backup independently verified; no existing wallet or history modified by these additive changes.
- APK CI run [47296987809](https://github.com/alifhosen302/play80/actions/runs/47296987809) passed; private artifact 15822273383 (APK SHA-256 `07d6c23316bcfa05fb58cc6bdfb621d91d9548c0309981c1995d80c4cc4065f3`), remote bundle artifact 15823031016. No public release replacement; matching remote bundle not activated. All 56 proposed games and remaining remote modularization are not completed by this work.
