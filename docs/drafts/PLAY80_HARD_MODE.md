# Hard mode — isolated review candidate, 15 December 2026

Baseline 714a4ef4f9f0eb46e192517c5371c44cef2a37f2. The new rules are disclosed before starting, apply equally to all players and are not a payout or random-odds change. This candidate is not published or migrated. No production data writes. Existing v2 rounds retain their replay implementation and their instructions; old clients cannot settle live v3 rounds. Existing v1 fallback stays intact.

| Game | v2 | proposed v3 |
|---|---|---|
| Ocean Hunter | 24 points / 32s | 28 / 31s, faster movement, shorter recovery |
| Neon Clash | 45s | 41s, quicker enemy attacks and stronger defense |
| Shark Survival | 19 points / 35s | 22 / 34s, faster movement, shorter recovery |
| Robot Battle | 45s | 40s, quicker heavier enemy attacks and stronger defense |
| Fishing Master | 100 points / 32s | 125 / 32s, narrower safe tension |

Local JS syntax compilation and 7595 exact legacy replay steps passed. A separate deterministic skill-controller exercise found a winning replay and idle loss for all five games (12 seeds per game). These are software fixtures, not estimates of human win rates. SQL is an un-applied review draft: isolated PostgreSQL parity, grants, active-round and browser checks still required. Before any release, test wallet idempotency and old clients; apply migration via project tooling before updating web and signed Android resources. Rollback by disabling v3 entries, preserving v3 active-round settlement and restoring the previous signed resources after draining. Do not delete records or alter entry amounts. This detached review commit is not a second active branch.

## Implementation evidence (15 December 2026)

The isolated candidate passed both CI jobs in run 49484942793. Supabase migration 20261215070720 was applied from the exact tested SQL and ten pure replay results matched. The release commit promotes the exact tested client into assets; its delivery workflows must pass before production publication is considered verified. The files in this drafts directory are historical fixtures, not runtime assets.
