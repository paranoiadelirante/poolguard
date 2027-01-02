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

- Open: 5 · Closed: 47 · Wins: 21
- Total paper PnL: $-134.05 on a $1000 fictional bankroll
- Expectancy: $-2.85/trade
- Verdict: Paper expectancy is not positive after slippage and fees (-2.85 USD/trade over 47 trades). The honest conclusion is that these rules do not earn real money — that is exactly what the paper bot exists to find out cheaply.

## Positions

| Opened (UTC) | Pool | Strategy | Entry score | Status | Exit | Net |
|---|---|---|---:|---|---|---:|
| 2027-01-02 14:33 | KINS / SOL | healthy | 27 | open | — | — |
| 2027-01-01 23:43 | POPCAT / SOL | healthy | 10 | open | — | — |
| 2027-01-01 23:43 | TROLL / SOL | healthy | 15 | open | — | — |
| 2027-01-01 23:43 | SOLC / SOL | healthy | 33 | closed | price-drop-25 | -25.7% ($-25.75) |
| 2027-01-01 17:29 | CLAUDIA / SOL | healthy | 12 | open | — | — |
| 2027-01-01 17:29 | Fartcoin / SOL | healthy | 12 | open | — | — |
| 2026-12-31 18:49 | $1 / SOL | healthy | 8 | closed | max-hold-24h | -19.2% ($-19.19) |
| 2026-12-31 18:49 | POPCAT / SOL | healthy | 11 | closed | max-hold-24h | +18.0% ($18.03) |
| 2026-12-31 18:49 | ZEC / SOL | healthy | 11 | closed | max-hold-24h | -3.3% ($-3.34) |
| 2026-12-31 11:02 | TROLL / SOL | healthy | 10 | closed | max-hold-24h | +2.5% ($2.54) |
| 2026-12-31 11:02 | ZEC / SOL | healthy | 10 | closed | liquidity-drop-30 | -3.3% ($-3.27) |
| 2026-12-31 11:02 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -15.7% ($-15.74) |
| 2026-12-30 16:11 | $1 / SOL | healthy | 10 | closed | max-hold-24h | +12.7% ($12.69) |
| 2026-12-30 16:11 | STONK / SOL | healthy | 14 | closed | max-hold-24h | -11.4% ($-11.38) |
| 2026-12-30 07:57 | TROLL / SOL | healthy | 10 | closed | max-hold-24h | -7.3% ($-7.27) |
| 2026-12-30 07:57 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -2.4% ($-2.37) |
| 2026-12-30 07:57 | ZEC / SOL | healthy | 13 | closed | max-hold-24h | +10.4% ($10.36) |
| 2026-12-29 11:05 | $1 / SOL | healthy | 10 | closed | max-hold-24h | +13.9% ($13.89) |
| 2026-12-29 11:05 | baton / PUMP | healthy | 12 | closed | max-hold-24h | -5.7% ($-5.73) |
| 2026-12-29 02:27 | pippin / SOL | healthy | 6 | closed | max-hold-24h | +6.1% ($6.14) |
| 2026-12-29 02:27 | TROLL / SOL | healthy | 10 | closed | max-hold-24h | +0.1% ($0.12) |
| 2026-12-29 02:27 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -2.4% ($-2.36) |
| 2026-12-28 08:13 | $1 / SOL | dip-recovery | 13 | closed | max-hold-24h | +0.2% ($0.21) |
| 2026-12-28 08:13 | CARDS / USDC | healthy | 14 | closed | max-hold-24h | -4.4% ($-4.42) |
| 2026-12-28 01:11 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | +3.0% ($2.96) |
| 2026-12-28 01:11 | TROLL / SOL | healthy | 12 | closed | max-hold-24h | +20.1% ($20.13) |
| 2026-12-27 20:45 | pippin / SOL | healthy | 4 | closed | max-hold-24h | -8.8% ($-8.79) |
| 2026-12-27 01:33 | neet / SOL | healthy | 11 | closed | max-hold-24h | -22.0% ($-22.00) |
| 2026-12-27 01:33 | USELESS / SOL | healthy | 13 | closed | max-hold-24h | -14.0% ($-13.99) |
| 2026-12-26 21:54 | ZEC / SOL | healthy | 8 | closed | max-hold-24h | -0.7% ($-0.70) |
| 2026-12-26 21:54 | TROLL / SOL | healthy | 10 | closed | max-hold-24h | +14.1% ($14.13) |
| 2026-12-26 18:08 | BIRB / USDC | healthy | 14 | closed | max-hold-24h | -4.8% ($-4.75) |
| 2026-12-26 00:04 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -11.5% ($-11.52) |
| 2026-12-26 00:04 | USELESS / SOL | healthy | 13 | closed | max-hold-24h | -4.8% ($-4.76) |
| 2026-12-25 19:52 | jellyjelly / SOL | healthy | 8 | closed | max-hold-24h | -1.9% ($-1.87) |
| 2026-12-25 19:52 | ZEC / SOL | healthy | 11 | closed | max-hold-24h | -1.0% ($-1.01) |
| 2026-12-25 19:52 | three / SOL | healthy | 18 | closed | trailing-stop | +3.2% ($3.15) |
| 2026-12-24 23:29 | CLAUDIA / SOL | healthy | 14 | closed | max-hold-24h | +7.0% ($7.03) |
| 2026-12-24 23:29 | BIRB / USDC | healthy | 19 | closed | max-hold-24h | +4.8% ($4.82) |
| 2026-12-24 23:29 | JOB / SOL | healthy | 22 | closed | price-drop-25 | -42.5% ($-42.45) |
| 2026-12-24 18:48 | ZEC / SOL | healthy | 11 | closed | max-hold-24h | +5.6% ($5.57) |
| 2026-12-24 18:48 | USELESS / SOL | healthy | 17 | closed | max-hold-24h | +9.4% ($9.36) |
| 2026-12-23 23:00 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -10.3% ($-10.32) |
| 2026-12-23 23:00 | GRIFFAIN / SOL | healthy | 14 | closed | max-hold-24h | +7.3% ($7.26) |
| 2026-12-23 23:00 | ZEC / ZCAT | healthy | 20 | closed | max-hold-24h | +10.9% ($10.90) |
| 2026-12-23 17:22 | ZEC / SOL | healthy | 21 | closed | max-hold-24h | +8.0% ($8.03) |
| 2026-12-23 17:22 | 67 / SOL | healthy | 23 | closed | max-hold-24h | +1.5% ($1.47) |
| 2026-12-22 18:50 | GRIFFAIN / SOL | healthy | 6 | closed | max-hold-24h | -19.7% ($-19.66) |
| 2026-12-22 18:50 | CLAUDIA / SOL | healthy | 12 | closed | max-hold-24h | -5.9% ($-5.95) |
| 2026-12-22 18:50 | USELESS / SOL | healthy | 15 | closed | max-hold-24h | +8.3% ($8.27) |
| 2026-12-22 18:50 | testicle / SOL | healthy | 16 | closed | price-drop-25 | -26.2% ($-26.21) |
| 2026-12-22 18:50 | mihao / SOL | healthy | 17 | closed | price-drop-25 | -26.3% ($-26.29) |
