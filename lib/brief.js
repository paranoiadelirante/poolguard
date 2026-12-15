// PoolGuard Daily Brief — the autonomous agent's dated report.
//
// Input: analyzed pools (with .analysis from lib/agent.js) from the
// trending and new Solana lists. Output: a deterministic, plain-language
// brief in English and Portuguese. Every claim is computed from the pool
// numbers passed in — nothing is invented, no external LLM is involved.

function num(value) {
  // Number(null) and Number("") are 0 — missing data must stay missing,
  // never become a real zero (liquidity $0, +0.0% change, -100% journal).
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function fmtUsd(value) {
  const n = num(value);
  if (n === null) return "n/a";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(2)}`;
}

function fmtAge(hours) {
  if (hours === null || hours === undefined) return "n/a";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  return `${(hours / 24).toFixed(1)} d`;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

// Short, grounded reasons: the pool's own strongest risk factors (for the
// riskiest list) or its calmest factors (for the healthier list).
function topReasons(pool, count = 2) {
  return [...pool.analysis.factors]
    .sort((a, b) => b.points / b.max - a.points / a.max)
    .slice(0, count)
    .map((f) => ({ key: f.key, en: f.en, pt: f.pt }));
}

function calmReasons(pool, count = 2) {
  return [...pool.analysis.factors]
    .sort((a, b) => a.points / a.max - b.points / b.max)
    .slice(0, count)
    .map((f) => ({ key: f.key, en: f.en, pt: f.pt }));
}

function briefEntry(pool, reasons) {
  return {
    id: pool.id,
    address: pool.address,
    name: pool.name,
    dex: pool.dex,
    demo: Boolean(pool.demo),
    score: pool.analysis.score,
    band: pool.analysis.band,
    ageHours: pool.analysis.ageHours,
    priceUsd: pool.priceUsd ?? null,
    reserveInUsd: pool.reserveInUsd ?? null,
    volume24hUsd: pool.volume24hUsd ?? null,
    priceChange24hPct: pool.priceChange24hPct ?? null,
    reasons,
  };
}

export function buildBrief({ trending = [], newPools = [], now = Date.now(), siteUrl = "" } = {}) {
  const byKey = new Map();
  for (const pool of [...trending, ...newPools]) {
    const key = pool.address || pool.id;
    if (key && !byKey.has(key)) byKey.set(key, pool);
  }
  const pools = [...byKey.values()];

  const counts = { high: 0, caution: 0, healthier: 0 };
  for (const pool of pools) counts[pool.analysis.band] += 1;
  const medianScore = median(pools.map((p) => p.analysis.score));
  const totalLiquidity = pools.reduce((sum, p) => sum + (num(p.reserveInUsd) ?? 0), 0);
  const totalVolume = pools.reduce((sum, p) => sum + (num(p.volume24hUsd) ?? 0), 0);

  const riskiest = [...pools]
    .sort((a, b) => b.analysis.score - a.analysis.score || (num(a.reserveInUsd) ?? 0) - (num(b.reserveInUsd) ?? 0))
    .slice(0, 3);
  const riskiestKeys = new Set(riskiest.map((p) => p.address || p.id));
  const healthier = [...pools]
    .filter((p) => !riskiestKeys.has(p.address || p.id))
    .sort((a, b) => a.analysis.score - b.analysis.score || (num(b.reserveInUsd) ?? 0) - (num(a.reserveInUsd) ?? 0))
    .slice(0, 3);

  const freshLaunches = pools
    .filter((p) => p.analysis.ageHours !== null && p.analysis.ageHours < 1)
    .sort((a, b) => a.analysis.ageHours - b.analysis.ageHours)
    .slice(0, 5);

  const date = new Date(now).toISOString().slice(0, 10);
  const highShare = pools.length ? counts.high / pools.length : 0;

  let takeaway;
  if (!pools.length) {
    takeaway = {
      en: "No pools could be scanned in this run, so the agent has nothing to report yet.",
      pt: "Nenhum pool pôde ser escaneado nesta rodada, então o agente ainda não tem nada a reportar.",
    };
  } else if (highShare >= 0.4) {
    takeaway = {
      en: `Risk is elevated: ${counts.high} of ${pools.length} scanned pools are high risk (median score ${medianScore}/100). Treat new launches as guilty until proven innocent.`,
      pt: `O risco está elevado: ${counts.high} de ${pools.length} pools escaneados são de risco alto (score mediano ${medianScore}/100). Trate lançamentos novos como culpados até prova em contrário.`,
    };
  } else if (freshLaunches.length >= 5) {
    takeaway = {
      en: `Launch season: ${freshLaunches.length}+ pools under 1 hour old in this scan, median risk ${medianScore}/100. Most will not survive the day — patience is the edge.`,
      pt: `Temporada de lançamentos: ${freshLaunches.length}+ pools com menos de 1 hora neste scan, risco mediano ${medianScore}/100. A maioria não sobrevive ao dia — paciência é a vantagem.`,
    };
  } else if (medianScore !== null && medianScore < 40) {
    takeaway = {
      en: `A calmer scan: median risk ${medianScore}/100 with ${counts.healthier} healthier pools. Calmer is not safe — long-tail rules still apply.`,
      pt: `Um scan mais calmo: risco mediano ${medianScore}/100 com ${counts.healthier} pools mais saudáveis. Mais calmo não é seguro — as regras do long-tail continuam valendo.`,
    };
  } else {
    takeaway = {
      en: `A typical long-tail day: median risk ${medianScore}/100, ${counts.high} high-risk and ${counts.healthier} healthier pools out of ${pools.length} scanned.`,
      pt: `Um dia típico de long-tail: risco mediano ${medianScore}/100, ${counts.high} pools de risco alto e ${counts.healthier} mais saudáveis em ${pools.length} escaneados.`,
    };
  }

  const brief = {
    date,
    generatedAt: new Date(now).toISOString(),
    summary: {
      scanned: pools.length,
      trendingCount: trending.length,
      newCount: newPools.length,
      counts,
      medianScore,
      totalLiquidityUsd: Math.round(totalLiquidity),
      totalVolume24hUsd: Math.round(totalVolume),
      freshUnder1h: freshLaunches.length,
    },
    riskiest: riskiest.map((p) => briefEntry(p, topReasons(p))),
    healthier: healthier.map((p) => briefEntry(p, calmReasons(p))),
    freshLaunches: freshLaunches.map((p) => briefEntry(p, topReasons(p, 1))),
    takeaway,
  };
  brief.shareText = {
    en: shareText(brief, "en", siteUrl),
    pt: shareText(brief, "pt", siteUrl),
  };
  return brief;
}

// Compact text version for sharing (e.g. posting on X manually).
// No tags are added automatically; the user decides what to post.
export function shareText(brief, lang = "en", siteUrl = "") {
  const s = brief.summary;
  const line = (entry) => `${entry.name} (${entry.score}/100, liq ${fmtUsd(entry.reserveInUsd)})`;
  const parts =
    lang === "pt"
      ? [
          `PoolGuard — resumo do dia ${brief.date} 🛡️`,
          `${s.scanned} pools Solana escaneados · ${s.counts.high} risco alto · ${s.counts.caution} cautela · ${s.counts.healthier} mais saudáveis · risco mediano ${s.medianScore}/100`,
          brief.riskiest[0] ? `Mais arriscado: ${line(brief.riskiest[0])}` : null,
          brief.healthier[0] ? `Mais saudável: ${line(brief.healthier[0])}` : null,
          brief.freshLaunches.length ? `${brief.freshLaunches.length} lançamento(s) com menos de 1h sinalizados.` : null,
          "Dados CoinGecko. Não é recomendação de investimento.",
        ]
      : [
          `PoolGuard daily brief — ${brief.date} 🛡️`,
          `${s.scanned} Solana pools scanned · ${s.counts.high} high risk · ${s.counts.caution} caution · ${s.counts.healthier} healthier · median risk ${s.medianScore}/100`,
          brief.riskiest[0] ? `Riskiest: ${line(brief.riskiest[0])}` : null,
          brief.healthier[0] ? `Healthier: ${line(brief.healthier[0])}` : null,
          brief.freshLaunches.length ? `${brief.freshLaunches.length} launch(es) under 1h old flagged.` : null,
          "Data by CoinGecko. Not investment advice.",
        ];
  if (siteUrl) parts.push(siteUrl);
  return parts.filter(Boolean).join("\n");
}

export { fmtAge as briefFmtAge, fmtUsd as briefFmtUsd };
