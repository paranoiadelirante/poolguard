# PoolGuard paper bot — public simulated trading

Fictional $1,000 bankroll, $100 paper positions, automatic simulated
exits, conservative slippage and fees on every trade. Updated hourly
by GitHub Actions from live CoinGecko data; every position is committed
to git, wins and losses alike.

**No wallet, no orders, no real money, not financial advice.** A paper
result measures the rules; real fills in thin pools are usually worse.

## Rules

- **Healthy entry:** score ≤ 39, ≥ $50k in the pool, survived day one,
  ≥ $10k real 24h volume, 24h move within ±50%.
- **Dip-recovery entry:** 24h drop ≥ 40% but ≥ $25k still in the pool,
  real volume and sells, score ≤ 64 — testing whether a brutal drop
  with a live exit recovers or is just death.
- **Automatic exits:** liquidity −30%, price −25%, risk score +15,
  take-profit +60%, trailing stop (armed at +30%, exits −20% from peak),
  24h max hold, pool disappeared = −100%.
- **Costs:** 0.25% fee per side plus size-vs-pool slippage on entry and exit.

## Scoreboard

- Open: 5 · Closed: 2 · Wins: 0
- Total paper PnL: $-52.50 on a $1000 fictional bankroll
- Expectancy: $-26.25/trade
- Verdict: Only 2 closed paper trades so far — anecdote, not proof. The bot needs 30+ closed trades before anyone should read anything into the result, and real money needs a positive expectancy after costs on top of that.

## Positions

| Opened (UTC) | Pool | Strategy | Entry score | Status | Exit | Net |
|---|---|---|---:|---|---|---:|
| 2026-12-23 17:22 | ZEC / SOL | healthy | 21 | open | — | — |
| 2026-12-23 17:22 | 67 / SOL | healthy | 23 | open | — | — |
| 2026-12-22 18:50 | GRIFFAIN / SOL | healthy | 6 | open | — | — |
| 2026-12-22 18:50 | CLAUDIA / SOL | healthy | 12 | open | — | — |
| 2026-12-22 18:50 | USELESS / SOL | healthy | 15 | open | — | — |
| 2026-12-22 18:50 | testicle / SOL | healthy | 16 | closed | price-drop-25 | -26.2% ($-26.21) |
| 2026-12-22 18:50 | mihao / SOL | healthy | 17 | closed | price-drop-25 | -26.3% ($-26.29) |
