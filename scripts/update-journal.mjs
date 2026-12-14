#!/usr/bin/env node
// PoolGuard journal job — records the Daily Brief highlights into
// data/journal.json and fills +1h/+6h/+24h checkpoints, then renders
// docs/signal-journal.md. Runs hourly on GitHub Actions (free) and
// commits the result, so the paper-signal history is public and
// auditable in git. Can also be run by hand:
//
//   node scripts/update-journal.mjs            # update files
//   node scripts/update-journal.mjs --dry-run  # print, write nothing
//
// Data source: the live PoolGuard deployment (which reads CoinGecko
// server-side), so no API key is needed here. Override with
// POOLGUARD_BASE_URL. Paper only — no trades, no wallet, not advice.

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { signalsFromBrief, CHECKPOINTS_HOURS } from "../lib/journal.js";
import {
  mergeJournalSignals,
  applyCheckpoints,
  renderJournalMarkdown,
} from "../lib/journal-server.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const JOURNAL_PATH = join(ROOT, "data", "journal.json");
const DOC_PATH = join(ROOT, "docs", "signal-journal.md");
const BASE = (process.env.POOLGUARD_BASE_URL || "https://poolguard-theta.vercel.app").replace(/\/$/, "");
const DRY_RUN = process.argv.includes("--dry-run");

async function getJson(path) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

async function main() {
  const journal = JSON.parse(await readFile(JOURNAL_PATH, "utf8"));
  const now = Date.now();
  let signals = journal.signals ?? [];

  // 1) Record today's highlights (live data only — never demo pools).
  const briefRes = await getJson("/api/brief");
  if (briefRes.status === 200 && briefRes.body.mode === "live") {
    const before = signals.length;
    signals = mergeJournalSignals(signals, signalsFromBrief(briefRes.body.brief));
    console.log(`brief ${briefRes.body.brief.date}: ${signals.length - before} new signal(s) recorded`);
  } else {
    console.log(`brief unavailable or not live (HTTP ${briefRes.status}); skipping recording`);
  }

  // 2) Price index from the current scan.
  const priceByAddress = new Map();
  for (const source of ["trending", "new"]) {
    const res = await getJson(`/api/pools?source=${source}`);
    if (res.status === 200 && res.body.mode === "live") {
      for (const pool of res.body.pools) {
        if (pool.address && pool.priceUsd) priceByAddress.set(pool.address, pool.priceUsd);
      }
    }
  }
  signals = applyCheckpoints(signals, priceByAddress, { now });

  // 3) For due checkpoints still pending, look the pool up by address.
  //    A 404 there is authoritative: the pool is gone from CoinGecko.
  const dueAddresses = new Set();
  for (const signal of signals) {
    if (!signal.address) continue;
    const ageHours = (now - Date.parse(signal.recordedAt)) / 3_600_000;
    const due = CHECKPOINTS_HOURS.some(
      (h) => ageHours >= h && signal.checkpoints[h].status === "pending",
    );
    if (due) dueAddresses.add(signal.address);
  }
  for (const address of dueAddresses) {
    const res = await getJson(`/api/pool?address=${encodeURIComponent(address)}`);
    if (res.status === 200 && res.body.pool?.priceUsd) {
      // onlyAddress is essential: without it, authoritative mode would
      // mark every other due pool as disappeared (bug fixed 2026-12-14).
      signals = applyCheckpoints(
        signals,
        new Map([[address, res.body.pool.priceUsd]]),
        { now, authoritative: true, onlyAddress: address },
      );
    } else if (res.status === 404) {
      signals = applyCheckpoints(signals, new Map(), {
        now,
        authoritative: true,
        onlyAddress: address,
      });
    } else {
      console.log(`pool lookup ${address}: HTTP ${res.status}; checkpoint left pending`);
    }
  }

  const changed = JSON.stringify(signals) !== JSON.stringify(journal.signals ?? []);
  const updated = {
    ...journal,
    updatedAt: changed ? new Date(now).toISOString() : journal.updatedAt,
    signals,
  };
  const journalText = `${JSON.stringify(updated, null, 2)}\n`;
  const docText = renderJournalMarkdown(updated);

  const filled = signals.reduce(
    (count, s) =>
      count +
      CHECKPOINTS_HOURS.filter((h) => s.checkpoints[h].status === "filled").length,
    0,
  );
  console.log(`journal: ${signals.length} signals, ${filled} checkpoints filled`);

  if (DRY_RUN) {
    console.log("--dry-run: nothing written");
    return;
  }
  await writeFile(JOURNAL_PATH, journalText);
  await writeFile(DOC_PATH, docText);
  console.log("wrote data/journal.json and docs/signal-journal.md");
}

main().catch((error) => {
  console.error(`journal job failed: ${error.message}`);
  process.exit(1);
});
