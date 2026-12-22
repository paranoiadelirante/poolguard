// Machine-readable agent card: lets other agents/tools discover what
// PoolGuard does and how to call it, without scraping the UI.
export function agentCard(baseUrl = "https://poolguard-theta.vercel.app") {
  return {
    name: "PoolGuard",
    description:
      "Autonomous read-only risk-scout agent for Solana long-tail DEX pools. Scans trending and newly launched pools via CoinGecko Onchain data, scores risk 0-100 with explained factors, writes a daily brief, and keeps a public paper-signal track record. No wallet, no orders, no custody. Not investment advice.",
    version: "1.5.0",
    homepage: baseUrl,
    repository: "https://github.com/paranoiadelirante/poolguard",
    dataSource: "CoinGecko Onchain API (Solana network) + Solana mainnet RPC (read-only token contract checks)",
    languages: ["en", "pt"],
    capabilities: [
      "scan trending Solana pools with explained risk scores",
      "scan newly launched Solana pools (<24h traps)",
      "risk report for a single pool by address, with data-confidence level and a plain exit check (how big a $100/$500 sale is next to pool liquidity)",
      "token contract checks for a single pool via read-only Solana RPC: can someone still create more tokens (mint authority), freeze accounts (freeze authority), and how concentrated the largest token accounts are, and a drain test (largest account paper value vs pool liquidity) — unknown is reported as could-not-check, never as safe",
      "winner-ideas layer on every report (original implementation, read-only): exit plan with numeric triggers for a browser watchlist with exit alerts, step-by-step reasoning trail with counterfactual, liquidity range guidance (range width + 1% position cap, never provides liquidity), survival milestones (first hour/day/second day) and sellability evidence grade, signal-scout triage (avoid/watch/interesting — never a buy signal)",
      "daily market brief with riskiest/healthier highlights",
      "public paper-signal journal with 1h/6h/24h follow-up; late fills record their real measurement age",
      "public paper bot: fictional $1,000 bankroll, $100 simulated positions, healthy + dip-recovery entries, automatic simulated exits (liquidity -30%, price -25%, score +15, trailing stop, 24h max, disappeared = -100%), slippage and fees charged, expectancy and verdict published — insufficient sample and negative expectancy are labeled, never spun",
      "rich public calibration: every risk band at 1h/6h/24h (median, fell/rose 50%+, disappeared), monotonicity check, weights re-fit only at 30+ measured +24h outcomes per band",
      "Telegram bot code ready (webhook /api/telegram, /check /brief /paper) — dormant until the owner creates the bot and sets env secrets; no account creation, no chat-id store without owner approval",
    ],
    endpoints: [
      { method: "GET", path: "/api/agent", description: "This agent card" },
      { method: "GET", path: "/api/health", description: "Service status and live/demo mode" },
      { method: "GET", path: "/api/pools?source=trending", description: "Trending pools with risk analysis" },
      { method: "GET", path: "/api/pools?source=new", description: "Newly created pools with risk analysis" },
      { method: "GET", path: "/api/pool?address=<pool address>", description: "Full risk report for one pool" },
      { method: "GET", path: "/api/brief", description: "Daily brief: summary, highlights, fresh launches, takeaway" },
      { method: "GET", path: "/api/journal", description: "Public paper-signal record with checkpoints and rich calibration" },
      { method: "GET", path: "/api/paper-bot", description: "Public paper-bot ledger: rules, positions, expectancy, verdict, calibration" },
    ].map((e) => ({ ...e, url: baseUrl + e.path })),
    scoring: {
      scale: "0 (healthier) to 100 (extreme risk)",
      bands: [
        { band: "healthier", range: "0-39" },
        { band: "caution", range: "40-64" },
        { band: "high", range: "65-100" },
      ],
      factors: [
        { key: "liquidity", maxPoints: 30, source: "reserve_in_usd" },
        { key: "age", maxPoints: 20, source: "pool_created_at" },
        { key: "turnover", maxPoints: 18, source: "volume_usd.h24 / reserve_in_usd" },
        { key: "volatility", maxPoints: 14, source: "price_change_percentage.h24" },
        { key: "valuation", maxPoints: 10, source: "fdv_usd / reserve_in_usd" },
        { key: "flow", maxPoints: 8, source: "transactions.h24 buys/sells" },
      ],
      missingData: "Missing inputs count as mid-level risk and are named in dataQuality; they never become real zeros.",
    },
    safety: {
      readOnly: true,
      wallet: false,
      custody: false,
      orders: false,
      investmentAdvice: false,
    },
    provenance:
      "Every score is computed by deterministic rules from CoinGecko fields shown in the report; the journal is committed hourly to git so entries cannot be quietly rewritten.",
  };
}
