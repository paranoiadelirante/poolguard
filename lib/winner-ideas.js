// Winner-ideas layer — original PoolGuard implementation of the ideas
// that won the Long Tail AI Agents track, adapted to PoolGuard's rules:
// read-only, no wallet, no custody, no orders, plain language EN/PT,
// missing data named as unknown, never as safe. Nothing here changes
// the 0-100 score, so scores stay comparable over time.
//
//   1. Exit alerts + watchlist (Outpost idea): numeric exit triggers
//      per pool + a pure evaluator comparing a saved snapshot with the
//      pool now. The UI keeps the watchlist in the visitor's browser
//      and alerts in-page (optional browser notification).
//   2. Reasoning transparency (Glass Box idea): the full step-by-step
//      trail behind the verdict, plus what would have to change for
//      the verdict to change (counterfactual, no black box).
//   3. Liquidity range guidance (Ranger idea), read-only: how wide a
//      range and how large a position this pool's volatility/depth
//      can honestly support. Guidance only — PoolGuard never provides
//      liquidity and never touches a wallet.
//   4. Survival + sellability (Crowd Tax idea): did it survive its
//      first hours / first day / second day, and is there real
//      evidence people can actually sell here today?
//   5. Signal scout (Signal Scout idea): scan-level triage that sorts
//      pools into avoid / watch / interesting with reasons. A scout
//      signal is a reason to look closer, never a buy recommendation.

function num(value) {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function fmtUsd(value) {
  if (value === null || value === undefined) return "n/a";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}k`;
  return `$${value.toFixed(2)}`;
}

function ageHoursOf(pool, now) {
  const t = Date.parse(pool.poolCreatedAt);
  return Number.isFinite(t) ? Math.max(0, (now - t) / 3_600_000) : null;
}

// ---------------------------------------------------------------------------
// 2. Reasoning transparency
// ---------------------------------------------------------------------------
const FACTOR_INPUT = {
  liquidity: { en: "money in the pool (liquidity)", pt: "dinheiro no pool (liquidez)" },
  age: { en: "pool age", pt: "idade do pool" },
  turnover: { en: "24h volume vs money in the pool", pt: "volume de 24h vs dinheiro no pool" },
  volatility: { en: "24h price move", pt: "variação de preço em 24h" },
  valuation: { en: "headline value (FDV) vs real money in the pool", pt: "valor de fachada (FDV) vs dinheiro real no pool" },
  flow: { en: "buy/sell flow in 24h", pt: "fluxo de compras/vendas em 24h" },
};

/**
 * Step-by-step trail: what was observed, which rule fired, how many
 * points it added, and what would change the verdict. Deterministic —
 * the same pool always produces the same trail.
 */
export function reasoningTrail(pool, { score, band, factors }) {
  const steps = factors.map((f, i) => ({
    step: i + 1,
    key: f.key,
    points: f.points,
    max: f.max,
    severity: f.severity,
    en: `Looked at ${FACTOR_INPUT[f.key]?.en ?? f.key}: ${f.en} That added ${f.points} of ${f.max} possible risk points.`,
    pt: `Olhei ${FACTOR_INPUT[f.key]?.pt ?? f.key}: ${f.pt} Isso somou ${f.points} de ${f.max} pontos de risco possíveis.`,
  }));
  const worst = [...factors].sort((a, b) => b.points / b.max - a.points / a.max)[0];
  const toNextBand = band === "high" ? score - 64 : band === "caution" ? score - 39 : null;
  const counterfactual = band === "healthier"
    ? {
        en: `What would change this verdict: the score would need to rise ${65 - score} points to reach high risk. The single biggest risk right now is ${FACTOR_INPUT[worst.key].en} (${worst.points}/${worst.max} points) — watch that one.`,
        pt: `O que mudaria este veredito: a nota precisaria subir ${65 - score} pontos pra chegar a risco alto. O maior risco agora é ${FACTOR_INPUT[worst.key].pt} (${worst.points}/${worst.max} pontos) — vigie esse.`,
      }
    : {
        en: `What would change this verdict: the score needs to drop ${toNextBand} point${toNextBand === 1 ? "" : "s"} to leave the ${band === "high" ? "high-risk" : "caution"} band. The biggest single contributor is ${FACTOR_INPUT[worst.key].en} (${worst.points}/${worst.max} points) — that is the first thing that would have to improve, with real numbers, not promises.`,
        pt: `O que mudaria este veredito: a nota precisa cair ${toNextBand} ponto${toNextBand === 1 ? "" : "s"} pra sair da faixa de ${band === "high" ? "risco alto" : "cautela"}. O maior contribuinte é ${FACTOR_INPUT[worst.key].pt} (${worst.points}/${worst.max} pontos) — é a primeira coisa que teria que melhorar, com números reais, não promessas.`,
      };
  return {
    steps,
    counterfactual,
    en: `How the agent reached ${score}/100, step by step. No hidden model: every point below comes from a number you can check.`,
    pt: `Como o agente chegou a ${score}/100, passo a passo. Sem modelo escondido: cada ponto abaixo vem de um número que você pode conferir.`,
  };
}

// ---------------------------------------------------------------------------
// 4. Survival + sellability
// ---------------------------------------------------------------------------
const MILESTONES = [
  { hours: 1, en: "first hour", pt: "primeira hora" },
  { hours: 6, en: "first 6 hours", pt: "primeiras 6 horas" },
  { hours: 24, en: "first day", pt: "primeiro dia" },
  { hours: 48, en: "second day", pt: "segundo dia" },
  { hours: 24 * 7, en: "first week", pt: "primeira semana" },
];

export function survivalCheck(pool, now = Date.now()) {
  const hours = ageHoursOf(pool, now);
  if (hours === null) {
    return {
      ageHours: null, survived: [], nextMilestone: null, status: "unknown",
      en: "Survival: pool creation time is unknown, so we cannot tell which danger windows it has lived through. Unknown is not the same as survived.",
      pt: "Sobrevivência: a data de criação do pool é desconhecida, então não dá pra saber quais janelas de perigo ele atravessou. Desconhecido não é o mesmo que sobreviveu.",
    };
  }
  const survived = MILESTONES.filter((m) => hours >= m.hours).map((m) => m.hours);
  const next = MILESTONES.find((m) => hours < m.hours) ?? null;
  const status = hours < 1 ? "brand-new" : hours < 24 ? "first-day" : hours < 48 ? "second-day" : "established";
  const lastSurvived = [...MILESTONES].reverse().find((m) => hours >= m.hours);
  const en = status === "brand-new"
    ? `Survival: this pool has not lived through its first hour yet — the window where most new tokens die. Nothing about it is proven.`
    : `Survival: it has lived through its ${lastSurvived.en}${next ? `, and the next test is surviving its ${next.en}` : " and every early danger window we track"}. Surviving is evidence, not a guarantee — pools still die on day two and later.`;
  const pt = status === "brand-new"
    ? `Sobrevivência: este pool ainda não atravessou a primeira hora — a janela em que a maioria dos tokens novos morre. Nada sobre ele está provado.`
    : `Sobrevivência: ele atravessou ${lastSurvived.pt === "primeira hora" ? "a" : lastSurvived.pt.startsWith("primeiras") ? "as" : "o"} ${lastSurvived.pt}${next ? `, e o próximo teste é sobreviver ${next.pt === "primeira hora" ? "à" : next.pt.startsWith("primeiras") ? "às" : "ao"} ${next.pt}` : " e todas as janelas de perigo iniciais que acompanhamos"}. Sobreviver é evidência, não garantia — pool ainda morre no segundo dia e depois.`;
  return { ageHours: hours, survived, nextMilestone: next?.hours ?? null, status, en, pt };
}

/**
 * Sellability evidence, graded honestly. Real sells happening today +
 * real money in the pool = evidence you can sell. Thin money or no
 * sells = warning. Missing data = unknown, never "yes".
 * tokenChecks (optional) can downgrade: active freeze authority means
 * your exit can be switched off regardless of liquidity.
 */
export function sellabilityCheck(pool, tokenChecks = null) {
  const reserve = num(pool.reserveInUsd);
  const volume = num(pool.volume24hUsd);
  const sells = num(pool.sells24h);
  const freezeActive = tokenChecks?.freezeAuthority != null && tokenChecks?.status === "checked";
  let grade, en, pt;
  if (freezeActive) {
    grade = "exit-can-be-switched-off";
    en = "Can you sell? Someone can freeze token accounts (freeze authority is active), so your exit can be switched off even if the pool looks liquid. That alone is a reason to stay out.";
    pt = "Dá pra vender? Alguém pode congelar contas do token (a autoridade de congelamento está ativa), então sua saída pode ser desligada mesmo se o pool parecer líquido. Só isso já é motivo pra ficar fora.";
  } else if (reserve === null || reserve <= 0) {
    grade = "unknown";
    en = "Can you sell? The money in this pool could not be read, so there is no honest answer. Treat unknown as a warning, not a yes.";
    pt = "Dá pra vender? O dinheiro neste pool não pôde ser lido, então não há resposta honesta. Trate o desconhecido como aviso, não como sim.";
  } else if (reserve < 1_000 || sells === 0) {
    grade = "hard";
    en = `Can you sell? Hard to count on it: only ${fmtUsd(reserve)} in the pool${sells === 0 ? " and zero sells in the last 24h — nobody has proven the exit works today" : ""}. Entering is easy; leaving may not be.`;
    pt = `Dá pra vender? Difícil contar com isso: só ${fmtUsd(reserve)} no pool${sells === 0 ? " e zero vendas nas últimas 24h — ninguém provou que a saída funciona hoje" : ""}. Entrar é fácil; sair pode não ser.`;
  } else if (reserve < 10_000 || sells === null || volume === null || volume < 500) {
    grade = "thin";
    en = `Can you sell? Probably, in small size: ${fmtUsd(reserve)} in the pool${sells !== null ? ` and ${sells} sells in 24h` : ""}. A medium sale will move the price against you, and the pool can thin out fast.`;
    pt = `Dá pra vender? Provavelmente, em tamanho pequeno: ${fmtUsd(reserve)} no pool${sells !== null ? ` e ${sells} vendas em 24h` : ""}. Uma venda média move o preço contra você, e o pool pode afinar rápido.`;
  } else {
    grade = "evidence";
    en = `Can you sell? There is real evidence today: ${fmtUsd(reserve)} in the pool and ${sells} sells in 24h — people are exiting. That is evidence for today, not a promise for tomorrow; liquidity can leave in one transaction.`;
    pt = `Dá pra vender? Há evidência real hoje: ${fmtUsd(reserve)} no pool e ${sells} vendas em 24h — gente está saindo. Isso é evidência de hoje, não promessa pra amanhã; a liquidez pode ir embora numa transação só.`;
  }
  return { grade, reserveInUsd: reserve, sells24h: sells, en, pt };
}

// ---------------------------------------------------------------------------
// 3. Liquidity range guidance (read-only)
// ---------------------------------------------------------------------------
/**
 * For people who provide liquidity elsewhere: how wide a price range
 * and how large a position this pool can honestly support, from its
 * own volatility and depth. Guidance only — PoolGuard never provides
 * liquidity, never connects a wallet, and this is not a promise of
 * fees or profit. Wide range = less fee capture, less chance of being
 * left holding a dead token; narrow = the opposite.
 */
export function liquidityGuide(pool) {
  const reserve = num(pool.reserveInUsd);
  const change = num(pool.priceChange24hPct);
  const price = num(pool.priceUsd);
  if (reserve === null || reserve <= 0) {
    return {
      status: "unknown",
      en: "Liquidity range guide: the money in this pool could not be read, so there is no honest range to suggest. Do not provide liquidity blind.",
      pt: "Guia de faixa de liquidez: o dinheiro neste pool não pôde ser lido, então não há faixa honesta pra sugerir. Não forneça liquidez no escuro.",
    };
  }
  const absChange = change === null ? null : Math.abs(change);
  const widthPct = absChange === null ? 60 : absChange > 100 ? 80 : absChange > 50 ? 60 : absChange > 25 ? 40 : absChange > 10 ? 25 : 15;
  const maxPositionUsd = Math.round(reserve * 0.01);
  const low = price !== null && price > 0 ? price * (1 - widthPct / 100) : null;
  const high = price !== null && price > 0 ? price * (1 + widthPct / 100) : null;
  const thin = reserve < 10_000;
  return {
    status: "guidance",
    widthPct,
    rangeLowUsd: low,
    rangeHighUsd: high,
    maxPositionUsd,
    en: `Liquidity range guide (read-only, not a recommendation): this pool moved ${change === null ? "an unknown amount" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`} in 24h, so a range narrower than about ±${widthPct}% around the current price would likely be left behind within a day. Keep any single position near or below ${fmtUsd(maxPositionUsd)} (1% of the ${fmtUsd(reserve)} in the pool) so your own exit does not move the price. ${thin ? "Honestly: this pool is so thin that providing liquidity here is closer to donating exit money to earlier holders than to earning fees." : "Wider range means fewer fees but less chance of ending up holding only the dead side; narrower is the opposite. Fees are never guaranteed."} PoolGuard never provides liquidity or touches your wallet.`,
    pt: `Guia de faixa de liquidez (só leitura, não é recomendação): este pool variou ${change === null ? "um valor desconhecido" : `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`} em 24h, então uma faixa mais estreita que cerca de ±${widthPct}% em torno do preço atual provavelmente ficaria pra trás em um dia. Mantenha qualquer posição única perto ou abaixo de ${fmtUsd(maxPositionUsd)} (1% dos ${fmtUsd(reserve)} do pool) pra sua própria saída não mover o preço. ${thin ? "Sendo honesto: este pool é tão fino que fornecer liquidez aqui está mais pra doar dinheiro de saída pros detentores antigos do que pra ganhar taxas." : "Faixa mais larga significa menos taxas, mas menos chance de terminar só com o lado morto; mais estreita é o contrário. Taxa nunca é garantida."} O PoolGuard nunca fornece liquidez nem toca na sua carteira.`,
  };
}

// ---------------------------------------------------------------------------
// 1. Exit alerts + watchlist
// ---------------------------------------------------------------------------
/**
 * Numeric exit triggers for a watched pool. The UI stores a snapshot
 * (price, liquidity, score, band) when the visitor adds the pool to
 * their watchlist, then compares on every refresh. Triggers are
 * deliberately plain: money leaving, price falling, risk rising.
 */
export function exitPlan(pool, { score, band }) {
  const reserve = num(pool.reserveInUsd);
  const price = num(pool.priceUsd);
  return {
    triggers: {
      liquidityDropPct: 30,
      priceDropPct: 25,
      scoreRisePoints: 15,
    },
    snapshot: { priceUsd: price, reserveInUsd: reserve, score, band },
    en: `Exit plan if you watch this pool: get alerted if the money in the pool drops 30% from when you added it${reserve !== null ? ` (today: ${fmtUsd(reserve)})` : ""}, if the price falls 25%, or if the risk score rises 15 points (today: ${score}/100). Decide your exit before you need it — in a thin pool, the exit you plan is the only one you get.`,
    pt: `Plano de saída se você vigiar este pool: receba alerta se o dinheiro no pool cair 30% desde que você adicionou${reserve !== null ? ` (hoje: ${fmtUsd(reserve)})` : ""}, se o preço cair 25%, ou se a nota de risco subir 15 pontos (hoje: ${score}/100). Decida sua saída antes de precisar dela — em pool fino, a saída que você planeja é a única que você tem.`,
  };
}

/**
 * Compare a watchlist snapshot with the pool now. Pure and testable;
 * the browser UI applies the same thresholds from exitPlan.triggers.
 * Returns [] when nothing fired — silence means no trigger, and the
 * caller must not present that as "safe".
 */
export function evaluateExitAlerts(snapshot, current, triggers = { liquidityDropPct: 30, priceDropPct: 25, scoreRisePoints: 15 }) {
  const alerts = [];
  if (!snapshot || !current) return alerts;
  const dropPct = (from, to) => (from !== null && to !== null && from > 0 ? ((from - to) / from) * 100 : null);
  const liqDrop = dropPct(num(snapshot.reserveInUsd), num(current.reserveInUsd));
  if (liqDrop !== null && liqDrop >= triggers.liquidityDropPct) {
    alerts.push({
      key: "liquidity-drop", severity: liqDrop >= 50 ? "danger" : "warn",
      en: `Exit alert: money in the pool fell ${liqDrop.toFixed(0)}% since you started watching (${fmtUsd(num(snapshot.reserveInUsd))} → ${fmtUsd(num(current.reserveInUsd))}). The exit is getting smaller — decide now, not later.`,
      pt: `Alerta de saída: o dinheiro no pool caiu ${liqDrop.toFixed(0)}% desde que você começou a vigiar (${fmtUsd(num(snapshot.reserveInUsd))} → ${fmtUsd(num(current.reserveInUsd))}). A saída está encolhendo — decida agora, não depois.`,
    });
  }
  const priceDrop = dropPct(num(snapshot.priceUsd), num(current.priceUsd));
  if (priceDrop !== null && priceDrop >= triggers.priceDropPct) {
    alerts.push({
      key: "price-drop", severity: priceDrop >= 50 ? "danger" : "warn",
      en: `Exit alert: price fell ${priceDrop.toFixed(0)}% since you started watching. Check whether your reason for watching still exists.`,
      pt: `Alerta de saída: o preço caiu ${priceDrop.toFixed(0)}% desde que você começou a vigiar. Confira se o seu motivo pra vigiar ainda existe.`,
    });
  }
  const scoreNow = num(current.score);
  const scoreThen = num(snapshot.score);
  if (scoreNow !== null && scoreThen !== null && scoreNow - scoreThen >= triggers.scoreRisePoints) {
    alerts.push({
      key: "score-rise", severity: "warn",
      en: `Exit alert: risk score rose from ${scoreThen} to ${scoreNow}/100 since you started watching.`,
      pt: `Alerta de saída: a nota de risco subiu de ${scoreThen} pra ${scoreNow}/100 desde que você começou a vigiar.`,
    });
  }
  return alerts;
}

// ---------------------------------------------------------------------------
// 5. Signal scout
// ---------------------------------------------------------------------------
/**
 * Triage signal for one pool: avoid / watch / interesting, with the
 * reasons in plain language. "Interesting" means worth a closer look
 * with the full report — it is never a buy signal, and the text
 * says so every time.
 */
export function scoutSignal(pool, { score, band }, now = Date.now()) {
  const reserve = num(pool.reserveInUsd);
  const volume = num(pool.volume24hUsd);
  const change = num(pool.priceChange24hPct);
  const hours = ageHoursOf(pool, now);
  const reasons = [];
  let signal;
  if (band === "high" || (reserve !== null && reserve < 1_000)) {
    signal = "avoid";
    reasons.push({
      en: `risk score ${score}/100${reserve !== null && reserve < 1_000 ? ` and only ${fmtUsd(reserve)} in the pool` : ""}`,
      pt: `nota de risco ${score}/100${reserve !== null && reserve < 1_000 ? ` e só ${fmtUsd(reserve)} no pool` : ""}`,
    });
  } else if (
    band === "healthier" && reserve !== null && reserve >= 50_000
    && hours !== null && hours >= 24
    && volume !== null && volume >= 10_000
    && (change === null || Math.abs(change) <= 50)
  ) {
    signal = "interesting";
    reasons.push({
      en: `healthier band (${score}/100), ${fmtUsd(reserve)} in the pool, survived its first day, real 24h volume (${fmtUsd(volume)})`,
      pt: `faixa mais saudável (${score}/100), ${fmtUsd(reserve)} no pool, sobreviveu ao primeiro dia, volume real em 24h (${fmtUsd(volume)})`,
    });
  } else {
    signal = "watch";
    reasons.push({
      en: `risk score ${score}/100 — not clean enough to highlight, not an obvious trap either`,
      pt: `nota de risco ${score}/100 — não é limpo o bastante pra destacar, nem armadilha óbvia`,
    });
  }
  const label = {
    avoid: { en: "Scout: avoid", pt: "Scout: evitar" },
    watch: { en: "Scout: watch", pt: "Scout: observar" },
    interesting: { en: "Scout: interesting — look closer", pt: "Scout: interessante — olhe de perto" },
  }[signal];
  return {
    signal,
    en: `${label.en}: ${reasons[0].en}. A scout signal is a reason to read the full report, never a reason to buy.`,
    pt: `${label.pt}: ${reasons[0].pt}. Sinal do scout é motivo pra ler o relatório completo, nunca motivo pra comprar.`,
  };
}

/** Scan-level scout: counts + the interesting few, best score first. */
export function scoutScan(poolsWithAnalysis, now = Date.now()) {
  const counts = { avoid: 0, watch: 0, interesting: 0 };
  const interesting = [];
  for (const pool of poolsWithAnalysis) {
    const s = pool.analysis?.signal ?? scoutSignal(pool, pool.analysis, now);
    counts[s.signal] += 1;
    if (s.signal === "interesting") {
      interesting.push({ name: pool.name, address: pool.address, score: pool.analysis.score, en: s.en, pt: s.pt });
    }
  }
  interesting.sort((a, b) => a.score - b.score);
  return {
    counts,
    interesting: interesting.slice(0, 5),
    en: `Signal scout triage of this scan: ${counts.interesting} interesting (worth a closer look, not a buy signal), ${counts.watch} watch, ${counts.avoid} avoid.`,
    pt: `Triagem do scout nesta varredura: ${counts.interesting} interessante${counts.interesting === 1 ? "" : "s"} (vale olhar de perto, não é sinal de compra), ${counts.watch} observar, ${counts.avoid} evitar.`,
  };
}

/** All five winner-idea sections for one analyzed pool. */
export function winnerIdeas(pool, analysis, now = Date.now()) {
  return {
    reasoning: reasoningTrail(pool, analysis),
    survival: survivalCheck(pool, now),
    sellability: sellabilityCheck(pool),
    liquidityGuide: liquidityGuide(pool),
    exitPlan: exitPlan(pool, analysis),
    signal: scoutSignal(pool, analysis, now),
  };
}
