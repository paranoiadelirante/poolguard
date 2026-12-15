// PoolGuard signal journal — paper-trading dogfooding.
//
// Every day the agent highlights pools (healthiest + riskiest from the
// Daily Brief). Those highlights are recorded as paper signals with the
// price, liquidity and risk score at that moment, then followed up at
// 1h / 6h / 24h so the methodology can be judged on outcomes, not vibes.
//
// No real trades, no wallet, no custody. This is a measurement tool:
// it exists to prove (or disprove) that the risk filter has value before
// anyone risks a cent on it. Not financial advice.

export const JOURNAL_STORAGE_KEY = "poolguard-journal-v1";
export const CHECKPOINTS_HOURS = [1, 6, 24];

function num(value) {
  // Number(null) and Number("") are 0 — missing data must stay missing,
  // never become a real zero (liquidity $0, +0.0% change, -100% journal).
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Build one paper signal from a brief entry or analyzed pool. */
export function makeSignal(entry, kind, recordedAt = new Date().toISOString()) {
  return {
    id: `${recordedAt.slice(0, 10)}:${kind}:${entry.address || entry.id}`,
    kind, // "healthier" | "riskiest"
    name: entry.name,
    address: entry.address ?? null,
    dex: entry.dex ?? null,
    demo: Boolean(entry.demo),
    recordedAt,
    entryPriceUsd: num(entry.priceUsd),
    entryLiquidityUsd: num(entry.reserveInUsd),
    entryScore: entry.score ?? entry.analysis?.score ?? null,
    entryBand: entry.band ?? entry.analysis?.band ?? null,
  };
}

/** Signals for one brief: its healthier + riskiest highlights. */
export function signalsFromBrief(brief, recordedAt = brief.generatedAt) {
  return [
    ...brief.healthier.map((entry) => makeSignal(entry, "healthier", recordedAt)),
    ...brief.riskiest.map((entry) => makeSignal(entry, "riskiest", recordedAt)),
  ];
}

/**
 * Merge new signals into the journal. One signal per pool/kind/day:
 * re-opening the brief on the same day never duplicates or overwrites
 * the original entry price — the first record stands.
 */
export function mergeSignals(existing, incoming) {
  const seen = new Set(existing.map((s) => s.id));
  const merged = [...existing];
  for (const signal of incoming) {
    if (!seen.has(signal.id)) {
      seen.add(signal.id);
      merged.push(signal);
    }
  }
  return merged.sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
}

/** Price change % between entry and a later price; null when unknown. */
export function priceChangePct(entryPriceUsd, laterPriceUsd) {
  const entry = num(entryPriceUsd);
  const later = num(laterPriceUsd);
  if (entry === null || later === null || entry <= 0) return null;
  return ((later - entry) / entry) * 100;
}

/**
 * Enrich signals with follow-up data from the pools currently on screen.
 * currentPools: analyzed pools or brief entries (address -> price/score).
 * A signal whose pool no longer appears is marked "not in current scan"
 * rather than guessed — disappearing from the scan is itself data.
 */
export function followUp(signals, currentPools, now = Date.now()) {
  const currentByAddress = new Map(
    currentPools.filter((p) => p.address).map((p) => [p.address, p]),
  );
  return signals.map((signal) => {
    const current = signal.address ? currentByAddress.get(signal.address) : null;
    const ageHours = Math.max(0, (now - Date.parse(signal.recordedAt)) / 3_600_000);
    const checkpointsDue = CHECKPOINTS_HOURS.filter((h) => ageHours >= h);
    return {
      ...signal,
      ageHours,
      checkpointsDue,
      inCurrentScan: Boolean(current),
      currentPriceUsd: current ? num(current.priceUsd) : null,
      currentScore: current ? (current.score ?? current.analysis?.score ?? null) : null,
      changePct: current ? priceChangePct(signal.entryPriceUsd, current.priceUsd) : null,
    };
  });
}

/**
 * Honest aggregate over followed-up signals, split by kind. The point of
 * the journal: do "healthier" highlights actually hold up better than
 * "riskiest" ones? Small samples are labeled as such by the UI.
 */
export function summarize(signalsWithFollowUp) {
  const summary = {};
  for (const kind of ["healthier", "riskiest"]) {
    const group = signalsWithFollowUp.filter((s) => s.kind === kind);
    const measured = group.filter((s) => s.changePct !== null);
    const changes = measured.map((s) => s.changePct).sort((a, b) => a - b);
    summary[kind] = {
      recorded: group.length,
      measured: measured.length,
      disappeared: group.filter((s) => !s.inCurrentScan).length,
      medianChangePct: changes.length
        ? changes[Math.floor(changes.length / 2)]
        : null,
    };
  }
  return summary;
}
