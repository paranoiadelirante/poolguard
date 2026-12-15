import { test } from "node:test";
import assert from "node:assert/strict";
import { demoPools, withAnalysis } from "../lib/pools.js";
import { buildBrief } from "../lib/brief.js";
import {
  signalsFromBrief,
  mergeSignals,
  followUp,
  summarize,
  priceChangePct,
} from "../lib/journal.js";

const NOW = Date.parse("2026-12-13T14:00:00Z");

function demoBrief() {
  return buildBrief({
    trending: withAnalysis(demoPools("trending", NOW), NOW),
    newPools: withAnalysis(demoPools("new", NOW), NOW),
    now: NOW,
    siteUrl: "https://poolguard-theta.vercel.app/",
  });
}

test("brief dedupes pools and counts bands", () => {
  const brief = demoBrief();
  // Demo trending and new lists contain the same 8 pools.
  assert.equal(brief.summary.scanned, 8);
  const { high, caution, healthier } = brief.summary.counts;
  assert.equal(high + caution + healthier, 8);
  assert.ok(brief.summary.medianScore >= 0 && brief.summary.medianScore <= 100);
  assert.equal(brief.date, "2026-12-13");
});

test("brief riskiest/healthier are ordered, disjoint, with grounded reasons", () => {
  const brief = demoBrief();
  assert.equal(brief.riskiest.length, 3);
  assert.equal(brief.healthier.length, 3);
  const riskScores = brief.riskiest.map((p) => p.score);
  assert.deepEqual(riskScores, [...riskScores].sort((a, b) => b - a));
  const healthyScores = brief.healthier.map((p) => p.score);
  assert.deepEqual(healthyScores, [...healthyScores].sort((a, b) => a - b));
  const overlap = brief.riskiest.filter((r) =>
    brief.healthier.some((h) => h.address === r.address),
  );
  assert.equal(overlap.length, 0);
  for (const entry of [...brief.riskiest, ...brief.healthier]) {
    assert.ok(entry.reasons.length >= 1);
    for (const reason of entry.reasons) {
      assert.ok(reason.en.length > 10 && reason.pt.length > 10);
    }
  }
  assert.ok(brief.riskiest[0].score > brief.healthier[0].score);
});

test("brief flags fresh launches under 1h and writes a takeaway", () => {
  const brief = demoBrief();
  assert.ok(brief.freshLaunches.length >= 1);
  for (const entry of brief.freshLaunches) {
    assert.ok(entry.ageHours < 1);
  }
  assert.ok(brief.takeaway.en.includes("median") || brief.takeaway.en.includes("high risk"));
  assert.ok(brief.takeaway.pt.length > 20);
});

test("share text is compact, bilingual, no auto tags", () => {
  const brief = demoBrief();
  for (const lang of ["en", "pt"]) {
    const text = brief.shareText[lang];
    assert.ok(text.includes("PoolGuard"));
    assert.ok(text.includes("2026-12-13"));
    assert.ok(!text.includes("@"), "must not tag anyone automatically");
    assert.ok(text.length < 500, `share text too long: ${text.length}`);
  }
  assert.ok(brief.shareText.en.includes("Not investment advice"));
  assert.ok(brief.shareText.pt.includes("Não é recomendação"));
});

test("brief survives empty input", () => {
  const brief = buildBrief({ trending: [], newPools: [], now: NOW });
  assert.equal(brief.summary.scanned, 0);
  assert.equal(brief.riskiest.length, 0);
  assert.ok(brief.takeaway.en.length > 10);
});

test("journal records brief highlights once per day", () => {
  const brief = demoBrief();
  const signals = signalsFromBrief(brief);
  assert.equal(signals.length, 6);
  assert.equal(signals.filter((s) => s.kind === "healthier").length, 3);
  assert.equal(signals.filter((s) => s.kind === "riskiest").length, 3);
  for (const signal of signals) {
    assert.ok(signal.entryPriceUsd > 0);
    assert.ok(signal.entryScore >= 0 && signal.entryScore <= 100);
  }
  const merged = mergeSignals(signals, signalsFromBrief(brief));
  assert.equal(merged.length, 6, "same-day re-record must not duplicate");
});

test("follow-up computes change and marks disappeared pools", () => {
  const brief = demoBrief();
  const signals = signalsFromBrief(brief);
  const later = Date.parse(brief.generatedAt) + 7 * 3_600_000;
  // Current scan: only the first healthier pool remains, price doubled.
  const survivor = brief.healthier[0];
  const current = [{ ...survivor, priceUsd: String(Number(survivor.priceUsd) * 2) }];
  const followed = followUp(signals, current, later);
  const survivorSignal = followed.find((s) => s.address === survivor.address);
  assert.equal(survivorSignal.inCurrentScan, true);
  assert.ok(Math.abs(survivorSignal.changePct - 100) < 0.001);
  assert.deepEqual(survivorSignal.checkpointsDue, [1, 6]);
  const gone = followed.filter((s) => !s.inCurrentScan);
  assert.equal(gone.length, 5);
  assert.ok(gone.every((s) => s.changePct === null));

  const summary = summarize(followed);
  assert.equal(summary.healthier.recorded, 3);
  assert.equal(summary.healthier.measured, 1);
  assert.equal(summary.riskiest.disappeared, 3);
});

test("priceChangePct guards bad data", () => {
  assert.equal(priceChangePct(100, 150), 50);
  assert.equal(priceChangePct(0, 150), null);
  assert.equal(priceChangePct(null, 150), null);
  assert.equal(priceChangePct(100, "x"), null);
  assert.equal(priceChangePct(100, null), null); // missing later price is not -100%
});

import { calibrationByBand } from "../lib/journal-server.js";
test("calibration measures bands at +24h without inventing outcomes", () => {
  const sig = (band, change, status="filled") => ({ entryBand: band, demo:false, checkpoints:{24:{status, changePct:change}} });
  const cal = calibrationByBand([sig("healthier",-10), sig("healthier",5), sig("high",-80), sig("high",null,"disappeared"), sig("caution",-60)]);
  assert.equal(cal.bands.healthier.measured24h, 2);
  assert.equal(cal.bands.high.fellHalfOrMore, 1);
  assert.equal(cal.bands.high.disappeared, 1);
  assert.equal(cal.totalMeasured24h, 4);
  assert.equal(cal.smallSample, true);
});
