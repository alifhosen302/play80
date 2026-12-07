# Demo first-credit tiers and point-removal guard — 7 December 2026
Live migration: 20261207043959_play80_demo_first_credit_tiers_and_turnover_guard.
Only nonredeemable virtual coins; no actual payments or cash redemption.
- First approved simulated credit of 1,000: 5,000 bonus; 6,000 total; 18,000 required.
- First approved simulated credit of 5,000: 25,000 bonus; 30,000 total; 150,000 required.
- Existing referral rewards 500/3,000 remain unchanged.
- Guard enabled. Completed item releases only its unspent corresponding coins while other items remain open; when all clear, available balance is eligible, with existing request limits and validation retained.
- Live rollback fixtures passed both tiers, referral award, single award, held/reserved removal, over-limit rejection and full clearance. Existing three 6,000/18,000 turnover records preserved. No retroactive first-deposit credits applied.
- Existing installed offer text is still the legacy 1,000-only copy; do not claim mobile offer catalog updated until signed delivery and verification.
- The first_bonus_amount field is additive; the legacy first_claimed flag still identifies the 1,000 tier, preventing old clients from labeling the new 25,000 award as 5,000.
