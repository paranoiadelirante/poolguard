import test from "node:test";
import assert from "node:assert/strict";
import { analyzePool, dataQuality, exitCheck } from "../lib/agent.js";
import { applyCheckpoints, renderJournalMarkdown } from "../lib/journal-server.js";

const NOW = Date.parse("2026-12-14T21:00:00Z");
const fullPool = {
  name: "TEST / SOL",
  reserveInUsd: "5000",
  volume24hUsd: "20000",
  fdvUsd: "400000",
  priceChange24hPct: "30",
  poolCreatedAt: new Date(NOW - 5 * 3_600_000).toISOString(),
  buys24h: 100,
  sells24h: 90,
};

test("data confidence is high only when every input is present", () => {
  const quality = dataQuality(fullPool, NOW);
  assert.equal(quality.level, "high");
  assert.equal(quality.fieldsPresent, 6);
  assert.deepEqual(quality.missing, []);

  const sparse = dataQuality({ reserveInUsd: "5000" }, NOW);
  assert.equal(sparse.level, "low");
  assert.ok(sparse.missing.includes("headline value (FDV)"));
  assert.match(sparse.en, /rough guide/);
  assert.match(sparse.pt, /referência aproximada/);
});

test("exit check compares a plain sale with the money in the pool", () => {
  const thin = exitCheck({ reserveInUsd: "2000" });
  assert.equal(thin.sales[1].amountUsd, 500);
  assert.equal(thin.sales[1].shareOfLiquidityPct, 25);
  assert.match(thin.en, /big bite/);
  assert.match(thin.pt, /mordida grande/);

  const deep = exitCheck({ reserveInUsd: "2000000" });
  assert.match(deep.en, /Small next to the pool/);

  const unknown = exitCheck({});
  assert.deepEqual(unknown.sales, []);
  assert.match(unknown.en, /no honest way/);
});

test("analysis carries confidence and exit check without changing the score inputs", () => {
  const analysis = analyzePool(fullPool, NOW);
  assert.equal(analysis.dataQuality.level, "high");
  assert.equal(analysis.exitCheck.sales.length, 2);
  assert.ok(analysis.score >= 0 && analysis.score <= 100);
});

function signal(address, recordedAt) {
  return {
    id: `2026-12-13:healthier:${address}`,
    kind: "healthier",
    name: `${address} / SOL`,
    address,
    recordedAt,
    entryPriceUsd: 1,
    entryLiquidityUsd: 100000,
    entryScore: 10,
    entryBand: "healthier",
    checkpoints: { 1: { status: "pending" }, 6: { status: "pending" }, 24: { status: "pending" } },
  };
}

test("filling one pool by address never marks other pools as disappeared", () => {
  // Regression: the journal job used authoritative mode for a single
  // looked-up pool without scoping it, so every other due pool was
  // recorded as gone. The job now passes onlyAddress.
  const recordedAt = new Date(NOW - 30 * 3_600_000).toISOString();
  const signals = [signal("AAA", recordedAt), signal("BBB", recordedAt)];
  const updated = applyCheckpoints(signals, new Map([["AAA", 2]]), {
    now: NOW,
    authoritative: true,
    onlyAddress: "AAA",
  });
  assert.equal(updated[0].checkpoints[24].status, "filled");
  assert.equal(updated[1].checkpoints[1].status, "pending");
  assert.equal(updated[1].checkpoints[24].status, "pending");
});

test("late checkpoint fills record the real measurement age", () => {
  const recordedAt = new Date(NOW - 14 * 3_600_000).toISOString();
  const [updated] = applyCheckpoints([signal("AAA", recordedAt)], new Map([["AAA", 0.5]]), {
    now: NOW,
  });
  assert.equal(updated.checkpoints[1].status, "filled");
  assert.equal(updated.checkpoints[1].late, true);
  assert.equal(updated.checkpoints[1].measuredAgeHours, 14);
  assert.equal(updated.checkpoints[24].status, "pending");

  const onTimeAt = Date.parse(recordedAt) + 1.5 * 3_600_000;
  const [onTime] = applyCheckpoints([signal("AAA", recordedAt)], new Map([["AAA", 0.5]]), {
    now: onTimeAt,
  });
  assert.equal(onTime.checkpoints[1].late, false);
});

test("public journal markdown discloses late fills and the fixed bug", () => {
  const recordedAt = new Date(NOW - 14 * 3_600_000).toISOString();
  const signals = applyCheckpoints([signal("AAA", recordedAt)], new Map([["AAA", 0.5]]), {
    now: NOW,
  });
  const markdown = renderJournalMarkdown({ updatedAt: new Date(NOW).toISOString(), signals });
  assert.match(markdown, /measured late at \+14h/);
  assert.match(markdown, /Corrections stay visible/);
});
