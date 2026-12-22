import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzePool } from "../lib/agent.js";
import {
  reasoningTrail, survivalCheck, sellabilityCheck, liquidityGuide,
  exitPlan, evaluateExitAlerts, scoutSignal, scoutScan,
} from "../lib/winner-ideas.js";
import { demoPools, withAnalysis } from "../lib/pools.js";

const NOW = Date.parse("2026-12-22T12:00:00Z");
const pool = (over = {}) => ({
  name: "TEST / SOL", reserveInUsd: "200000", volume24hUsd: "300000",
  fdvUsd: "1000000", marketCapUsd: null, priceUsd: "0.5",
  priceChange24hPct: "5", priceChange1hPct: "1",
  buys24h: 1000, sells24h: 900, uniqueTraders24h: 800,
  poolCreatedAt: new Date(NOW - 72 * 3_600_000).toISOString(), ...over,
});

test("reasoning trail shows every factor step and a counterfactual", () => {
  const a = analyzePool(pool(), NOW);
  assert.equal(a.reasoning.steps.length, 6);
  assert.ok(a.reasoning.steps.every((s) => s.en && s.pt && s.points <= s.max));
  assert.match(a.reasoning.counterfactual.en, /What would change this verdict/);
  assert.match(a.reasoning.counterfactual.pt, /O que mudaria este veredito/);
  const trail = reasoningTrail(pool(), a);
  assert.equal(trail.steps.reduce((s, x) => s + x.points, 0), a.score);
});

test("survival milestones: brand-new, second day, unknown age", () => {
  assert.equal(survivalCheck(pool({ poolCreatedAt: new Date(NOW - 600_000).toISOString() }), NOW).status, "brand-new");
  const day2 = survivalCheck(pool({ poolCreatedAt: new Date(NOW - 30 * 3_600_000).toISOString() }), NOW);
  assert.equal(day2.status, "second-day");
  assert.deepEqual(day2.survived, [1, 6, 24]);
  assert.equal(day2.nextMilestone, 48);
  const unknown = survivalCheck(pool({ poolCreatedAt: null }), NOW);
  assert.equal(unknown.status, "unknown");
  assert.match(unknown.en, /Unknown is not the same as survived/);
});

test("sellability grades evidence, thin, hard, unknown, freeze", () => {
  assert.equal(sellabilityCheck(pool()).grade, "evidence");
  assert.equal(sellabilityCheck(pool({ reserveInUsd: "5000" })).grade, "thin");
  assert.equal(sellabilityCheck(pool({ reserveInUsd: "500" })).grade, "hard");
  assert.equal(sellabilityCheck(pool({ sells24h: 0, reserveInUsd: "50000" })).grade, "hard");
  assert.equal(sellabilityCheck(pool({ reserveInUsd: null })).grade, "unknown");
  const frozen = sellabilityCheck(pool(), { status: "checked", freezeAuthority: "SomeAuthority111" });
  assert.equal(frozen.grade, "exit-can-be-switched-off");
  // Unknown never reads as a yes.
  assert.match(sellabilityCheck(pool({ reserveInUsd: null })).pt, /não como sim/);
});

test("liquidity guide widens with volatility, caps position at 1%, unknown stays unknown", () => {
  const calm = liquidityGuide(pool({ priceChange24hPct: "3" }));
  const wild = liquidityGuide(pool({ priceChange24hPct: "150" }));
  assert.ok(wild.widthPct > calm.widthPct);
  assert.equal(calm.maxPositionUsd, 2000);
  assert.match(calm.en, /never provides liquidity/);
  assert.match(calm.pt, /nunca fornece liquidez/);
  assert.equal(liquidityGuide(pool({ reserveInUsd: null })).status, "unknown");
  assert.match(liquidityGuide(pool({ reserveInUsd: "2000" })).en, /donating exit money/);
});

test("exit plan triggers and evaluator fire only past thresholds", () => {
  const a = analyzePool(pool(), NOW);
  const plan = exitPlan(pool(), a);
  assert.deepEqual(plan.triggers, { liquidityDropPct: 30, priceDropPct: 25, scoreRisePoints: 15 });
  const snap = plan.snapshot;
  assert.equal(evaluateExitAlerts(snap, { priceUsd: 0.49, reserveInUsd: 190000, score: a.score + 5 }).length, 0);
  const fired = evaluateExitAlerts(snap, { priceUsd: 0.3, reserveInUsd: 100000, score: a.score + 20 });
  assert.deepEqual(fired.map((x) => x.key), ["liquidity-drop", "price-drop", "score-rise"]);
  assert.ok(fired.every((x) => x.en && x.pt));
  assert.equal(evaluateExitAlerts(null, null).length, 0);
});

test("scout signal triages avoid/watch/interesting and never says buy", () => {
  const good = analyzePool(pool(), NOW);
  assert.equal(good.signal.signal, "interesting");
  const trap = analyzePool(pool({ reserveInUsd: "300", poolCreatedAt: new Date(NOW - 600_000).toISOString(), priceChange24hPct: "300" }), NOW);
  assert.equal(trap.signal.signal, "avoid");
  for (const s of [good.signal, trap.signal]) {
    assert.match(s.en, /never a reason to buy/);
    assert.match(s.pt, /nunca motivo pra comprar/);
  }
  const scan = scoutScan(withAnalysis(demoPools("trending", NOW), NOW), NOW);
  assert.equal(scan.counts.avoid + scan.counts.watch + scan.counts.interesting, 8);
  assert.ok(scan.interesting.length >= 1);
});

test("winner ideas never change the score and survive missing data", () => {
  const empty = analyzePool({ name: "EMPTY" }, NOW);
  assert.ok(empty.score >= 0 && empty.score <= 100);
  for (const key of ["reasoning", "survival", "sellability", "liquidityGuide", "exitPlan", "signal"]) {
    assert.ok(empty[key], key);
    assert.ok(empty[key].en && empty[key].pt, `${key} bilingual`);
  }
  assert.equal(empty.sellability.grade, "unknown");
});
