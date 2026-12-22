// PoolGuard — risk agent.
//
// A deterministic, rule-based analysis engine. It reads one Solana DEX pool
// (as returned by the CoinGecko Onchain API) and produces:
//   - a risk score from 0 (healthier) to 100 (extreme risk)
//   - a band: "healthier" | "caution" | "high"
//   - a list of explained factors in English and Portuguese
//
import { winnerIdeas } from "./winner-ideas.js";

// No external LLM is involved: every sentence in the report is generated
// from the pool's own numbers, so the output is auditable and reproducible.

function num(value) {
  // Number(null) and Number("") are 0 — missing data must stay missing,
  // never become a real zero (liquidity $0, +0.0% change, -100% journal).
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

function ageHours(poolCreatedAt, now = Date.now()) {
  const t = Date.parse(poolCreatedAt);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, (now - t) / 3_600_000);
}

function fmtAge(hours) {
  if (hours === null) return "unknown";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  return `${(hours / 24).toFixed(1)} days`;
}

// Each factor returns { key, points, max, severity, en, pt }.
// severity: "ok" | "warn" | "danger"
function liquidityFactor(reserve) {
  const max = 30;
  let points, severity, en, pt;
  if (reserve === null || reserve < 0) {
    points = 15; severity = "warn";
    en = "Liquidity could not be read, so the agent assumes mid-level risk.";
    pt = "A liquidez não pôde ser lida, então o agente assume risco intermediário.";
  } else if (reserve < 1_000) {
    points = 30; severity = "danger";
    en = `Liquidity is only ${fmtUsd(reserve)}. A single medium sell can crash the price or make exiting impossible.`;
    pt = `A liquidez é de apenas ${fmtUsd(reserve)}. Uma única venda média pode derrubar o preço ou inviabilizar a saída.`;
  } else if (reserve < 10_000) {
    points = 24; severity = "danger";
    en = `Liquidity is very thin (${fmtUsd(reserve)}). Selling will move the price a lot against you and the pool can be drained quickly.`;
    pt = `A liquidez é muito fina (${fmtUsd(reserve)}). Vender vai mover o preço muito contra você e o pool pode ser drenado rapidamente.`;
  } else if (reserve < 50_000) {
    points = 16; severity = "warn";
    en = `Liquidity is modest (${fmtUsd(reserve)}). Position sizes must stay small relative to the pool.`;
    pt = `A liquidez é modesta (${fmtUsd(reserve)}). O tamanho das posições precisa ser pequeno em relação ao pool.`;
  } else if (reserve < 250_000) {
    points = 9; severity = "warn";
    en = `Liquidity is workable (${fmtUsd(reserve)}), but still shallow compared with established Solana pools.`;
    pt = `A liquidez é utilizável (${fmtUsd(reserve)}), mas ainda rasa comparada a pools consolidados da Solana.`;
  } else if (reserve < 1_000_000) {
    points = 4; severity = "ok";
    en = `Liquidity is solid for a long-tail pool (${fmtUsd(reserve)}).`;
    pt = `A liquidez é sólida para um pool long-tail (${fmtUsd(reserve)}).`;
  } else {
    points = 0; severity = "ok";
    en = `Liquidity is deep (${fmtUsd(reserve)}), in line with established pools.`;
    pt = `A liquidez é profunda (${fmtUsd(reserve)}), no nível de pools consolidados.`;
  }
  return { key: "liquidity", points, max, severity, en, pt };
}

function ageFactor(hours) {
  const max = 20;
  let points, severity, en, pt;
  if (hours === null) {
    points = 10; severity = "warn";
    en = "Pool creation time is unknown, so age risk is assumed to be mid-level.";
    pt = "A data de criação do pool é desconhecida, então o risco de idade é assumido como intermediário.";
  } else if (hours < 1) {
    points = 20; severity = "danger";
    en = `The pool is brand new (${fmtAge(hours)} old). Most pools this young die within hours; there is no track record at all.`;
    pt = `O pool é recém-criado (${fmtAge(hours)}). A maioria dos pools tão jovens morre em horas; não há histórico algum.`;
  } else if (hours < 6) {
    points = 16; severity = "danger";
    en = `The pool is only ${fmtAge(hours)} old. Early buyers and bundled wallets still dominate the supply.`;
    pt = `O pool tem apenas ${fmtAge(hours)}. Compradores iniciais e carteiras agrupadas ainda dominam a oferta.`;
  } else if (hours < 24) {
    points = 12; severity = "warn";
    en = `The pool is ${fmtAge(hours)} old — it survived its first hours, but the first day is still the danger zone.`;
    pt = `O pool tem ${fmtAge(hours)} — sobreviveu às primeiras horas, mas o primeiro dia ainda é a zona de perigo.`;
  } else if (hours < 24 * 7) {
    points = 7; severity = "warn";
    en = `The pool is ${fmtAge(hours)} old. Some history exists, but it has not lived through a full market cycle.`;
    pt = `O pool tem ${fmtAge(hours)}. Já existe algum histórico, mas ele não atravessou um ciclo completo de mercado.`;
  } else if (hours < 24 * 30) {
    points = 3; severity = "ok";
    en = `The pool is ${fmtAge(hours)} old, which already filters out most launch-and-abandon schemes.`;
    pt = `O pool tem ${fmtAge(hours)}, o que já filtra a maioria dos esquemas de lançamento e abandono.`;
  } else {
    points = 0; severity = "ok";
    en = `The pool is ${fmtAge(hours)} old — a veteran by long-tail standards.`;
    pt = `O pool tem ${fmtAge(hours)} — um veterano para os padrões long-tail.`;
  }
  return { key: "age", points, max, severity, en, pt };
}

function turnoverFactor(volume24h, reserve) {
  const max = 18;
  let points, severity, en, pt;
  if (volume24h === null || volume24h < 0 || reserve === null || reserve <= 0) {
    points = 9; severity = "warn";
    en = "Volume/liquidity turnover could not be computed, so mid-level risk is assumed.";
    pt = "A relação volume/liquidez não pôde ser calculada, então assume-se risco intermediário.";
    return { key: "turnover", points, max, severity, en, pt };
  }
  const ratio = volume24h / reserve;
  if (volume24h < 500) {
    points = 12; severity = "warn";
    en = `24h volume is only ${fmtUsd(volume24h)}. The pool is nearly inactive — entering is easy, leaving may not be.`;
    pt = `O volume de 24h é de apenas ${fmtUsd(volume24h)}. O pool está quase inativo — entrar é fácil, sair pode não ser.`;
  } else if (ratio > 20) {
    points = 18; severity = "danger";
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity. That level of churn usually means bots, fake trading volume or a mania about to break.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez. Esse nível de giro geralmente indica bots, volume de negociação falso ou uma mania prestes a quebrar.`;
  } else if (ratio > 10) {
    points = 14; severity = "danger";
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity — extremely speculative churn for a pool this size.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez — giro extremamente especulativo para um pool desse tamanho.`;
  } else if (ratio > 5) {
    points = 10; severity = "warn";
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity. Hot, but not unusual for a trending long-tail pool.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez. Aquecido, mas não incomum para um pool long-tail em tendência.`;
  } else if (ratio > 2) {
    points = 6; severity = "warn";
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity — active trading with some speculative froth.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez — negociação ativa com alguma espuma especulativa.`;
  } else if (ratio > 0.5) {
    points = 3; severity = "ok";
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity, a healthy turnover range.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez, uma faixa de giro saudável.`;
  } else {
    points = 5; severity = "warn";
    en = `24h volume is only ${ratio.toFixed(2)}x the liquidity. Quiet pools can gap violently on a single order.`;
    pt = `O volume de 24h é só ${ratio.toFixed(2)}x a liquidez. Pools parados podem dar saltos violentos com uma única ordem.`;
  }
  return { key: "turnover", points, max, severity, en, pt };
}

function volatilityFactor(change24h) {
  const max = 14;
  let points, severity, en, pt;
  if (change24h === null) {
    points = 7; severity = "warn";
    en = "24h price change is unavailable, so volatility risk is assumed to be mid-level.";
    pt = "A variação de preço em 24h está indisponível, então o risco de volatilidade é assumido como intermediário.";
  } else {
    const abs = Math.abs(change24h);
    const signed = `${change24h >= 0 ? "+" : ""}${change24h.toFixed(1)}%`;
    if (abs > 200) {
      points = 14; severity = "danger";
      en = `Price moved ${signed} in 24h. Moves this large almost always retrace violently.`;
      pt = `O preço variou ${signed} em 24h. Movimentos tão grandes quase sempre revertem com violência.`;
    } else if (abs > 100) {
      points = 11; severity = "danger";
      en = `Price moved ${signed} in 24h — parabolic or collapsing, both are dangerous entries.`;
      pt = `O preço variou ${signed} em 24h — parabólico ou colapsando, ambos são entradas perigosas.`;
    } else if (abs > 50) {
      points = 8; severity = "warn";
      en = `Price moved ${signed} in 24h. High volatility: stops and limit orders may not protect you here.`;
      pt = `O preço variou ${signed} em 24h. Volatilidade alta: stops e ordens limite podem não proteger você aqui.`;
    } else if (abs > 25) {
      points = 5; severity = "warn";
      en = `Price moved ${signed} in 24h — lively, but within long-tail norms.`;
      pt = `O preço variou ${signed} em 24h — agitado, mas dentro do normal long-tail.`;
    } else if (abs > 10) {
      points = 2; severity = "ok";
      en = `Price moved ${signed} in 24h, a relatively calm day for this segment.`;
      pt = `O preço variou ${signed} em 24h, um dia relativamente calmo para este segmento.`;
    } else {
      points = 0; severity = "ok";
      en = `Price moved only ${signed} in 24h — unusually stable for a long-tail pool.`;
      pt = `O preço variou apenas ${signed} em 24h — incomumente estável para um pool long-tail.`;
    }
  }
  return { key: "volatility", points, max, severity, en, pt };
}

function valuationFactor(fdv, reserve) {
  const max = 10;
  let points, severity, en, pt;
  if (fdv === null || fdv <= 0 || reserve === null || reserve <= 0) {
    points = 5; severity = "warn";
    en = "The headline value (FDV, the value if every token existed) is missing, so mid-level risk is assumed.";
    pt = "O valor de fachada (FDV, o valor se todos os tokens existissem) está ausente, então assume-se risco intermediário.";
    return { key: "valuation", points, max, severity, en, pt };
  }
  const ratio = fdv / reserve;
  if (ratio > 50) {
    points = 10; severity = "danger";
    en = `Headline value (FDV) is ${ratio.toFixed(0)}x the liquidity. The headline valuation is backed by a puddle — tiny sells move the price a lot.`;
    pt = `O valor de fachada (FDV) é ${ratio.toFixed(0)}x a liquidez. A avaliação de fachada é sustentada por uma poça — vendas pequenas movem muito o preço.`;
  } else if (ratio > 20) {
    points = 7; severity = "warn";
    en = `Headline value (FDV) is ${ratio.toFixed(0)}x the liquidity. Valuation is stretched relative to real depth.`;
    pt = `O valor de fachada (FDV) é ${ratio.toFixed(0)}x a liquidez. A avaliação está esticada em relação à profundidade real.`;
  } else if (ratio > 10) {
    points = 4; severity = "warn";
    en = `Headline value (FDV) is ${ratio.toFixed(0)}x the liquidity — acceptable for the segment, still worth watching.`;
    pt = `O valor de fachada (FDV) é ${ratio.toFixed(0)}x a liquidez — aceitável para o segmento, ainda vale acompanhar.`;
  } else if (ratio > 5) {
    points = 2; severity = "ok";
    en = `Headline value (FDV) is ${ratio.toFixed(1)}x the liquidity, a reasonable backing ratio.`;
    pt = `O valor de fachada (FDV) é ${ratio.toFixed(1)}x a liquidez, uma relação de lastro razoável.`;
  } else {
    points = 0; severity = "ok";
    en = `Headline value (FDV) is only ${ratio.toFixed(1)}x the liquidity — valuation is well backed by depth.`;
    pt = `O valor de fachada (FDV) é apenas ${ratio.toFixed(1)}x a liquidez — a avaliação é bem sustentada pela profundidade.`;
  }
  return { key: "valuation", points, max, severity, en, pt };
}

function flowFactor(buys, sells) {
  const max = 8;
  let points, severity, en, pt;
  const total = (buys ?? 0) + (sells ?? 0);
  if (buys === null || sells === null || buys < 0 || sells < 0 || !total) {
    points = 4; severity = "warn";
    en = "No 24h buy/sell flow data, so flow risk is assumed to be mid-level.";
    pt = "Sem dados de fluxo de compras/vendas em 24h, então o risco de fluxo é assumido como intermediário.";
    return { key: "flow", points, max, severity, en, pt };
  }
  const sellShare = sells / total;
  if (sellShare > 0.65) {
    points = 8; severity = "danger";
    en = `Sells are ${(sellShare * 100).toFixed(0)}% of 24h transactions. Holders are exiting faster than new buyers arrive.`;
    pt = `As vendas são ${(sellShare * 100).toFixed(0)}% das transações de 24h. Detentores estão saindo mais rápido do que novos compradores chegam.`;
  } else if (sellShare > 0.55) {
    points = 5; severity = "warn";
    en = `Sells are ${(sellShare * 100).toFixed(0)}% of 24h transactions — mild distribution pressure.`;
    pt = `As vendas são ${(sellShare * 100).toFixed(0)}% das transações de 24h — leve pressão de distribuição.`;
  } else if (sellShare < 0.35) {
    points = 6; severity = "warn";
    en = `Buys are ${((1 - sellShare) * 100).toFixed(0)}% of 24h transactions. One-sided buying often marks late-stage FOMO.`;
    pt = `As compras são ${((1 - sellShare) * 100).toFixed(0)}% das transações de 24h. Compra unilateral costuma marcar FOMO em estágio final.`;
  } else {
    points = 1; severity = "ok";
    en = `Buy/sell flow is balanced (${(sellShare * 100).toFixed(0)}% sells in 24h).`;
    pt = `O fluxo de compras/vendas está equilibrado (${(sellShare * 100).toFixed(0)}% de vendas em 24h).`;
  }
  return { key: "flow", points, max, severity, en, pt };
}


/**
 * Extra watch flags from fields the score does not use yet (1h momentum,
 * unique traders, market cap vs FDV). Flags are warnings shown next to
 * the report — they do not change the 0-100 score, so scores stay
 * comparable over time while the agent still calls out what it sees.
 */
export function watchFlags(pool) {
  const flags = [];
  const change1h = num(pool.priceChange1hPct);
  if (change1h !== null && Math.abs(change1h) >= 25) {
    const signed = `${change1h >= 0 ? "+" : ""}${change1h.toFixed(1)}%`;
    flags.push({
      key: "momentum-1h",
      severity: Math.abs(change1h) >= 50 ? "danger" : "warn",
      en: `Price moved ${signed} in the last hour alone. Buying in the middle of a sudden jump usually pays for someone else's exit.`,
      pt: `O preço variou ${signed} só na última hora. Comprar no meio de uma alta repentina geralmente paga a saída de outra pessoa.`,
    });
  }
  const uniqueTraders = num(pool.uniqueTraders24h);
  const volume = num(pool.volume24hUsd);
  const trades = (num(pool.buys24h) ?? 0) + (num(pool.sells24h) ?? 0);
  if (uniqueTraders !== null && uniqueTraders >= 0 && volume !== null && volume >= 50_000 && uniqueTraders < 100) {
    flags.push({
      key: "few-traders",
      severity: uniqueTraders < 30 ? "danger" : "warn",
      en: `${fmtUsd(volume)} of 24h volume came from only ${uniqueTraders} unique traders. A handful of wallets can move — or fake — this market.`,
      pt: `${fmtUsd(volume)} de volume em 24h vieram de apenas ${uniqueTraders} traders únicos. Um punhado de carteiras pode mover — ou falsificar — este mercado.`,
    });
  } else if (uniqueTraders !== null && uniqueTraders > 0 && trades / uniqueTraders > 50) {
    flags.push({
      key: "wash-trading",
      severity: "warn",
      en: `${trades} trades from ${uniqueTraders} unique traders in 24h (${Math.round(trades / uniqueTraders)} trades per trader) — a pattern consistent with bots or fake trading volume.`,
      pt: `${trades} trades de ${uniqueTraders} traders únicos em 24h (${Math.round(trades / uniqueTraders)} trades por trader) — padrão compatível com bots ou volume de negociação falso.`,
    });
  }
  const marketCap = num(pool.marketCapUsd);
  const fdv = num(pool.fdvUsd);
  if (marketCap !== null && marketCap > 0 && fdv !== null && fdv > 0 && marketCap / fdv < 0.2) {
    flags.push({
      key: "low-float",
      severity: "warn",
      en: `Market cap (${fmtUsd(marketCap)}) is under 20% of the headline value, FDV (${fmtUsd(fdv)}). Most tokens are not circulating yet — future releases can dilute holders hard.`,
      pt: `O valor de mercado (${fmtUsd(marketCap)}) é menos de 20% do valor de fachada, o FDV (${fmtUsd(fdv)}). A maior parte dos tokens ainda não circula — liberações futuras podem diluir forte os detentores.`,
    });
  }
  return flags;
}


/**
 * How much of the score rests on real numbers vs assumptions. Missing
 * fields already score mid-level risk; this tells the reader, in plain
 * language, how much to trust the total.
 */
export function dataQuality(pool, now = Date.now()) {
  const reserve = num(pool.reserveInUsd);
  const volume = num(pool.volume24hUsd);
  const fdv = num(pool.fdvUsd);
  const buys = num(pool.buys24h);
  const sells = num(pool.sells24h);
  const checks = [
    ["liquidity", reserve !== null && reserve >= 0 ? reserve : null],
    ["pool age", ageHours(pool.poolCreatedAt, now)],
    ["24h volume", volume !== null && volume >= 0 ? volume : null],
    ["24h price change", num(pool.priceChange24hPct)],
    ["headline value (FDV)", fdv !== null && fdv > 0 ? fdv : null],
    ["buy/sell flow", buys !== null && sells !== null && buys >= 0 && sells >= 0 && buys + sells > 0 ? buys + sells : null],
  ];
  const missing = checks.filter(([, v]) => v === null).map(([name]) => name);
  const present = checks.length - missing.length;
  const level = missing.length === 0 ? "high" : missing.length <= 2 ? "medium" : "low";
  const missingPt = {
    "liquidity": "liquidez", "pool age": "idade do pool", "24h volume": "volume de 24h",
    "24h price change": "variação de preço em 24h", "headline value (FDV)": "valor de fachada (FDV)",
    "buy/sell flow": "fluxo de compras/vendas",
  };
  return {
    level,
    fieldsPresent: present,
    fieldsTotal: checks.length,
    missing,
    en: missing.length === 0
      ? `Data confidence: high — all ${checks.length} inputs were present.`
      : `Data confidence: ${level} — ${present} of ${checks.length} inputs were present; missing: ${missing.join(", ")}. Missing inputs count as mid-level risk, so treat the score as a rough guide.`,
    pt: missing.length === 0
      ? `Confiança nos dados: alta — todos os ${checks.length} dados estavam presentes.`
      : `Confiança nos dados: ${level === "medium" ? "média" : "baixa"} — ${present} de ${checks.length} dados estavam presentes; faltam: ${missing.map((m) => missingPt[m]).join(", ")}. Dado que falta conta como risco intermediário, então trate a nota como uma referência aproximada.`,
  };
}

/**
 * Concrete exit check, no model and no false precision: how big a
 * plain $100 / $500 sale is next to the pool's total liquidity.
 * It is a size comparison, not a price-impact quote.
 */
export function exitCheck(pool) {
  const reserve = num(pool.reserveInUsd);
  if (reserve === null || reserve <= 0) {
    return {
      reserveInUsd: reserve, sales: [],
      en: "Exit check: liquidity could not be read, so there is no honest way to judge how hard selling would be. Treat that unknown as a warning.",
      pt: "Teste de saída: a liquidez não pôde ser lida, então não há como julgar com honestidade se vender seria difícil. Trate esse desconhecido como um aviso.",
    };
  }
  const sales = [100, 500].map((amountUsd) => ({
    amountUsd,
    shareOfLiquidityPct: (amountUsd / reserve) * 100,
  }));
  const worst = sales[1].shareOfLiquidityPct;
  const en = worst >= 10
    ? `Exit check: selling $500 would be ${worst.toFixed(1)}% of all the money in this pool (${fmtUsd(reserve)}). That is a big bite — the price would likely move hard against the seller, if the sale goes through at all.`
    : worst >= 1
      ? `Exit check: selling $500 would be ${worst.toFixed(2)}% of all the money in this pool (${fmtUsd(reserve)}). Noticeable, but not pool-breaking on its own.`
      : `Exit check: selling $500 would be only ${worst.toFixed(3)}% of all the money in this pool (${fmtUsd(reserve)}). Small next to the pool, at least today.`;
  const pt = worst >= 10
    ? `Teste de saída: vender US$ 500 seria ${worst.toFixed(1)}% de todo o dinheiro deste pool (${fmtUsd(reserve)}). É uma mordida grande — o preço provavelmente se moveria forte contra quem vende, se a venda sair.`
    : worst >= 1
      ? `Teste de saída: vender US$ 500 seria ${worst.toFixed(2)}% de todo o dinheiro deste pool (${fmtUsd(reserve)}). É perceptível, mas sozinho não quebra o pool.`
      : `Teste de saída: vender US$ 500 seria só ${worst.toFixed(3)}% de todo o dinheiro deste pool (${fmtUsd(reserve)}). Pequeno perto do pool, pelo menos hoje.`;
  return { reserveInUsd: reserve, sales, en, pt };
}

export function bandForScore(score) {
  if (score >= 65) return "high";
  if (score >= 40) return "caution";
  return "healthier";
}

/**
 * Analyze one normalized pool.
 * pool: { name, reserveInUsd, volume24hUsd, fdvUsd, priceChange24hPct,
 *         poolCreatedAt, buys24h, sells24h }
 */
export function analyzePool(pool, now = Date.now()) {
  const reserve = num(pool.reserveInUsd);
  const volume = num(pool.volume24hUsd);
  const fdv = num(pool.fdvUsd);
  const change = num(pool.priceChange24hPct);
  const hours = ageHours(pool.poolCreatedAt, now);

  const factors = [
    liquidityFactor(reserve),
    ageFactor(hours),
    turnoverFactor(volume, reserve),
    volatilityFactor(change),
    valuationFactor(fdv, reserve),
    flowFactor(num(pool.buys24h), num(pool.sells24h)),
  ];

  const score = Math.min(100, factors.reduce((sum, f) => sum + f.points, 0));
  const band = bandForScore(score);

  const verdict = {
    healthier: {
      en: "Relatively healthier for a long-tail pool. Still speculative — size small and verify the contract before any decision.",
      pt: "Relativamente mais saudável para um pool long-tail. Ainda especulativo — opere pequeno e verifique o contrato antes de qualquer decisão.",
    },
    caution: {
      en: "Caution. Several risk factors are elevated; only consider with strict size limits and an exit plan.",
      pt: "Cautela. Vários fatores de risco estão elevados; só considere com limite rígido de tamanho e plano de saída.",
    },
    high: {
      en: "High risk. The combination of factors here is where most long-tail losses happen. The agent's advice is to watch, not touch.",
      pt: "Risco alto. É nesta combinação de fatores que acontecem a maioria das perdas no long-tail. O conselho do agente é observar, não tocar.",
    },
  }[band];

  const analysis = { score, band, factors, verdict, ageHours: hours, flags: watchFlags(pool), dataQuality: dataQuality(pool, now), exitCheck: exitCheck(pool) };
  // Winner-ideas layer (exit plan, reasoning trail, liquidity guide,
  // survival/sellability, scout signal). Warnings/guidance only —
  // never changes the score.
  return { ...analysis, ...winnerIdeas(pool, analysis, now) };
}
