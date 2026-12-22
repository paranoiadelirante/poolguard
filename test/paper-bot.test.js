import { test } from "node:test";
import assert from "node:assert/strict";
import {
  entrySignal, openPaperPosition, markPaperPosition, openFromScan,
  summarizePaperBot, calibrationReport, slippagePct, PAPER_RULES,
} from "../lib/paper-bot.js";
import {
  parseTelegramUpdate, routeTelegramCommand, helpText,
} from "../lib/telegram.js";

const NOW = Date.parse("2026-12-22T18:00:00Z");
const hoursAgo = (h) => new Date(NOW - h * 3_600_000).toISOString();
const healthyPool = {
  name: "CALM / SOL", address: "A".repeat(40), dex: "Raydium",
  priceUsd: 1, reserveInUsd: 100_000, volume24hUsd: 50_000,
  priceChange24hPct: 5, sells24h: 100, poolCreatedAt: hoursAgo(72),
};
const dipPool = {
  ...healthyPool, name: "DIP / SOL", address: "B".repeat(40),
  priceChange24hPct: -55, reserveInUsd: 40_000, poolCreatedAt: hoursAgo(30),
};

test("entry rules: healthy, dip-recovery with live exit, death rejected, unknown rejected", () => {
  assert.equal(entrySignal(healthyPool, { score: 20 }, NOW).strategy, "healthy");
  assert.equal(entrySignal(dipPool, { score: 55 }, NOW).strategy, "dip-recovery");
  // Brutal drop but liquidity gone = death, not a discount.
  assert.equal(entrySignal({ ...dipPool, reserveInUsd: 2_000 }, { score: 55 }, NOW).strategy, null);
  // No sells today = exit unproven.
  assert.equal(entrySignal({ ...dipPool, sells24h: 0 }, { score: 55 }, NOW).strategy, null);
  // Missing data never opens.
  assert.equal(entrySignal({ ...healthyPool, reserveInUsd: null }, { score: 20 }, NOW).strategy, null);
  assert.equal(entrySignal(healthyPool, {}, NOW).strategy, null);
});

test("automatic exits fire: liquidity, price, score, take-profit, trailing, max-hold, disappeared", () => {
  const open = () => openPaperPosition(healthyPool, { score: 20 }, "healthy", NOW);
  const at = (patch, hours = 2) => markPaperPosition(
    open(),
    { priceUsd: 1, reserveInUsd: 100_000, analysis: { score: 20 }, ...patch },
    NOW + hours * 3_600_000,
  );
  assert.equal(at({ reserveInUsd: 65_000 }).exit.reason, "liquidity-drop-30");
  assert.equal(at({ priceUsd: 0.7 }).exit.reason, "price-drop-25");
  assert.equal(at({ analysis: { score: 36 } }).exit.reason, "score-rise-15");
  assert.equal(at({ priceUsd: 1.7 }).exit.reason, "take-profit-60");
  assert.equal(at({}, 25).exit.reason, "max-hold-24h");
  assert.equal(at({}).status, "open");
  const gone = markPaperPosition(open(), null, NOW + 3_600_000);
  assert.equal(gone.exit.reason, "pool-disappeared");
  assert.equal(gone.exit.pnlUsd, -100);
  // Trailing: peak +40% recorded, then -20% from peak exits.
  let pos = markPaperPosition(open(), { priceUsd: 1.4, reserveInUsd: 100_000, analysis: { score: 20 } }, NOW + 3_600_000);
  assert.equal(pos.status, "open");
  pos = markPaperPosition(pos, { priceUsd: 1.1, reserveInUsd: 100_000, analysis: { score: 20 } }, NOW + 2 * 3_600_000);
  assert.equal(pos.exit.reason, "trailing-stop");
});

test("costs are charged: flat price still loses slippage + fees, thin pool slips more", () => {
  assert.ok(slippagePct(100, 5_000) > slippagePct(100, 500_000));
  const pos = openPaperPosition(healthyPool, { score: 20 }, "healthy", NOW);
  const closed = markPaperPosition(
    pos, { priceUsd: 1, reserveInUsd: 100_000, analysis: { score: 20 } }, NOW + 25 * 3_600_000,
  );
  assert.ok(closed.exit.netChangePct < 0, "flat trade must lose after costs");
  assert.ok(closed.exit.pnlUsd < 0);
});

test("openFromScan respects max-open, duplicates, healthiest first", () => {
  const pools = Array.from({ length: 8 }, (_, i) => ({
    ...healthyPool, name: `P${i} / SOL`, address: String(i).repeat(40),
    analysis: { score: 30 - i },
  }));
  const { positions, opened } = openFromScan([], pools, NOW);
  assert.equal(opened.length, PAPER_RULES.maxOpen);
  assert.equal(opened[0].entryScore, 23);
  const again = openFromScan(positions, pools, NOW + 3_600_000);
  assert.equal(again.opened.length, 0);
});

test("summary labels small sample and negative expectancy honestly", () => {
  assert.equal(summarizePaperBot([]).verdict.status, "insufficient-sample");
  const losers = Array.from({ length: 30 }, (_, i) => {
    const pos = openPaperPosition(
      { ...healthyPool, address: String(i % 10).repeat(40) }, { score: 20 }, "healthy", NOW,
    );
    return markPaperPosition(pos, null, NOW + 3_600_000);
  });
  const summary = summarizePaperBot(losers);
  assert.equal(summary.verdict.status, "negative-paper-expectancy");
  assert.equal(summary.expectancyUsdPerTrade, -100);
  assert.equal(summary.byExitReason["pool-disappeared"], 30);
});

test("calibration report: horizons, monotonicity, refit gate", () => {
  const signal = (band, change) => ({
    entryBand: band, demo: false,
    checkpoints: {
      1: { status: "filled", changePct: change / 2 },
      6: { status: "filled", changePct: change },
      24: { status: "filled", changePct: change },
    },
  });
  const report = calibrationReport([
    signal("healthier", -5), signal("caution", -30), signal("high", -70),
  ]);
  assert.equal(report.bands.high.horizons[24].fellHalfOrMore, 1);
  assert.equal(report.monotonicAt24h, true);
  assert.equal(report.readyToRefit, false);
});

test("telegram: parse, route check/brief/paper, bad address, no token needed to test", async () => {
  assert.deepEqual(
    parseTelegramUpdate({ message: { chat: { id: 7 }, text: "/check abc" } }),
    { chatId: 7, command: "check", arg: "abc" },
  );
  const loaders = {
    poolByAddress: async () => ({
      name: "CALM / SOL", address: "A".repeat(40),
      analysis: {
        score: 20, band: "healthier", verdict: { en: "Calmer than most." },
        sellability: { en: "Can you sell? Evidence today." },
        survival: { en: "Survival: lived through its first day." },
        exitPlan: { en: "Exit plan: liquidity -30%." },
      },
    }),
    brief: async () => ({
      date: "2026-12-22", takeaway: { en: "Mostly traps." },
      summary: { scanned: 40, highRisk: 8, medianScore: 56 },
    }),
    paperSummary: async () => summarizePaperBot([]),
  };
  const check = await routeTelegramCommand(
    { chatId: 7, command: "check", arg: "A".repeat(40) }, loaders, "https://example.test",
  );
  assert.match(check, /risk 20\/100/);
  assert.match(check, /Not financial advice/);
  const bad = await routeTelegramCommand(
    { chatId: 7, command: "check", arg: "BONK" }, loaders, "https://example.test",
  );
  assert.match(bad, /full Solana pool address/);
  assert.match(await routeTelegramCommand({ chatId: 7, command: "paper", arg: "" }, loaders, "https://example.test"), /insufficient|Only 0/);
  assert.match(helpText(), /never your wallet|no wallet/);
});
