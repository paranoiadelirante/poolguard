import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePool, watchFlags } from "../lib/agent.js";
import { fetchPoolByAddress } from "../lib/pools.js";
import {
  mergeJournalSignals,
  applyCheckpoints,
  summarizeJournal,
  renderJournalMarkdown,
} from "../lib/journal-server.js";

const HOUR = 3_600_000;
const T0 = Date.parse("2026-12-13T12:00:00.000Z");

function signal(overrides = {}) {
  return {
    id: "2026-12-13:healthier:Addr111",
    kind: "healthier",
    name: "TEST / SOL",
    address: "Addr111",
    dex: "Raydium",
    demo: false,
    recordedAt: new Date(T0).toISOString(),
    entryPriceUsd: 1,
    entryLiquidityUsd: 100_000,
    entryScore: 20,
    entryBand: "healthier",
    ...overrides,
  };
}

test("watch flags catch 1h spikes, few traders and low float without touching the score", () => {
  const pool = {
    name: "X / SOL",
    reserveInUsd: "500000",
    volume24hUsd: "400000",
    fdvUsd: "5000000",
    marketCapUsd: "500000",
    priceChange24hPct: "10",
    priceChange1hPct: "80",
    poolCreatedAt: new Date(T0 - 72 * HOUR).toISOString(),
    buys24h: 900,
    sells24h: 800,
    uniqueTraders24h: 12,
  };
  const flags = watchFlags(pool);
  assert.deepEqual(
    flags.map((f) => f.key),
    ["momentum-1h", "few-traders", "low-float"],
  );
  assert.ok(flags.every((f) => f.en && f.pt));

  const calm = { ...pool, priceChange1hPct: "2", uniqueTraders24h: 900, marketCapUsd: "4500000" };
  assert.equal(watchFlags(calm).length, 0);
  // Score is computed from the six factors only — flags never change it.
  assert.equal(analyzePool(pool, T0).score, analyzePool(calm, T0).score);
  assert.equal(analyzePool(pool, T0).flags.length, 3);
});

test("fetchPoolByAddress normalizes a single-pool CoinGecko payload", async () => {
  const payload = {
    data: {
      id: "solana_Addr111",
      type: "pool",
      attributes: {
        address: "Addr111",
        name: "TEST / SOL",
        pool_created_at: "2026-12-13T10:00:00Z",
        base_token_price_usd: "0.5",
        fdv_usd: "1000000",
        reserve_in_usd: "50000",
        volume_usd: { h24: "20000" },
        price_change_percentage: { h24: "5", h1: "1" },
        transactions: { h24: { buys: 10, sells: 9, unique_traders: 15 } },
      },
      relationships: {
        base_token: { data: { id: "solana_Tok111" } },
        quote_token: { data: { id: "solana_So111" } },
        dex: { data: { id: "raydium" } },
      },
    },
    included: [
      { id: "solana_Tok111", attributes: { symbol: "TEST", name: "Test" } },
      { id: "raydium", attributes: { name: "Raydium" } },
    ],
  };
  let seenUrl = "";
  const pool = await fetchPoolByAddress("Addr111", "key", async (url) => {
    seenUrl = url;
    return { ok: true, status: 200, json: async () => payload };
  });
  assert.match(seenUrl, /\/onchain\/networks\/solana\/pools\/Addr111\?include=/);
  assert.equal(pool.address, "Addr111");
  assert.equal(pool.dex, "Raydium");
  assert.equal(pool.uniqueTraders24h, 15);
});

test("fetchPoolByAddress surfaces 404 as a typed error", async () => {
  await assert.rejects(
    fetchPoolByAddress("Nope", "key", async () => ({
      ok: false,
      status: 404,
      json: async () => ({}),
    })),
    (error) => error.status === 404,
  );
});

test("journal merge keeps the first record and its checkpoints", () => {
  const existing = applyCheckpoints([signal()], { Addr111: 1.1 }, { now: T0 + HOUR });
  const merged = mergeJournalSignals(existing, [
    signal({ entryPriceUsd: 2 }),
    signal({ id: "2026-12-13:riskiest:Addr222", kind: "riskiest", address: "Addr222" }),
  ]);
  assert.equal(merged.length, 2);
  const kept = merged.find((s) => s.address === "Addr111");
  assert.equal(kept.entryPriceUsd, 1);
  assert.equal(kept.checkpoints[1].status, "filled");
});

test("checkpoints fill only when due, with the real change", () => {
  const early = applyCheckpoints([signal()], { Addr111: 2 }, { now: T0 + 30 * 60_000 });
  assert.equal(early[0].checkpoints[1].status, "pending");

  const at6h = applyCheckpoints([signal()], { Addr111: 1.5 }, { now: T0 + 6 * HOUR });
  assert.equal(at6h[0].checkpoints[1].status, "filled");
  assert.equal(at6h[0].checkpoints[1].changePct, 50);
  assert.equal(at6h[0].checkpoints[6].status, "filled");
  assert.equal(at6h[0].checkpoints[24].status, "pending");
});

test("disappeared pools are recorded, scan absence alone is not a verdict", () => {
  const gone = applyCheckpoints([signal()], {}, {
    now: T0 + 2 * HOUR,
    authoritative: true,
    onlyAddress: "Addr111",
  });
  assert.equal(gone[0].checkpoints[1].status, "disappeared");

  const other = applyCheckpoints(
    [signal(), signal({ id: "x", address: "Addr222" })],
    {},
    { now: T0 + 2 * HOUR, authoritative: true, onlyAddress: "Addr111" },
  );
  assert.equal(other.find((s) => s.address === "Addr222").checkpoints[1].status, "pending");

  const notInScan = applyCheckpoints([signal()], {}, { now: T0 + 30 * HOUR });
  assert.equal(notInScan[0].checkpoints[24].status, "pending");
  const closed = applyCheckpoints([signal()], {}, { now: T0 + 49 * HOUR });
  assert.equal(closed[0].checkpoints[24].status, "not-in-scan");
});

test("journal summary and markdown render the public record", () => {
  const signals = applyCheckpoints(
    [
      signal(),
      signal({ id: "2026-12-13:riskiest:Addr222", kind: "riskiest", address: "Addr222", entryBand: "high", entryScore: 80 }),
    ],
    { Addr111: 1.2, Addr222: 0.5 },
    { now: T0 + 25 * HOUR },
  );
  const summary = summarizeJournal(signals);
  assert.equal(summary.healthier.measured24h, 1);
  assert.ok(Math.abs(summary.healthier.medianChange24hPct - 20) < 1e-9);
  assert.equal(summary.riskiest.medianChange24hPct, -50);

  const md = renderJournalMarkdown({
    updatedAt: new Date(T0 + 25 * HOUR).toISOString(),
    signals,
  });
  assert.match(md, /TEST \/ SOL/);
  assert.match(md, /\+20\.0%/);
  assert.match(md, /-50\.0%/);
  assert.match(md, /Paper only/);
  assert.match(md, /\?pool=Addr111/);
});
