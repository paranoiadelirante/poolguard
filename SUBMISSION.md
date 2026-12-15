# Superteam Earn submission — Long Tail Hackathon

**Track:** AI Agents (alternative fit: Analytics, Data & Media)
**Deadline:** December 15, 2026, 23:59 UTC

## Project name

PoolGuard — Solana Long-Tail Risk Agent

## Short description (one line)

An autonomous agent that scans Solana's trending and newly launched DEX
pools via the CoinGecko Onchain API, scores each pool's risk from 0–100,
and explains why in plain English and Portuguese.

## Long description

Every day, thousands of new tokens launch on Solana and most go to zero
within hours. The onchain data needed to spot the traps — liquidity depth,
pool age, volume churn, FDV vs real depth, buy/sell flow — exists, but
almost nobody reads raw pool metrics before aping in.

PoolGuard is an autonomous risk-scout agent built on the CoinGecko
Onchain API. It continuously pulls Solana's trending pools and newly
created pools, runs each one through a six-factor scoring engine
(liquidity, age, volume/liquidity churn, volatility, FDV vs liquidity, and
buy/sell flow), and produces a 0–100 risk score with a band — Healthier,
Caution, or High risk — plus a written report explaining every factor in
plain language, in both English and Portuguese.

The agent also acts on its own, daily. The **Daily Brief** scans
trending + new pools without being asked and writes a dated,
plain-language report: scan summary, the 3 riskiest pools with reasons,
the 3 healthier pools with reasons, fresh launches under 1 hour old
flagged, and a one-line market takeaway — every claim computed from the
CoinGecko numbers shown beside it, in EN and PT, with a shareable text
version. And it keeps itself honest: a **Track record** signal journal
records each day's highlighted pools as paper signals (timestamp, price,
liquidity, risk score) and follows them up at 1h / 6h / 24h, in the app
and in a public journal file seeded from the live scan. Paper only — the
point is to prove or disprove, in public, whether the risk filter has
value before anyone risks money on it.

The dashboard is bilingual (EN/PT toggle) and mobile-friendly, with
search, minimum-liquidity and pool-age filters, and sorting by risk,
volume, liquidity, or age. It is deliberately read-only: no wallet
connection, no orders, no custody, and a clear "not investment advice"
disclaimer. The goal is to help people — especially the underserved
Brazilian trading community — avoid the traps in Solana's long tail, not to
tell them what to buy.

The scoring engine is deterministic and auditable: every point in the score
is explained from the pool's own numbers, with unit tests covering extreme,
mid, and healthy pools. Each report also states its data confidence (how
many of the six inputs were actually present; missing inputs are named and
count as mid-level risk) and a plain exit check — how big a $100/$500 sale
is next to all the money in the pool — with no price-impact model or false
precision. The public journal records the real measurement age whenever a
1h/6h/24h check is filled late, so a late price is never presented as the
on-time outcome; a journal bug found and fixed on 2026-12-14 (it could mark
other pools as disappeared while filling one pool) is disclosed in the
journal itself, with a regression test. Responses are cached to respect
Demo plan rate limits, errors (invalid key, rate limit) are surfaced
clearly, and a clearly labeled demo mode lets anyone explore the agent
without an API key.

## How it uses the CoinGecko API

CoinGecko's Onchain API is the core data source, called server-side with a
Demo key (`x-cg-demo-api-key` header, key from environment variable, never
hardcoded or exposed to the browser):

- `GET /api/v3/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex`
- `GET /api/v3/onchain/networks/solana/new_pools?include=base_token,quote_token,dex`

Fields used per pool: `reserve_in_usd`, `volume_usd.h24`,
`pool_created_at`, `price_change_percentage.h24`, `fdv_usd`,
`market_cap_usd`, `base_token_price_usd`, and `transactions.h24`
(buys/sells/unique traders). "Data by CoinGecko" attribution is shown in
the UI footer.

## How it uses Solana

All data is Solana onchain DEX pool data (Raydium, Orca, Meteora, PumpSwap
and others) for the `solana` network: pool addresses, base/quote token
mints, reserves, and transaction flow. Each pool links out to GeckoTerminal
for onchain verification. The agent is read-only by design — it analyzes
Solana pools without custody or order execution.

## What was built during the hackathon

Everything: the CoinGecko onchain integration, the six-factor risk agent
with bilingual report generation, the autonomous Daily Brief, the paper
signal journal / Track record, the bilingual dashboard with filters and
detail view, demo mode, 60-second caching and error handling, data-confidence
and exit-check reporting, a check-any-pool tool on the first screen (paste
any Solana pool address, get the full risk report), public calibration of
the score against real +24h outcomes per risk band (small sample labeled),
and the unit test suite (35 tests). Zero-dependency Node.js (18+) so it runs anywhere with
`npm start`.

## Links

- Live demo: https://poolguard-theta.vercel.app/
- GitHub repo (public): https://github.com/paranoiadelirante/poolguard
- Demo video (2:31, public): https://youtu.be/T0-6_DVNMJg
- X / Twitter: @AugustoJessey

## Team

- Jessey — builder (Brazil)
- Built with AI coding assistance for development,
  testing, and documentation.

---

## Final form fields (copy-paste for Superteam Earn)

**Title / project name:**
PoolGuard — Solana Long-Tail Risk Agent

**Track:** AI Agents

**Short description:**
An autonomous agent that scans Solana's trending and newly launched DEX pools via the CoinGecko Onchain API, scores each pool's risk from 0–100, and explains why in plain English and Portuguese.

**Long description:** use the "Long description" section above, verbatim.

**Live demo URL:**
https://poolguard-theta.vercel.app/

**GitHub repo URL:**
https://github.com/paranoiadelirante/poolguard

**Demo video URL (2:31, public):**
https://youtu.be/T0-6_DVNMJg

**X / Twitter handle:**
@AugustoJessey

**How CoinGecko API is used:**
CoinGecko's Onchain API is the core data source, called server-side with a Demo key (`x-cg-demo-api-key` header, key from environment variable, never hardcoded or exposed to the browser): `GET /api/v3/onchain/networks/solana/trending_pools?include=base_token,quote_token,dex` and `GET /api/v3/onchain/networks/solana/new_pools?include=base_token,quote_token,dex`. Fields used per pool: `reserve_in_usd`, `volume_usd.h24`, `pool_created_at`, `price_change_percentage.h24`, `fdv_usd`, `market_cap_usd`, `base_token_price_usd`, and `transactions.h24` (buys/sells/unique traders). Every risk factor, the Daily Brief, and the signal journal are computed from these fields. "Data by CoinGecko" attribution is shown in the UI footer and README.

**How Solana is used:**
All data is Solana onchain DEX pool data (Raydium, Orca, Meteora, PumpSwap and others) for the `solana` network: pool addresses, base/quote token mints, reserves, and transaction flow. The agent is tuned for Solana's long tail — tokens launching every minute, thin liquidity, bot churn — and each pool links out to GeckoTerminal for onchain verification. Read-only by design: no wallet, no custody, no order execution.
