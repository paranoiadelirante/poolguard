import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePool, bandForScore } from "../lib/agent.js";
import { normalizeResponse, demoPools, withAnalysis } from "../lib/pools.js";

const NOW = Date.parse("2026-12-13T12:00:00Z");
const hoursAgo = (h) => new Date(NOW - h * 3_600_000).toISOString();

test("brand-new thin pool scores high risk", () => {
  const result = analyzePool(
    {
      name: "SCAM / SOL",
      reserveInUsd: "600",
      volume24hUsd: "90000",
      fdvUsd: "400000",
      priceChange24hPct: "350",
      poolCreatedAt: hoursAgo(0.5),
      buys24h: 2000,
      sells24h: 500,
    },
    NOW,
  );
  assert.equal(result.band, "high");
  assert.ok(result.score >= 80, `expected >= 80, got ${result.score}`);
  assert.equal(result.factors.length, 6);
  for (const factor of result.factors) {
    assert.ok(factor.en.length > 10);
    assert.ok(factor.pt.length > 10);
    assert.ok(factor.points <= factor.max);
  }
});

test("old deep calm pool scores healthier", () => {
  const result = analyzePool(
    {
      name: "SOLID / USDC",
      reserveInUsd: "3000000",
      volume24hUsd: "1200000",
      fdvUsd: "9000000",
      priceChange24hPct: "2.5",
      poolCreatedAt: hoursAgo(24 * 200),
      buys24h: 5000,
      sells24h: 4900,
    },
    NOW,
  );
  assert.equal(result.band, "healthier");
  assert.ok(result.score < 20, `expected < 20, got ${result.score}`);
});

test("mid pool lands in caution band", () => {
  const result = analyzePool(
    {
      name: "MID / SOL",
      reserveInUsd: "30000",
      volume24hUsd: "180000",
      fdvUsd: "700000",
      priceChange24hPct: "55",
      poolCreatedAt: hoursAgo(20),
      buys24h: 1000,
      sells24h: 1300,
    },
    NOW,
  );
  assert.equal(result.band, "caution");
  assert.ok(result.score >= 40 && result.score < 65);
});

test("missing data never crashes and stays in 0-100", () => {
  const result = analyzePool({ name: "EMPTY / SOL" }, NOW);
  assert.ok(result.score >= 0 && result.score <= 100);
  assert.ok(["high", "caution", "healthier"].includes(result.band));
});

test("score is monotonic in liquidity (all else equal)", () => {
  const base = {
    name: "X / SOL",
    volume24hUsd: "50000",
    fdvUsd: "500000",
    priceChange24hPct: "20",
    poolCreatedAt: hoursAgo(48),
    buys24h: 800,
    sells24h: 800,
  };
  const thin = analyzePool({ ...base, reserveInUsd: "2000" }, NOW).score;
  const deep = analyzePool({ ...base, reserveInUsd: "2000000" }, NOW).score;
  assert.ok(thin > deep, `thin ${thin} should exceed deep ${deep}`);
});

test("band thresholds", () => {
  assert.equal(bandForScore(0), "healthier");
  assert.equal(bandForScore(39), "healthier");
  assert.equal(bandForScore(40), "caution");
  assert.equal(bandForScore(64), "caution");
  assert.equal(bandForScore(65), "high");
  assert.equal(bandForScore(100), "high");
});

test("normalizes a CoinGecko onchain payload (real response shape)", () => {
  const payload = {
    data: [
      {
        id: "solana_PoolAddress1111111111111111111111111111111",
        type: "pool",
        attributes: {
          address: "PoolAddress1111111111111111111111111111111",
          name: "BEAT / SOL",
          pool_created_at: "2026-12-12T05:15:17Z",
          base_token_price_usd: "0.00097069",
          fdv_usd: "891210.55",
          market_cap_usd: null,
          price_change_percentage: { h1: "-21.1", h24: "18.975" },
          volume_usd: { h24: "5381569.79" },
          reserve_in_usd: "91177.3455",
          transactions: { h24: { buys: 76348, sells: 71464, unique_traders: 10148 } },
        },
        relationships: {
          base_token: { data: { id: "solana_BaseMint111111111111111111111111111111111", type: "token" } },
          quote_token: { data: { id: "solana_So11111111111111111111111111111111111111112", type: "token" } },
          dex: { data: { id: "pumpswap", type: "dex" } },
        },
      },
    ],
    included: [
      { id: "solana_BaseMint111111111111111111111111111111111", type: "token", attributes: { symbol: "BEAT", name: "Beat", image_url: null } },
      { id: "solana_So11111111111111111111111111111111111111112", type: "token", attributes: { symbol: "SOL", name: "Wrapped SOL" } },
      { id: "pumpswap", type: "dex", attributes: { name: "PumpSwap" } },
    ],
  };
  const [pool] = normalizeResponse(payload);
  assert.equal(pool.name, "BEAT / SOL");
  assert.equal(pool.dex, "PumpSwap");
  assert.equal(pool.baseToken.symbol, "BEAT");
  assert.equal(pool.baseToken.address, "BaseMint111111111111111111111111111111111");
  assert.equal(pool.reserveInUsd, "91177.3455");
  assert.equal(pool.volume24hUsd, "5381569.79");
  assert.equal(pool.buys24h, 76348);
  assert.equal(pool.marketCapUsd, null);

  const [analyzed] = withAnalysis([pool], NOW);
  assert.ok(analyzed.analysis.score >= 0 && analyzed.analysis.score <= 100);
});

test("demo pools are labeled and cover all three bands", () => {
  const pools = withAnalysis(demoPools("trending", NOW), NOW);
  assert.ok(pools.length >= 6);
  assert.ok(pools.every((p) => p.demo === true));
  const bands = new Set(pools.map((p) => p.analysis.band));
  assert.deepEqual([...bands].sort(), ["caution", "healthier", "high"]);
});
