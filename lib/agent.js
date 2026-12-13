// PoolGuard — risk agent.
//
// A deterministic, rule-based analysis engine. It reads one Solana DEX pool
// (as returned by the CoinGecko Onchain API) and produces:
//   - a risk score from 0 (healthier) to 100 (extreme risk)
//   - a band: "healthier" | "caution" | "high"
//   - a list of explained factors in English and Portuguese
//
// No external LLM is involved: every sentence in the report is generated
// from the pool's own numbers, so the output is auditable and reproducible.

function num(value) {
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
  if (reserve === null) {
    points = 15; severity = "warn";
    en = "Liquidity could not be read, so the agent assumes mid-level risk.";
    pt = "A liquidez não pôde ser lida, então o agente assume risco intermediário.";
  } else if (reserve < 1_000) {
    points = 30; severity = "danger";
    en = `Liquidity is only ${fmtUsd(reserve)}. A single medium sell can crash the price or make exiting impossible.`;
    pt = `A liquidez é de apenas ${fmtUsd(reserve)}. Uma única venda média pode derrubar o preço ou inviabilizar a saída.`;
  } else if (reserve < 10_000) {
    points = 24; severity = "danger";
    en = `Liquidity is very thin (${fmtUsd(reserve)}). Slippage will be brutal and the pool can be drained quickly.`;
    pt = `A liquidez é muito fina (${fmtUsd(reserve)}). O slippage será brutal e o pool pode ser drenado rapidamente.`;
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
  if (volume24h === null || reserve === null || reserve <= 0) {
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
    en = `24h volume is ${ratio.toFixed(1)}x the liquidity. That level of churn usually means bots, wash trading or a mania about to break.`;
    pt = `O volume de 24h é ${ratio.toFixed(1)}x a liquidez. Esse nível de giro geralmente indica bots, wash trading ou uma mania prestes a quebrar.`;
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
  if (fdv === null || reserve === null || reserve <= 0) {
    points = 5; severity = "warn";
    en = "FDV/liquidity could not be computed (FDV missing), so mid-level risk is assumed.";
    pt = "A relação FDV/liquidez não pôde ser calculada (FDV ausente), então assume-se risco intermediário.";
    return { key: "valuation", points, max, severity, en, pt };
  }
  const ratio = fdv / reserve;
  if (ratio > 50) {
    points = 10; severity = "danger";
    en = `FDV is ${ratio.toFixed(0)}x the liquidity. The headline valuation is backed by a puddle — tiny sells move the price a lot.`;
    pt = `O FDV é ${ratio.toFixed(0)}x a liquidez. A avaliação de fachada é sustentada por uma poça — vendas pequenas movem muito o preço.`;
  } else if (ratio > 20) {
    points = 7; severity = "warn";
    en = `FDV is ${ratio.toFixed(0)}x the liquidity. Valuation is stretched relative to real depth.`;
    pt = `O FDV é ${ratio.toFixed(0)}x a liquidez. A avaliação está esticada em relação à profundidade real.`;
  } else if (ratio > 10) {
    points = 4; severity = "warn";
    en = `FDV is ${ratio.toFixed(0)}x the liquidity — acceptable for the segment, still worth watching.`;
    pt = `O FDV é ${ratio.toFixed(0)}x a liquidez — aceitável para o segmento, ainda vale acompanhar.`;
  } else if (ratio > 5) {
    points = 2; severity = "ok";
    en = `FDV is ${ratio.toFixed(1)}x the liquidity, a reasonable backing ratio.`;
    pt = `O FDV é ${ratio.toFixed(1)}x a liquidez, uma relação de lastro razoável.`;
  } else {
    points = 0; severity = "ok";
    en = `FDV is only ${ratio.toFixed(1)}x the liquidity — valuation is well backed by depth.`;
    pt = `O FDV é apenas ${ratio.toFixed(1)}x a liquidez — a avaliação é bem sustentada pela profundidade.`;
  }
  return { key: "valuation", points, max, severity, en, pt };
}

function flowFactor(buys, sells) {
  const max = 8;
  let points, severity, en, pt;
  const total = (buys ?? 0) + (sells ?? 0);
  if (!total) {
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
      en: `Price moved ${signed} in the last hour alone. Entries mid-spike usually pay for someone else's exit.`,
      pt: `O preço variou ${signed} só na última hora. Entrar no meio do spike geralmente paga a saída de outra pessoa.`,
    });
  }
  const uniqueTraders = num(pool.uniqueTraders24h);
  const volume = num(pool.volume24hUsd);
  const trades = (num(pool.buys24h) ?? 0) + (num(pool.sells24h) ?? 0);
  if (uniqueTraders !== null && volume !== null && volume >= 50_000 && uniqueTraders < 100) {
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
      en: `${trades} trades from ${uniqueTraders} unique traders in 24h (${Math.round(trades / uniqueTraders)} trades per trader) — a pattern consistent with bots or wash trading.`,
      pt: `${trades} trades de ${uniqueTraders} traders únicos em 24h (${Math.round(trades / uniqueTraders)} trades por trader) — padrão compatível com bots ou wash trading.`,
    });
  }
  const marketCap = num(pool.marketCapUsd);
  const fdv = num(pool.fdvUsd);
  if (marketCap !== null && fdv !== null && fdv > 0 && marketCap / fdv < 0.2) {
    flags.push({
      key: "low-float",
      severity: "warn",
      en: `Market cap (${fmtUsd(marketCap)}) is under 20% of FDV (${fmtUsd(fdv)}). Most supply is not circulating yet — future unlocks can dilute holders hard.`,
      pt: `O valor de mercado (${fmtUsd(marketCap)}) é menos de 20% do FDV (${fmtUsd(fdv)}). A maior parte da oferta ainda não circula — desbloqueios futuros podem diluir forte os detentores.`,
    });
  }
  return flags;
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

  return { score, band, factors, verdict, ageHours: hours, flags: watchFlags(pool) };
}
