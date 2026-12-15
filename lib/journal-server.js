// PoolGuard public signal journal — server-side record.
//
// The Daily Brief highlights are recorded once per day into
// data/journal.json, which lives in the public GitHub repository. A
// scheduled GitHub Actions job (hourly, free) runs
// scripts/update-journal.mjs: it records today's highlights from the
// live brief and fills the +1h / +6h / +24h checkpoints with whatever
// the price actually did. Every fill is a git commit, so the history
// is public and cannot be quietly rewritten.
//
// Paper only: no trades, no wallet, no custody. Not financial advice.

import { CHECKPOINTS_HOURS, priceChangePct } from "./journal.js";

export function withCheckpoints(signal) {
  const checkpoints = {};
  for (const hours of CHECKPOINTS_HOURS) {
    checkpoints[hours] = signal.checkpoints?.[hours] ?? { status: "pending" };
  }
  return { ...signal, checkpoints };
}

/**
 * Merge incoming signals into the journal. First record stands: an
 * existing signal (same pool/kind/day) is never overwritten, and its
 * already-filled checkpoints are preserved.
 */
export function mergeJournalSignals(existing, incoming) {
  const byId = new Map(existing.map((s) => [s.id, withCheckpoints(s)]));
  for (const signal of incoming) {
    if (!byId.has(signal.id)) byId.set(signal.id, withCheckpoints(signal));
  }
  return [...byId.values()].sort(
    (a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt),
  );
}

/**
 * Fill due checkpoints from a price index (address -> priceUsd).
 *
 * - Price found: checkpoint is filled with the real change since entry.
 *   Fills can be late (the job runs hourly); filledAt records when.
 * - Price not found and `authoritative` (the pool was looked up by
 *   address on CoinGecko and does not exist there anymore): the pool
 *   disappeared, and that is recorded as the outcome.
 * - Price not found and not authoritative (pool simply not in the
 *   current trending/new scan): the checkpoint stays pending and is
 *   retried on the next run, except a +24h checkpoint still unfilled
 *   48h after recording, which is closed as "not-in-scan".
 */
export function applyCheckpoints(
  signals,
  priceByAddress,
  { now = Date.now(), authoritative = false, onlyAddress = null } = {},
) {
  const getPrice = (address) =>
    priceByAddress instanceof Map
      ? priceByAddress.get(address)
      : priceByAddress?.[address];

  return signals.map((raw) => {
    const signal = withCheckpoints(raw);
    if (!signal.address) return signal; // legacy seed rows: no follow-up
    if (onlyAddress && signal.address !== onlyAddress) return signal;
    const ageHours = (now - Date.parse(signal.recordedAt)) / 3_600_000;
    const price = getPrice(signal.address);
    const hasPrice = price !== undefined && price !== null && Number(price) > 0;

    for (const hours of CHECKPOINTS_HOURS) {
      const checkpoint = signal.checkpoints[hours];
      if (checkpoint.status !== "pending" || ageHours < hours) continue;
      // A fill is only on time inside a small window after it is due.
      // Late fills keep the real measurement age attached, so a price
      // read 14h later is never presented as the +1h outcome.
      const measuredAgeHours = Math.round(ageHours * 10) / 10;
      const late = ageHours > hours + 2;
      if (hasPrice) {
        signal.checkpoints[hours] = {
          status: "filled",
          priceUsd: Number(price),
          changePct: priceChangePct(signal.entryPriceUsd, price),
          filledAt: new Date(now).toISOString(),
          measuredAgeHours,
          late,
        };
      } else if (authoritative) {
        signal.checkpoints[hours] = {
          status: "disappeared",
          filledAt: new Date(now).toISOString(),
          measuredAgeHours,
          late,
        };
      } else if (hours === 24 && ageHours >= 48) {
        signal.checkpoints[hours] = {
          status: "not-in-scan",
          filledAt: new Date(now).toISOString(),
        };
      }
    }
    return signal;
  });
}

/** Honest aggregate, split by kind, based on filled +24h checkpoints. */
export function summarizeJournal(signals) {
  const summary = {};
  for (const kind of ["healthier", "riskiest"]) {
    const group = signals.filter((s) => s.kind === kind);
    const measured = group.filter(
      (s) => s.checkpoints?.[24]?.status === "filled",
    );
    const changes = measured
      .map((s) => s.checkpoints[24].changePct)
      .filter((v) => v !== null && v !== undefined)
      .sort((a, b) => a - b);
    summary[kind] = {
      recorded: group.length,
      measured24h: measured.length,
      disappeared: group.filter((s) =>
        CHECKPOINTS_HOURS.some(
          (h) => s.checkpoints?.[h]?.status === "disappeared",
        ),
      ).length,
      medianChange24hPct: changes.length
        ? changes[Math.floor(changes.length / 2)]
        : null,
    };
  }
  return summary;
}

/**
 * Public calibration: how each risk band actually did at +24h.
 * The score is a fixed rule today; this measures it in public so the
 * weights can be re-fit on real outcomes later. Disappeared pools are
 * counted separately, never silently treated as -100%. Small samples
 * stay labeled as anecdote by the UI.
 */
export function calibrationByBand(signals) {
  const bands = ["healthier", "caution", "high"];
  const out = {};
  for (const band of bands) {
    const group = signals.filter((s) => s.entryBand === band && !s.demo);
    const measured = group.filter((s) => s.checkpoints?.[24]?.status === "filled" && s.checkpoints[24].changePct !== null && s.checkpoints[24].changePct !== undefined);
    const changes = measured.map((s) => s.checkpoints[24].changePct).sort((a,b)=>a-b);
    out[band] = {
      recorded: group.length,
      measured24h: measured.length,
      medianChange24hPct: changes.length ? changes[Math.floor(changes.length/2)] : null,
      fellHalfOrMore: measured.filter((s)=>s.checkpoints[24].changePct <= -50).length,
      disappeared: group.filter((s)=>CHECKPOINTS_HOURS.some((h)=>s.checkpoints?.[h]?.status==="disappeared")).length,
    };
  }
  const totalMeasured = bands.reduce((n,b)=>n+out[b].measured24h,0);
  return { bands: out, totalMeasured24h: totalMeasured, smallSample: totalMeasured < 30, horizonHours: 24 };
}

function fmtPrice(value) {
  if (value === null || value === undefined || value === "") return "n/a";
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1) return `$${n.toFixed(4)}`;
  if (n >= 0.01) return `$${n.toFixed(5)}`;
  return `$${n.toPrecision(3)}`;
}

function fmtUsd(value) {
  if (value === null || value === undefined || value === "") return "n/a";
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(2)}`;
}

function checkpointCell(signal, hours) {
  const checkpoint = signal.checkpoints?.[hours];
  if (!checkpoint || checkpoint.status === "pending") return "—";
  if (checkpoint.status === "disappeared")
    return checkpoint.late ? `gone (checked late at +${checkpoint.measuredAgeHours}h)` : "gone";
  if (checkpoint.status === "not-in-scan") return "left scan";
  const change = checkpoint.changePct;
  const signed =
    change === null || change === undefined
      ? "n/a"
      : `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
  const lateNote = checkpoint.late
    ? `, measured late at +${checkpoint.measuredAgeHours}h`
    : "";
  return `${signed} (${fmtPrice(checkpoint.priceUsd)}${lateNote})`;
}

/** Render the public journal as Markdown (docs/signal-journal.md). */
export function renderJournalMarkdown(journal) {
  const signals = [...(journal.signals ?? [])].sort(
    (a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt),
  );
  const summary = summarizeJournal(signals);
  const lines = [
    "# PoolGuard signal journal — paper tracking",
    "",
    "Dogfooding, on the record. Every day the agent's Daily Brief highlights the",
    "healthier and riskiest Solana long-tail pools it scanned. Those highlights",
    "are recorded here with the price, liquidity and risk score at that moment,",
    "then followed up at **1h / 6h / 24h**.",
    "",
    "This file is generated from [`data/journal.json`](../data/journal.json) by",
    "`scripts/update-journal.mjs`, which runs hourly on GitHub Actions (free)",
    "and commits every recording and checkpoint fill. The git history is the",
    "audit trail: entries are never edited after the fact, and a pool that",
    "disappears is recorded as gone, not quietly dropped.",
    "",
    "Rules we hold ourselves to:",
    "",
    "- **Paper only.** No real trades, no wallet, no custody. This journal exists",
    "  to measure whether the risk filter has any value before anyone risks money.",
    "- **First record stands.** One signal per pool/kind/day; re-running the job",
    "  never duplicates or overwrites an entry.",
    "- **Disappearing counts.** If a pool leaves CoinGecko's index, that is the",
    "  outcome recorded in its checkpoint columns.",
    "- **Corrections stay visible.** On 2026-12-14 we found and fixed a job bug",
    "  that could mark other pools as disappeared while filling one pool, and",
    "  checkpoint fills now record the real measurement age when they are late.",
    "  Rows written before the fix keep their original values; read early",
    "  \"gone\" cells with that caveat.",
    "- **Not financial advice.** A \"healthier\" flag means \"not obviously a trap\",",
    "  never \"this will go up\". Most long-tail tokens go to zero.",
    "",
    "## How to read it",
    "",
    "The question this journal answers over time: do the pools the agent flags as",
    "*healthier* actually hold up better than the ones it flags as *riskiest*?",
    "Until there are dozens of measured signals, treat every row as anecdote.",
    "",
    `- Healthier picks recorded: ${summary.healthier.recorded}` +
      ` (${summary.healthier.measured24h} measured at +24h` +
      (summary.healthier.medianChange24hPct !== null
        ? `, median ${summary.healthier.medianChange24hPct >= 0 ? "+" : ""}${summary.healthier.medianChange24hPct.toFixed(1)}%`
        : "") +
      `, ${summary.healthier.disappeared} disappeared)`,
    `- Riskiest flags recorded: ${summary.riskiest.recorded}` +
      ` (${summary.riskiest.measured24h} measured at +24h` +
      (summary.riskiest.medianChange24hPct !== null
        ? `, median ${summary.riskiest.medianChange24hPct >= 0 ? "+" : ""}${summary.riskiest.medianChange24hPct.toFixed(1)}%`
        : "") +
      `, ${summary.riskiest.disappeared} disappeared)`,
    "",
    "## Entries",
    "",
    "| Recorded (UTC) | Kind | Pool | Risk at entry | Price at entry | Liquidity at entry | +1h | +6h | +24h |",
    "|---|---|---|---|---|---|---|---|---|",
  ];
  for (const signal of signals) {
    const pool = signal.address
      ? `[${signal.name}](https://poolguard-theta.vercel.app/?pool=${signal.address})`
      : signal.name;
    lines.push(
      `| ${signal.recordedAt} | ${signal.kind} | ${pool} | ` +
        `${signal.entryScore ?? "—"}/100 (${signal.entryBand ?? "—"}) | ` +
        `${fmtPrice(signal.entryPriceUsd)} | ${fmtUsd(signal.entryLiquidityUsd)} | ` +
        `${checkpointCell(signal, 1)} | ${checkpointCell(signal, 6)} | ${checkpointCell(signal, 24)} |`,
    );
  }
  lines.push(
    "",
    "Rows without a link were seeded by hand on 2026-12-13, before the hourly",
    "job existed; they carry no pool address, so their checkpoints stay blank.",
    "Every row after that is recorded and followed up automatically.",
    "",
    `Last updated by the journal job: ${journal.updatedAt ?? "—"}. Data by CoinGecko.`,
    "",
  );
  return lines.join("\n");
}
