#!/usr/bin/env node
// PoolGuard paper-bot job — hourly, public, simulated only.
//
// Marks open paper positions against live pools (automatic simulated
// exits), opens new ones only when a pool meets the healthy or
// dip-recovery rules, and writes data/paper-bot.json +
// docs/paper-bot.md. Runs on GitHub Actions and commits the result,
// so the ledger is public and cannot be quietly rewritten.
//
// Data source: the live PoolGuard deployment (CoinGecko server-side),
// so no API key is needed here. Override with POOLGUARD_BASE_URL.
// Fictional money: no wallet, no orders, not financial advice.
//
//   node scripts/update-paper-bot.mjs            # update files
//   node scripts/update-paper-bot.mjs --dry-run  # print, write nothing

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  markPaperPosition, openFromScan, summarizePaperBot, renderPaperBotMarkdown,
} from "../lib/paper-bot.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LEDGER_PATH = join(ROOT, "data", "paper-bot.json");
const DOC_PATH = join(ROOT, "docs", "paper-bot.md");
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
  const ledger = JSON.parse(await readFile(LEDGER_PATH, "utf8"));
  const now = Date.now();
  let positions = ledger.positions ?? [];

  // 1) Current scan (live only — never trade paper on demo data).
  const scanByAddress = new Map();
  let live = false;
  for (const source of ["trending", "new"]) {
    const res = await getJson(`/api/pools?source=${source}`);
    if (res.status === 200 && res.body.mode === "live") {
      live = true;
      for (const pool of res.body.pools) {
        if (pool.address) scanByAddress.set(pool.address, pool);
      }
    }
  }
  if (!live) {
    console.log("live scan unavailable; paper bot left untouched");
    return;
  }

  // 2) Mark open positions; look up by address when not in the scan.
  //    A 404 there is authoritative: the pool disappeared = total loss.
  const marked = [];
  for (const position of positions) {
    if (position.status !== "open") { marked.push(position); continue; }
    let current = scanByAddress.get(position.address) ?? null;
    if (!current) {
      const res = await getJson(`/api/pool?address=${encodeURIComponent(position.address)}`);
      if (res.status === 200 && res.body.pool) current = res.body.pool;
      else if (res.status === 404) current = null;
      else {
        console.log(`pool lookup ${position.address}: HTTP ${res.status}; position left open`);
        marked.push(position);
        continue;
      }
    }
    marked.push(markPaperPosition(position, current, now));
  }
  positions = marked;

  // 3) Open new positions from the scan, caps and rules enforced.
  const { positions: withNew, opened } = openFromScan(
    positions, [...scanByAddress.values()], now,
  );
  positions = withNew;

  const summary = summarizePaperBot(positions);
  console.log(
    `paper bot: opened ${opened.length}, open ${summary.open}, closed ${summary.closed}, `
    + `paper PnL $${summary.totalPnlUsd.toFixed(2)}, verdict ${summary.verdict.status}`,
  );
  for (const p of opened) console.log(`  opened ${p.strategy} ${p.name} score ${p.entryScore}`);

  const changed = JSON.stringify(positions) !== JSON.stringify(ledger.positions ?? []);
  const updated = {
    ...ledger,
    updatedAt: changed ? new Date(now).toISOString() : ledger.updatedAt,
    positions,
  };
  if (DRY_RUN) {
    console.log("--dry-run: nothing written");
    return;
  }
  await writeFile(LEDGER_PATH, `${JSON.stringify(updated, null, 2)}\n`);
  await writeFile(DOC_PATH, renderPaperBotMarkdown(updated));
  console.log("wrote data/paper-bot.json and docs/paper-bot.md");
}

main().catch((error) => {
  console.error(`paper-bot job failed: ${error.message}`);
  process.exit(1);
});
