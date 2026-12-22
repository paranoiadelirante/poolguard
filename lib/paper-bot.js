// PoolGuard paper bot — public, simulated, read-only.
//
// This is the dogfooding answer to "would exiting before it dies
// actually work?": two explicit strategies trade a fictional $1,000
// bankroll in $100 paper positions, with conservative slippage and
// fees charged on every entry and exit, and automatic simulated
// exits (liquidity -30%, price -25%, risk score +15, trailing stop,
// 24h max hold, pool disappeared = total loss). Every position is
// recorded in data/paper-bot.json by an hourly job and committed to
// git, so wins and losses are equally public.
//
// No wallet, no orders, no custody, no real money. A paper result is
// evidence about the rules, not a promise about real trading: real
// fills in thin pools are usually worse than any model.

export const PAPER_RULES = Object.freeze({
  bankrollUsd: 1000,
  positionUsd: 100,
  maxOpen: 5,
  maxHoldHours: 24,
  feePctPerSide: 0.25,
  exits: Object.freeze({
    liquidityDropPct: 30,
    priceDropPct: 25,
    scoreRisePoints: 15,
    takeProfitPct: 60,
    trailingArmPct: 30,
    trailingDropPct: 20,
  }),
  strategies: Object.freeze({
    healthy: Object.freeze({
      maxScore: 39, minReserveUsd: 50_000, minAgeHours: 24,
      minVolume24hUsd: 10_000, maxAbsChange24hPct: 50,
    }),
    dipRecovery: Object.freeze({
      // "Enter only after a brutal drop" — but only when the exit is
      // still real: deep-enough pool, real volume, real sells today.
      // A drop with the liquidity gone is death, not a discount.
      minDrop24hPct: 40, maxScore: 64, minReserveUsd: 25_000,
      minAgeHours: 6, minVolume24hUsd: 10_000, minSells24h: 1,
    }),
  }),
});

function num(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function ageHours(pool, now) {
  const t = Date.parse(pool.poolCreatedAt);
  return Number.isFinite(t) ? Math.max(0, (now - t) / 3_600_000) : null;
}

/**
 * Conservative price-impact estimate for trading `positionUsd`
 * against a pool holding `reserveUsd`: impact grows with size
 * relative to the pool and is capped at 20%. Deliberately pessimistic
 * versus a constant-product pool, because thin-pool fills also suffer
 * spread, bots and stale quotes.
 */
export function slippagePct(positionUsd, reserveUsd) {
  const pos = num(positionUsd);
  const reserve = num(reserveUsd);
  if (pos === null || reserve === null || reserve <= 0) return 20;
  return Math.min(20, (2 * pos / reserve) * 100);
}

/** Which strategy, if any, this pool qualifies for right now. */
export function entrySignal(pool, analysis, now = Date.now(), rules = PAPER_RULES) {
  const score = num(analysis?.score);
  const reserve = num(pool.reserveInUsd);
  const volume = num(pool.volume24hUsd);
  const change = num(pool.priceChange24hPct);
  const sells = num(pool.sells24h);
  const price = num(pool.priceUsd);
  const hours = ageHours(pool, now);
  if (score === null || reserve === null || price === null || price <= 0 || hours === null) {
    return { strategy: null, en: "No paper entry: price, liquidity, score or pool age could not be read. Unknown never opens a position.", pt: "Sem entrada no papel: preço, liquidez, nota ou idade do pool não puderam ser lidos. Desconhecido nunca abre posição." };
  }
  const dip = rules.strategies.dipRecovery;
  if (
    change !== null && change <= -dip.minDrop24hPct && score <= dip.maxScore
    && reserve >= dip.minReserveUsd && hours >= dip.minAgeHours
    && volume !== null && volume >= dip.minVolume24hUsd
    && sells !== null && sells >= dip.minSells24h
  ) {
    return {
      strategy: "dip-recovery",
      en: `Paper entry (dip-recovery): price fell ${Math.abs(change).toFixed(0)}% in 24h but $${Math.round(reserve).toLocaleString("en-US")} is still in the pool, volume and sells are real, score ${score}/100. Testing whether a brutal drop with a live exit recovers — or is just death.`,
      pt: `Entrada no papel (recuperação após queda): o preço caiu ${Math.abs(change).toFixed(0)}% em 24h, mas ainda há US$ ${Math.round(reserve).toLocaleString("pt-BR")} no pool, volume e vendas são reais, nota ${score}/100. Testando se queda brutal com saída viva recupera — ou é só morte.`,
    };
  }
  const healthy = rules.strategies.healthy;
  if (
    score <= healthy.maxScore && reserve >= healthy.minReserveUsd
    && hours >= healthy.minAgeHours && volume !== null && volume >= healthy.minVolume24hUsd
    && (change === null || Math.abs(change) <= healthy.maxAbsChange24hPct)
  ) {
    return {
      strategy: "healthy",
      en: `Paper entry (healthy): score ${score}/100, $${Math.round(reserve).toLocaleString("en-US")} in the pool, survived its first day, real volume. Testing whether the healthier band plus automatic exits beats holding.`,
      pt: `Entrada no papel (saudável): nota ${score}/100, US$ ${Math.round(reserve).toLocaleString("pt-BR")} no pool, sobreviveu ao primeiro dia, volume real. Testando se a faixa saudável com saída automática vence segurar.`,
    };
  }
  return { strategy: null, en: "No paper entry: this pool meets neither the healthy nor the dip-recovery rules.", pt: "Sem entrada no papel: este pool não cumpre nem a regra saudável nem a de recuperação após queda." };
}

export function openPaperPosition(pool, analysis, strategy, now = Date.now(), rules = PAPER_RULES) {
  const entrySlippagePct = slippagePct(rules.positionUsd, pool.reserveInUsd);
  return {
    id: `${new Date(now).toISOString().slice(0, 13)}:${strategy}:${pool.address}`,
    strategy,
    name: pool.name,
    address: pool.address,
    dex: pool.dex ?? null,
    status: "open",
    openedAt: new Date(now).toISOString(),
    entryPriceUsd: num(pool.priceUsd),
    entryReserveUsd: num(pool.reserveInUsd),
    entryScore: num(analysis?.score),
    positionUsd: rules.positionUsd,
    entrySlippagePct,
    entryFeePct: rules.feePctPerSide,
    peakPriceUsd: num(pool.priceUsd),
    lastPriceUsd: num(pool.priceUsd),
    lastReserveUsd: num(pool.reserveInUsd),
    lastScore: num(analysis?.score),
    lastCheckedAt: new Date(now).toISOString(),
    exit: null,
  };
}

function closePosition(position, { reason, exitPriceUsd, exitReserveUsd, now, rules }) {
  const grossChangePct = exitPriceUsd === null || position.entryPriceUsd <= 0
    ? -100
    : ((exitPriceUsd - position.entryPriceUsd) / position.entryPriceUsd) * 100;
  const exitSlippagePct = exitPriceUsd === null ? 0 : slippagePct(position.positionUsd, exitReserveUsd);
  // Net of entry+exit slippage and fees, compounded honestly.
  const netFactor = (1 + grossChangePct / 100)
    * (1 - position.entrySlippagePct / 100)
    * (1 - position.entryFeePct / 100)
    * (1 - exitSlippagePct / 100)
    * (1 - rules.feePctPerSide / 100);
  const netChangePct = Math.max(-100, (netFactor - 1) * 100);
  return {
    ...position,
    status: "closed",
    lastPriceUsd: exitPriceUsd,
    lastReserveUsd: exitReserveUsd,
    lastCheckedAt: new Date(now).toISOString(),
    exit: {
      reason,
      closedAt: new Date(now).toISOString(),
      exitPriceUsd,
      exitReserveUsd,
      grossChangePct,
      exitSlippagePct,
      exitFeePct: rules.feePctPerSide,
      netChangePct,
      pnlUsd: (position.positionUsd * netChangePct) / 100,
      heldHours: Math.max(0, (now - Date.parse(position.openedAt)) / 3_600_000),
    },
  };
}

/**
 * Mark one open position against the pool now (or null when the pool
 * authoritatively disappeared). Automatic simulated exit — the whole
 * point of the experiment.
 */
export function markPaperPosition(position, current, now = Date.now(), rules = PAPER_RULES) {
  if (position.status !== "open") return position;
  if (!current) {
    return closePosition(position, {
      reason: "pool-disappeared", exitPriceUsd: null, exitReserveUsd: null, now, rules,
    });
  }
  const price = num(current.priceUsd);
  const reserve = num(current.reserveInUsd);
  const score = num(current.analysis?.score ?? current.score);
  const peak = Math.max(position.peakPriceUsd ?? 0, price ?? 0) || null;
  const marked = {
    ...position,
    peakPriceUsd: peak,
    lastPriceUsd: price,
    lastReserveUsd: reserve,
    lastScore: score,
    lastCheckedAt: new Date(now).toISOString(),
  };
  if (price === null || price <= 0) return marked; // unreadable ≠ dead; retry next run
  const heldHours = Math.max(0, (now - Date.parse(position.openedAt)) / 3_600_000);
  const changePct = ((price - position.entryPriceUsd) / position.entryPriceUsd) * 100;
  const liquidityDropPct = position.entryReserveUsd > 0 && reserve !== null
    ? ((position.entryReserveUsd - reserve) / position.entryReserveUsd) * 100
    : null;
  const peakChangePct = peak && position.entryPriceUsd > 0
    ? ((peak - position.entryPriceUsd) / position.entryPriceUsd) * 100
    : null;
  const dropFromPeakPct = peak && peak > 0 ? ((peak - price) / peak) * 100 : null;

  let reason = null;
  if (liquidityDropPct !== null && liquidityDropPct >= rules.exits.liquidityDropPct) reason = "liquidity-drop-30";
  else if (changePct <= -rules.exits.priceDropPct) reason = "price-drop-25";
  else if (score !== null && position.entryScore !== null && score - position.entryScore >= rules.exits.scoreRisePoints) reason = "score-rise-15";
  else if (changePct >= rules.exits.takeProfitPct) reason = "take-profit-60";
  else if (peakChangePct !== null && peakChangePct >= rules.exits.trailingArmPct
    && dropFromPeakPct !== null && dropFromPeakPct >= rules.exits.trailingDropPct) reason = "trailing-stop";
  else if (heldHours >= rules.maxHoldHours) reason = "max-hold-24h";
  if (!reason) return marked;
  return closePosition(marked, { reason, exitPriceUsd: price, exitReserveUsd: reserve, now, rules });
}

/** Open new positions from a scan, respecting caps and no duplicates. */
export function openFromScan(positions, poolsWithAnalysis, now = Date.now(), rules = PAPER_RULES) {
  const open = positions.filter((p) => p.status === "open");
  const openAddresses = new Set(open.map((p) => p.address));
  const slots = Math.max(0, rules.maxOpen - open.length);
  const candidates = [];
  for (const pool of poolsWithAnalysis) {
    if (!pool.address || openAddresses.has(pool.address)) continue;
    const signal = entrySignal(pool, pool.analysis, now, rules);
    if (signal.strategy) candidates.push({ pool, strategy: signal.strategy, note: signal });
  }
  // Healthiest first: if the bot can only hold five, it holds the best five.
  candidates.sort((a, b) => (a.pool.analysis.score ?? 100) - (b.pool.analysis.score ?? 100));
  const opened = candidates.slice(0, slots).map(({ pool, strategy, note }) => ({
    ...openPaperPosition(pool, pool.analysis, strategy, now, rules),
    entryNote: { en: note.en, pt: note.pt },
  }));
  return { positions: [...positions, ...opened], opened };
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function groupSummary(closed) {
  const pnls = closed.map((p) => p.exit.pnlUsd);
  const totalPnlUsd = pnls.reduce((a, b) => a + b, 0);
  let equity = 0, peak = 0, maxDrawdownUsd = 0;
  for (const pnl of [...closed]
    .sort((a, b) => Date.parse(a.exit.closedAt) - Date.parse(b.exit.closedAt))
    .map((p) => p.exit.pnlUsd)) {
    equity += pnl;
    peak = Math.max(peak, equity);
    maxDrawdownUsd = Math.max(maxDrawdownUsd, peak - equity);
  }
  return {
    closed: closed.length,
    wins: closed.filter((p) => p.exit.pnlUsd > 0).length,
    winRatePct: closed.length ? (closed.filter((p) => p.exit.pnlUsd > 0).length / closed.length) * 100 : null,
    totalPnlUsd,
    expectancyUsdPerTrade: closed.length ? totalPnlUsd / closed.length : null,
    medianNetChangePct: median(closed.map((p) => p.exit.netChangePct)),
    maxDrawdownUsd,
  };
}

/** Public scoreboard. Small samples are labeled, never spun. */
export function summarizePaperBot(positions, rules = PAPER_RULES) {
  const closed = positions.filter((p) => p.status === "closed" && p.exit);
  const open = positions.filter((p) => p.status === "open");
  const overall = groupSummary(closed);
  const byStrategy = {};
  for (const strategy of ["healthy", "dip-recovery"]) {
    byStrategy[strategy] = groupSummary(closed.filter((p) => p.strategy === strategy));
  }
  const byExitReason = {};
  for (const p of closed) byExitReason[p.exit.reason] = (byExitReason[p.exit.reason] ?? 0) + 1;
  const enough = closed.length >= 30;
  const verdict = !enough
    ? {
        status: "insufficient-sample",
        en: `Only ${closed.length} closed paper trades so far — anecdote, not proof. The bot needs 30+ closed trades before anyone should read anything into the result, and real money needs a positive expectancy after costs on top of that.`,
        pt: `Só ${closed.length} operações fechadas no papel até agora — anedota, não prova. O bot precisa de 30+ operações fechadas antes de alguém tirar conclusão, e dinheiro real exige expectativa positiva depois dos custos além disso.`,
      }
    : overall.expectancyUsdPerTrade > 0
      ? {
          status: "positive-paper-expectancy",
          en: `Paper expectancy is positive after slippage and fees (${overall.expectancyUsdPerTrade.toFixed(2)} USD/trade over ${closed.length} trades). That is evidence about the rules, not a promise: real fills are usually worse.`,
          pt: `A expectativa no papel é positiva depois de slippage e taxas (US$ ${overall.expectancyUsdPerTrade.toFixed(2)}/operação em ${closed.length} operações). Isso é evidência sobre as regras, não promessa: execução real costuma ser pior.`,
        }
      : {
          status: "negative-paper-expectancy",
          en: `Paper expectancy is not positive after slippage and fees (${overall.expectancyUsdPerTrade.toFixed(2)} USD/trade over ${closed.length} trades). The honest conclusion is that these rules do not earn real money — that is exactly what the paper bot exists to find out cheaply.`,
          pt: `A expectativa no papel não é positiva depois de slippage e taxas (US$ ${overall.expectancyUsdPerTrade.toFixed(2)}/operação em ${closed.length} operações). A conclusão honesta é que essas regras não merecem dinheiro real — é exatamente pra descobrir isso barato que o bot papel existe.`,
        };
  return {
    mode: "paper-only",
    bankrollUsd: rules.bankrollUsd,
    positionUsd: rules.positionUsd,
    open: open.length,
    ...overall,
    byStrategy,
    byExitReason,
    verdict,
    en: "Paper bot: fictional money, automatic simulated exits, slippage and fees charged. No wallet, no orders, not financial advice.",
    pt: "Bot papel: dinheiro fictício, saídas simuladas automáticas, slippage e taxas cobrados. Sem carteira, sem ordens, não é recomendação de investimento.",
  };
}

/**
 * Richer public calibration: every horizon, every band, plus whether
 * higher risk actually meant worse outcomes (monotonicity). Weights
 * are only re-fit when each band has 30+ measured +24h outcomes —
 * before that, this reports and waits.
 */
export function calibrationReport(signals) {
  const bands = ["healthier", "caution", "high"];
  const horizons = [1, 6, 24];
  const out = {};
  for (const band of bands) {
    const group = signals.filter((s) => s.entryBand === band && !s.demo);
    out[band] = { recorded: group.length, horizons: {} };
    for (const hours of horizons) {
      const measured = group.filter((s) => s.checkpoints?.[hours]?.status === "filled"
        && num(s.checkpoints[hours].changePct) !== null);
      const changes = measured.map((s) => s.checkpoints[hours].changePct);
      out[band].horizons[hours] = {
        measured: measured.length,
        medianChangePct: median(changes),
        fellHalfOrMore: changes.filter((c) => c <= -50).length,
        roseHalfOrMore: changes.filter((c) => c >= 50).length,
        disappeared: group.filter((s) => s.checkpoints?.[hours]?.status === "disappeared").length,
      };
    }
  }
  const medians24 = bands.map((b) => out[b].horizons[24].medianChangePct);
  const monotonic = medians24.every((m) => m !== null)
    ? medians24[0] >= medians24[1] && medians24[1] >= medians24[2]
    : null;
  const readyToRefit = bands.every((b) => out[b].horizons[24].measured >= 30);
  return {
    bands: out,
    horizonsHours: horizons,
    monotonicAt24h: monotonic,
    readyToRefit,
    en: readyToRefit
      ? "Calibration: every band now has 30+ measured +24h outcomes, so score weights can be re-fit on real data and published before/after."
      : "Calibration: not enough measured outcomes per band yet (need 30+ at +24h in each) — weights stay fixed and the table keeps measuring in public.",
    pt: readyToRefit
      ? "Calibração: cada faixa já tem 30+ resultados medidos em +24h, então os pesos da nota podem ser reajustados com dado real e publicados antes/depois."
      : "Calibração: ainda não há resultados medidos suficientes por faixa (precisa 30+ em +24h em cada) — os pesos ficam fixos e a tabela segue medindo em público.",
  };
}

export function renderPaperBotMarkdown(ledger) {
  const positions = [...(ledger.positions ?? [])]
    .sort((a, b) => Date.parse(b.openedAt) - Date.parse(a.openedAt));
  const summary = summarizePaperBot(positions);
  const lines = [
    "# PoolGuard paper bot — public simulated trading",
    "",
    "Fictional $1,000 bankroll, $100 paper positions, automatic simulated",
    "exits, conservative slippage and fees on every trade. Updated hourly",
    "by GitHub Actions from live CoinGecko data; every position is committed",
    "to git, wins and losses alike.",
    "",
    "**No wallet, no orders, no real money, not financial advice.** A paper",
    "result measures the rules; real fills in thin pools are usually worse.",
    "",
    "## Rules",
    "",
    "- **Healthy entry:** score ≤ 39, ≥ $50k in the pool, survived day one,",
    "  ≥ $10k real 24h volume, 24h move within ±50%.",
    "- **Dip-recovery entry:** 24h drop ≥ 40% but ≥ $25k still in the pool,",
    "  real volume and sells, score ≤ 64 — testing whether a brutal drop",
    "  with a live exit recovers or is just death.",
    "- **Automatic exits:** liquidity −30%, price −25%, risk score +15,",
    "  take-profit +60%, trailing stop (armed at +30%, exits −20% from peak),",
    "  24h max hold, pool disappeared = −100%.",
    "- **Costs:** 0.25% fee per side plus size-vs-pool slippage on entry and exit.",
    "",
    "## Scoreboard",
    "",
    `- Open: ${summary.open} · Closed: ${summary.closed} · Wins: ${summary.wins}`,
    `- Total paper PnL: $${summary.totalPnlUsd.toFixed(2)} on a $${summary.bankrollUsd} fictional bankroll`,
    `- Expectancy: ${summary.expectancyUsdPerTrade === null ? "n/a yet" : `$${summary.expectancyUsdPerTrade.toFixed(2)}/trade`}`,
    `- Verdict: ${summary.verdict.en}`,
    "",
    "## Positions",
    "",
    "| Opened (UTC) | Pool | Strategy | Entry score | Status | Exit | Net |",
    "|---|---|---|---:|---|---|---:|",
  ];
  for (const p of positions) {
    const net = p.exit ? `${p.exit.netChangePct >= 0 ? "+" : ""}${p.exit.netChangePct.toFixed(1)}% ($${p.exit.pnlUsd.toFixed(2)})` : "—";
    lines.push(`| ${p.openedAt.slice(0, 16).replace("T", " ")} | ${p.name} | ${p.strategy} | ${p.entryScore ?? "—"} | ${p.status} | ${p.exit?.reason ?? "—"} | ${net} |`);
  }
  if (!positions.length) lines.push("| — | No positions yet — the bot opens only when a pool meets the rules. | — | — | — | — | — |");
  lines.push("");
  return lines.join("\n");
}
