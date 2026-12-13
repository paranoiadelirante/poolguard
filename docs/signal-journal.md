# PoolGuard signal journal — paper tracking

Dogfooding, on the record. Every day the agent's Daily Brief highlights the
healthier and riskiest Solana long-tail pools it scanned. Those highlights are
recorded here (and in the app's Track record tab) with the price, liquidity
and risk score at that moment, then followed up at **1h / 6h / 24h**.

Rules we hold ourselves to:

- **Paper only.** No real trades, no wallet, no custody. This journal exists
  to measure whether the risk filter has any value before anyone risks money.
- **First record stands.** Entries are never edited after the fact; follow-up
  columns are filled with whatever the price actually did, good or bad.
- **Disappearing counts.** If a pool leaves the scan (liquidity gone, dead),
  that is recorded as the outcome it is, not quietly dropped.
- **Not financial advice.** A "healthier" flag means "not obviously a trap",
  never "this will go up". Most long-tail tokens go to zero.

## How to read it

The question this journal answers over time: do the pools the agent flags as
*healthier* actually hold up better than the ones it flags as *riskiest*?
Until there are dozens of measured signals, treat every row as anecdote.

## Entries

Seeded 2026-12-13 from the live production scan (40 pools,
median risk 60/100, data by CoinGecko).
Follow-up columns are filled as checkpoints come due.

| Recorded (UTC) | Kind | Pool | Risk at entry | Price at entry | Liquidity at entry | +1h | +6h | +24h |
|---|---|---|---|---|---|---|---|---|
| 2026-12-13T14:14:28.845Z | healthier | ACT / SOL | 11/100 (healthier) | $0.00886 | $1.04M | — | — | — |
| 2026-12-13T14:14:28.845Z | healthier | TripleT / SOL | 17/100 (healthier) | $0.00202 | $249.3k | — | — | — |
| 2026-12-13T14:14:28.845Z | healthier | Punch / SOL | 18/100 (healthier) | $0.00157 | $273.8k | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | BRUME / SOL | 75/100 (high) | $5.24e-8 | $43.66 | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | SATINU / SOL | 75/100 (high) | $7.98e-7 | $903.88 | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | Bang / SOL | 73/100 (high) | $9.53e-7 | $750.27 | — | — | — |

## Agent's takeaway at seeding

> Launch season: 5+ pools under 1 hour old in this scan, median risk 60/100. Most will not survive the day — patience is the edge.
