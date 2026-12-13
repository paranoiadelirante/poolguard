const I18N = {
  en: {
    tagline: "A plain-spoken risk check for Solana long-tail pools",
    refresh: "Refresh",
    trending: "Trending pools",
    newPools: "New pools",
    searchPlaceholder: "Search token or pool…",
    minLiquidity: "Min. liquidity",
    sortBy: "Sort by",
    sortRiskHigh: "Risk: high → low",
    sortRiskLow: "Risk: low → high",
    sortVolume: "Volume 24h",
    sortLiquidity: "Liquidity",
    sortAge: "Newest first",
    onlyNew: "Only < 24h old",
    footerData: "Onchain DEX pool data for the Solana network.",
    disclaimer:
      "Read-only research tool. No wallet, no orders, no custody. Risk scores are heuristic and this is not investment advice. Most long-tail tokens go to zero.",
    demoBadge: "DEMO DATA",
    liveBadge: "LIVE · COINGECKO",
    loading: "Agent is scanning Solana pools…",
    empty: "No pools match these filters. Try lowering the minimum liquidity or clearing the search.",
    poolsScanned: "pools scanned",
    highRisk: "high risk",
    caution: "caution",
    healthier: "healthier",
    medianScore: "median risk score",
    liquidity: "Liquidity",
    volume24h: "Volume 24h",
    age: "Pool age",
    price: "Price",
    fdv: "FDV",
    marketCap: "Market cap",
    change24h: "Change 24h",
    buysSells: "Buys / sells 24h",
    uniqueTraders: "Unique traders 24h",
    dex: "DEX",
    poolAddress: "Pool address",
    baseToken: "Base token",
    agentReport: "Agent report",
    riskScore: "risk",
    viewOnGeckoTerminal: "View pool on GeckoTerminal ↗",
    updated: "Updated",
    cached: "cached snapshot",
    bands: { high: "High risk", caution: "Caution", healthier: "Healthier" },
    factors: {
      liquidity: "Liquidity depth",
      age: "Pool age",
      turnover: "Volume / liquidity churn",
      volatility: "Price volatility (24h)",
      valuation: "FDV vs liquidity",
      flow: "Buy / sell flow",
    },
    dailyBrief: "Daily brief",
    trackRecord: "Track record",
    briefTitle: "Daily brief",
    briefIntro: "Every day the agent scans trending + new Solana pools on its own and writes this report. Every number below comes straight from CoinGecko data — no invented claims.",
    briefTakeaway: "Agent's takeaway",
    briefRiskiest: "Riskiest right now — watch, don't touch",
    briefHealthier: "Healthier right now — still speculative",
    briefFresh: "Fresh launches (< 1h old)",
    briefFreshNone: "No launches under 1 hour old in this scan.",
    briefCopy: "Copy share text",
    briefCopied: "Copied ✓",
    briefLoading: "Agent is writing today's brief…",
    briefError: "Could not load the brief",
    journalTitle: "Track record — paper signals",
    journalIntro: "Dogfooding, on the record: every day the agent's highlighted pools (healthier + riskiest) are recorded here with price, liquidity and risk score, then followed up at 1h / 6h / 24h. Paper tracking only — no real trades, no wallet, not financial advice. If the filter has no value, this page will show it.",
    journalEmpty: "No signals recorded yet. Open the Daily brief and today's highlights will be recorded automatically.",
    journalRecorded: "recorded",
    journalMeasured: "still in scan",
    journalGone: "left the scan",
    journalMedianChange: "median change since recorded",
    journalSince: "since recorded",
    journalNotInScan: "not in current scan",
    journalEntry: "entry",
    journalNow: "now",
    journalClear: "Clear journal",
    journalSmallSample: "Small sample — treat as anecdote, not proof.",
    kindHealthier: "healthier pick",
    kindRiskiest: "riskiest flag",
    selectPool: "Select a pool to read the agent's full report.",
    errorPrefix: "Could not load pools",
  },
  pt: {
    tagline: "Uma checagem de risco direta, sem enrolação, pras pools long-tail da Solana",
    refresh: "Atualizar",
    trending: "Pools em tendência",
    newPools: "Pools novos",
    searchPlaceholder: "Buscar token ou pool…",
    minLiquidity: "Liquidez mínima",
    sortBy: "Ordenar por",
    sortRiskHigh: "Risco: alto → baixo",
    sortRiskLow: "Risco: baixo → alto",
    sortVolume: "Volume 24h",
    sortLiquidity: "Liquidez",
    sortAge: "Mais novos primeiro",
    onlyNew: "Só com < 24h",
    footerData: "Dados onchain de pools DEX da rede Solana.",
    disclaimer:
      "Ferramenta de pesquisa somente leitura. Sem carteira, sem ordens, sem custódia. Os scores de risco são heurísticos e isto não é recomendação de investimento. A maioria dos tokens long-tail vai a zero.",
    demoBadge: "DADOS DEMO",
    liveBadge: "AO VIVO · COINGECKO",
    loading: "O agente está escaneando pools da Solana…",
    empty: "Nenhum pool corresponde a estes filtros. Tente reduzir a liquidez mínima ou limpar a busca.",
    poolsScanned: "pools escaneados",
    highRisk: "risco alto",
    caution: "cautela",
    healthier: "mais saudáveis",
    medianScore: "score de risco mediano",
    liquidity: "Liquidez",
    volume24h: "Volume 24h",
    age: "Idade do pool",
    price: "Preço",
    fdv: "FDV",
    marketCap: "Valor de mercado",
    change24h: "Variação 24h",
    buysSells: "Compras / vendas 24h",
    uniqueTraders: "Traders únicos 24h",
    dex: "DEX",
    poolAddress: "Endereço do pool",
    baseToken: "Token base",
    agentReport: "Relatório do agente",
    riskScore: "risco",
    viewOnGeckoTerminal: "Ver pool no GeckoTerminal ↗",
    updated: "Atualizado",
    cached: "snapshot em cache",
    bands: { high: "Risco alto", caution: "Cautela", healthier: "Mais saudável" },
    factors: {
      liquidity: "Profundidade da liquidez",
      age: "Idade do pool",
      turnover: "Giro volume / liquidez",
      volatility: "Volatilidade do preço (24h)",
      valuation: "FDV vs liquidez",
      flow: "Fluxo de compras / vendas",
    },
    dailyBrief: "Resumo do dia",
    trackRecord: "Histórico",
    briefTitle: "Resumo do dia",
    briefIntro: "Todo dia o agente escaneia sozinho as pools em tendência + novas da Solana e escreve este relatório. Cada número abaixo vem direto dos dados da CoinGecko — nada inventado.",
    briefTakeaway: "Leitura do agente",
    briefRiskiest: "Mais arriscados agora — observar, não tocar",
    briefHealthier: "Mais saudáveis agora — ainda especulativos",
    briefFresh: "Lançamentos frescos (< 1h)",
    briefFreshNone: "Nenhum lançamento com menos de 1 hora neste scan.",
    briefCopy: "Copiar texto pra compartilhar",
    briefCopied: "Copiado ✓",
    briefLoading: "O agente está escrevendo o resumo de hoje…",
    briefError: "Não foi possível carregar o resumo",
    journalTitle: "Histórico — sinais em papel",
    journalIntro: "Dogfooding registrado: todo dia as pools destacadas pelo agente (mais saudáveis + mais arriscadas) são gravadas aqui com preço, liquidez e score de risco, e acompanhadas em 1h / 6h / 24h. Só acompanhamento em papel — sem trades reais, sem carteira, não é recomendação financeira. Se o filtro não tiver valor, esta página vai mostrar.",
    journalEmpty: "Nenhum sinal registrado ainda. Abra o Resumo do dia e os destaques de hoje serão registrados automaticamente.",
    journalRecorded: "registrados",
    journalMeasured: "ainda no scan",
    journalGone: "saíram do scan",
    journalMedianChange: "variação mediana desde o registro",
    journalSince: "desde o registro",
    journalNotInScan: "fora do scan atual",
    journalEntry: "entrada",
    journalNow: "agora",
    journalClear: "Limpar histórico",
    journalSmallSample: "Amostra pequena — trate como anedota, não prova.",
    kindHealthier: "destaque saudável",
    kindRiskiest: "alerta de risco",
    selectPool: "Selecione um pool para ler o relatório completo do agente.",
    errorPrefix: "Não foi possível carregar os pools",
  },
};

const state = {
  lang: localStorage.getItem("poolguard-lang") || "en",
  source: "trending",
  pools: [],
  selectedId: null,
  mode: null,
  fetchedAt: null,
  cached: false,
  view: "scanner",
  brief: null,
  briefMode: null,
};

const $ = (id) => document.getElementById(id);
const t = () => I18N[state.lang];

function fmtUsd(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(2)}`;
}

function fmtPrice(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1) return `$${n.toFixed(4)}`;
  if (n >= 0.01) return `$${n.toFixed(5)}`;
  return `$${n.toPrecision(3)}`;
}

function fmtAge(hours) {
  if (hours === null || hours === undefined) return "n/a";
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  if (hours < 48) return `${hours.toFixed(1)} h`;
  return `${(hours / 24).toFixed(1)} d`;
}

function fmtChange(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function applyI18n() {
  document.documentElement.lang = state.lang === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t()[el.dataset.i18n] ?? el.textContent;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t()[el.dataset.i18nPlaceholder] ?? el.placeholder;
  });
  $("lang-toggle").textContent = state.lang === "en" ? "PT" : "EN";
  renderModeBadge();
}

function renderModeBadge() {
  const badge = $("mode-badge");
  if (!state.mode) { badge.textContent = "…"; return; }
  badge.textContent = state.mode === "live" ? t().liveBadge : t().demoBadge;
  badge.className = `badge ${state.mode === "live" ? "badge-live" : "badge-demo"}`;
}

function visiblePools() {
  const query = $("search").value.trim().toLowerCase();
  const minLiquidity = Number($("min-liquidity").value);
  const onlyNew = $("only-new").checked;
  const sort = $("sort").value;

  let pools = state.pools.filter((pool) => {
    if (Number(pool.reserveInUsd || 0) < minLiquidity) return false;
    if (onlyNew && !(pool.analysis.ageHours !== null && pool.analysis.ageHours < 24)) return false;
    if (query) {
      const haystack = `${pool.name} ${pool.baseToken?.symbol ?? ""} ${pool.address}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const by = {
    "score-desc": (a, b) => b.analysis.score - a.analysis.score,
    "score-asc": (a, b) => a.analysis.score - b.analysis.score,
    volume: (a, b) => Number(b.volume24hUsd || 0) - Number(a.volume24hUsd || 0),
    liquidity: (a, b) => Number(b.reserveInUsd || 0) - Number(a.reserveInUsd || 0),
    age: (a, b) => (a.analysis.ageHours ?? 1e9) - (b.analysis.ageHours ?? 1e9),
  };
  return pools.sort(by[sort] ?? by["score-desc"]);
}

function renderSummary() {
  const pools = state.pools;
  const counts = { high: 0, caution: 0, healthier: 0 };
  for (const pool of pools) counts[pool.analysis.band] += 1;
  const scores = pools.map((p) => p.analysis.score).sort((a, b) => a - b);
  const median = scores.length ? scores[Math.floor(scores.length / 2)] : "—";
  $("summary").innerHTML = `
    <div class="stat"><div class="value">${pools.length}</div><div class="label">${t().poolsScanned}</div></div>
    <div class="stat"><div class="value danger">${counts.high}</div><div class="label">${t().highRisk}</div></div>
    <div class="stat"><div class="value warn">${counts.caution}</div><div class="label">${t().caution}</div></div>
    <div class="stat"><div class="value ok">${counts.healthier}</div><div class="label">${t().healthier}</div></div>
    <div class="stat"><div class="value">${median}</div><div class="label">${t().medianScore} (0–100)</div></div>`;
}

function renderList() {
  const pools = visiblePools();
  const list = $("pool-list");
  if (!pools.length) {
    list.innerHTML = `<div class="empty">${t().empty}</div>`;
    return;
  }
  list.innerHTML = pools.map((pool) => {
    const { score, band, ageHours } = pool.analysis;
    const change = Number(pool.priceChange24hPct);
    return `
    <button type="button" class="pool-card ${pool.id === state.selectedId ? "selected" : ""}" data-id="${escapeHtml(pool.id)}">
      <div class="score-ring band-${band}" style="--score:${score}">
        <div>${score}<small>${t().riskScore}</small></div>
      </div>
      <div class="pool-main">
        <div class="pool-name">${escapeHtml(pool.name)}${pool.demo ? " · DEMO" : ""}</div>
        <div class="pool-meta">${escapeHtml(pool.dex)} · ${t().age}: ${fmtAge(ageHours)}</div>
        <div class="pool-numbers">
          <span>${t().liquidity} <strong>${fmtUsd(pool.reserveInUsd)}</strong></span>
          <span>${t().volume24h} <strong>${fmtUsd(pool.volume24hUsd)}</strong></span>
          <span>${t().price} <strong>${fmtPrice(pool.priceUsd)}</strong></span>
          <span class="${change >= 0 ? "up" : "down"}"><strong>${fmtChange(pool.priceChange24hPct)}</strong> 24h</span>
        </div>
      </div>
      <span class="band-chip chip-${band}">${t().bands[band]}</span>
    </button>`;
  }).join("");

  list.querySelectorAll(".pool-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedId = card.dataset.id;
      renderList();
      renderDetail();
      if (window.innerWidth <= 920) {
        $("detail").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function renderDetail() {
  const pool = state.pools.find((p) => p.id === state.selectedId) ?? visiblePools()[0];
  const detail = $("detail");
  if (!pool) {
    detail.innerHTML = `<p>${t().selectPool}</p>`;
    return;
  }
  state.selectedId = pool.id;
  const { score, band, factors, verdict, ageHours } = pool.analysis;
  const lang = state.lang;
  const geckoUrl = pool.demo
    ? null
    : `https://www.geckoterminal.com/solana/pools/${encodeURIComponent(pool.address)}`;

  detail.innerHTML = `
    <h2>${escapeHtml(pool.name)}${pool.demo ? " · DEMO" : ""}</h2>
    <div class="sub">${escapeHtml(pool.dex)} · Solana · ${t().age}: ${fmtAge(ageHours)}</div>
    <div style="display:flex;align-items:center;gap:16px">
      <div class="score-ring band-${band}" style="--score:${score};width:76px;height:76px;font-size:24px">
        <div>${score}<small>${t().riskScore}</small></div>
      </div>
      <span class="band-chip chip-${band}" style="font-size:14px;padding:7px 16px">${t().bands[band]}</span>
    </div>
    <div class="verdict"><strong>${t().agentReport}:</strong> ${escapeHtml(verdict[lang])}</div>
    <div class="detail-grid">
      <div class="cell"><div class="k">${t().price}</div><div class="v">${fmtPrice(pool.priceUsd)}</div></div>
      <div class="cell"><div class="k">${t().change24h}</div><div class="v">${fmtChange(pool.priceChange24hPct)}</div></div>
      <div class="cell"><div class="k">${t().liquidity}</div><div class="v">${fmtUsd(pool.reserveInUsd)}</div></div>
      <div class="cell"><div class="k">${t().volume24h}</div><div class="v">${fmtUsd(pool.volume24hUsd)}</div></div>
      <div class="cell"><div class="k">${t().fdv}</div><div class="v">${fmtUsd(pool.fdvUsd)}</div></div>
      <div class="cell"><div class="k">${t().marketCap}</div><div class="v">${fmtUsd(pool.marketCapUsd)}</div></div>
      <div class="cell"><div class="k">${t().buysSells}</div><div class="v">${pool.buys24h ?? "n/a"} / ${pool.sells24h ?? "n/a"}</div></div>
      <div class="cell"><div class="k">${t().uniqueTraders}</div><div class="v">${pool.uniqueTraders24h ?? "n/a"}</div></div>
    </div>
    ${factors.map((factor) => `
      <div class="factor">
        <div class="factor-head">
          <span>${t().factors[factor.key]}</span>
          <span>${factor.points}/${factor.max}</span>
        </div>
        <div class="factor-bar"><div class="sev-${factor.severity}" style="width:${(factor.points / factor.max) * 100}%"></div></div>
        <p>${escapeHtml(factor[lang])}</p>
      </div>`).join("")}
    <div class="detail-grid">
      <div class="cell"><div class="k">${t().poolAddress}</div><div class="v" style="font-size:11px">${escapeHtml(pool.address)}</div></div>
      <div class="cell"><div class="k">${t().baseToken}</div><div class="v" style="font-size:11px">${escapeHtml(pool.baseToken?.address ?? "n/a")}</div></div>
    </div>
    ${geckoUrl ? `<p><a href="${geckoUrl}" target="_blank" rel="noreferrer">${t().viewOnGeckoTerminal}</a></p>` : ""}
  `;
}

function renderAll() {
  renderModeBadge();
  renderSummary();
  renderList();
  renderDetail();
  if (state.fetchedAt) {
    $("updated").textContent =
      `${t().updated}: ${new Date(state.fetchedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")}` +
      (state.cached ? ` · ${t().cached}` : "");
  }
}

async function load(force = false) {
  const notice = $("notice");
  $("pool-list").innerHTML = `<div class="loading">${t().loading}</div>`;
  try {
    const response = await fetch(`/api/pools?source=${state.source}${force ? "&force=1" : ""}`);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
    state.pools = body.pools;
    state.mode = body.mode;
    state.fetchedAt = body.fetchedAt;
    state.cached = Boolean(body.cached);
    if (!state.pools.some((p) => p.id === state.selectedId)) {
      state.selectedId = state.pools[0]?.id ?? null;
    }
    const messages = [body.notice, body.warning].filter(Boolean);
    notice.hidden = messages.length === 0;
    notice.className = "notice";
    notice.textContent = messages.join(" ");
    renderAll();
  } catch (error) {
    notice.hidden = false;
    notice.className = "notice error";
    notice.textContent = `${t().errorPrefix}: ${error.message}`;
    $("pool-list").innerHTML = `<div class="empty">${t().empty}</div>`;
  }
}

function setSource(source) {
  state.source = source;
  setView("scanner");
  load();
}

$("tab-trending").addEventListener("click", () => setSource("trending"));
$("tab-new").addEventListener("click", () => setSource("new"));
$("tab-brief").addEventListener("click", () => setView("brief"));
$("tab-journal").addEventListener("click", () => setView("journal"));
$("refresh").addEventListener("click", () => {
  if (state.view === "brief" || state.view === "journal") loadBrief(true);
  else load(true);
});
$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "pt" : "en";
  localStorage.setItem("poolguard-lang", state.lang);
  applyI18n();
  renderAll();
  if (state.view === "brief") renderBrief();
  if (state.view === "journal") renderJournal();
});
for (const id of ["search", "min-liquidity", "sort", "only-new"]) {
  $(id).addEventListener("input", () => { renderList(); renderDetail(); });
}


// ---------------------------------------------------------------------------
// Daily Brief + signal journal (paper-trading dogfooding).
// Journal logic mirrors lib/journal.js (tested there); storage is
// localStorage for the MVP, one signal per pool/kind/day, first record
// stands. No real trades, no wallet — measurement only.
// ---------------------------------------------------------------------------
const JOURNAL_KEY = "poolguard-journal-v1";

function loadJournal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(JOURNAL_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function recordBriefSignals(brief) {
  const recordedAt = brief.generatedAt;
  const incoming = [
    ...brief.healthier.map((e) => ({ ...e, kind: "healthier" })),
    ...brief.riskiest.map((e) => ({ ...e, kind: "riskiest" })),
  ].map((e) => ({
    id: `${recordedAt.slice(0, 10)}:${e.kind}:${e.address || e.id}`,
    kind: e.kind,
    name: e.name,
    address: e.address ?? null,
    dex: e.dex ?? null,
    demo: Boolean(e.demo),
    recordedAt,
    entryPriceUsd: Number(e.priceUsd) || null,
    entryLiquidityUsd: Number(e.reserveInUsd) || null,
    entryScore: e.score ?? null,
    entryBand: e.band ?? null,
  }));
  const existing = loadJournal();
  const seen = new Set(existing.map((s) => s.id));
  const merged = [...existing, ...incoming.filter((s) => !seen.has(s.id))];
  merged.sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(merged.slice(0, 500)));
  return merged;
}

function briefEntryHtml(entry) {
  const lang = state.lang;
  return `
  <article class="brief-entry">
    <div class="score-ring band-${entry.band}"><div>${entry.score}<small>${t().riskScore}</small></div></div>
    <div class="brief-entry-main">
      <div class="pool-name">${escapeHtml(entry.name)}${entry.demo ? " · DEMO" : ""}</div>
      <div class="pool-meta">${escapeHtml(entry.dex)} · ${t().age}: ${fmtAge(entry.ageHours)} · ${t().liquidity} ${fmtUsd(entry.reserveInUsd)} · ${t().volume24h} ${fmtUsd(entry.volume24hUsd)} · ${fmtChange(entry.priceChange24hPct)} 24h</div>
      ${entry.reasons.map((r) => `<p class="brief-reason">${escapeHtml(r[lang])}</p>`).join("")}
    </div>
    <span class="band-chip chip-${entry.band}">${t().bands[entry.band]}</span>
  </article>`;
}

function renderBrief() {
  const view = $("brief-view");
  const brief = state.brief;
  if (!brief) {
    view.innerHTML = `<div class="loading">${t().briefLoading}</div>`;
    return;
  }
  const s = brief.summary;
  const lang = state.lang;
  view.innerHTML = `
    <div class="brief-head">
      <div>
        <h2>${t().briefTitle} — ${escapeHtml(brief.date)}</h2>
        <p class="brief-intro">${t().briefIntro}</p>
      </div>
      <button id="brief-copy" class="btn" type="button">${t().briefCopy}</button>
    </div>
    <div class="summary brief-summary">
      <div class="stat"><div class="value">${s.scanned}</div><div class="label">${t().poolsScanned}</div></div>
      <div class="stat"><div class="value danger">${s.counts.high}</div><div class="label">${t().highRisk}</div></div>
      <div class="stat"><div class="value warn">${s.counts.caution}</div><div class="label">${t().caution}</div></div>
      <div class="stat"><div class="value ok">${s.counts.healthier}</div><div class="label">${t().healthier}</div></div>
      <div class="stat"><div class="value">${s.medianScore ?? "—"}</div><div class="label">${t().medianScore} (0–100)</div></div>
    </div>
    <div class="verdict brief-takeaway"><strong>${t().briefTakeaway}:</strong> ${escapeHtml(brief.takeaway[lang])}</div>
    <h3 class="brief-h3">${t().briefRiskiest}</h3>
    ${brief.riskiest.map(briefEntryHtml).join("")}
    <h3 class="brief-h3">${t().briefHealthier}</h3>
    ${brief.healthier.map(briefEntryHtml).join("")}
    <h3 class="brief-h3">${t().briefFresh}</h3>
    ${brief.freshLaunches.length ? brief.freshLaunches.map(briefEntryHtml).join("") : `<p class="brief-none">${t().briefFreshNone}</p>`}
  `;
  $("brief-copy").addEventListener("click", async (event) => {
    try {
      await navigator.clipboard.writeText(brief.shareText[lang]);
      event.target.textContent = t().briefCopied;
      setTimeout(() => { event.target.textContent = t().briefCopy; }, 2000);
    } catch {
      window.prompt(t().briefCopy, brief.shareText[lang]);
    }
  });
}

async function loadBrief(force = false) {
  renderBrief();
  try {
    const response = await fetch(`/api/brief${force ? "?force=1" : ""}`);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
    state.brief = body.brief;
    state.briefMode = body.mode;
    state.mode = body.mode;
    state.fetchedAt = body.fetchedAt;
    state.cached = Boolean(body.cached);
    const messages = [body.notice, body.warning].filter(Boolean);
    const notice = $("notice");
    notice.hidden = messages.length === 0;
    notice.className = "notice";
    notice.textContent = messages.join(" ");
    recordBriefSignals(body.brief);
    renderModeBadge();
    renderBrief();
    if (state.view === "journal") renderJournal();
  } catch (error) {
    $("brief-view").innerHTML = `<div class="empty">${t().briefError}: ${escapeHtml(error.message)}</div>`;
  }
}

function currentPoolIndex() {
  const index = new Map();
  for (const pool of state.pools) {
    if (pool.address) index.set(pool.address, { priceUsd: pool.priceUsd, score: pool.analysis.score });
  }
  if (state.brief) {
    for (const entry of [...state.brief.riskiest, ...state.brief.healthier, ...state.brief.freshLaunches]) {
      if (entry.address && !index.has(entry.address)) {
        index.set(entry.address, { priceUsd: entry.priceUsd, score: entry.score });
      }
    }
  }
  return index;
}

function renderJournal() {
  const view = $("journal-view");
  const signals = loadJournal();
  const current = currentPoolIndex();
  const now = Date.now();
  const enriched = signals.map((signal) => {
    const cur = signal.address ? current.get(signal.address) : null;
    const entry = Number(signal.entryPriceUsd);
    const nowPrice = cur ? Number(cur.priceUsd) : null;
    const changePct =
      cur && entry > 0 && Number.isFinite(nowPrice)
        ? ((nowPrice - entry) / entry) * 100
        : null;
    return {
      ...signal,
      ageHours: Math.max(0, (now - Date.parse(signal.recordedAt)) / 3_600_000),
      inScan: Boolean(cur),
      currentPriceUsd: nowPrice,
      currentScore: cur?.score ?? null,
      changePct,
    };
  });

  const groupStats = (kind) => {
    const group = enriched.filter((s) => s.kind === kind);
    const measured = group.filter((s) => s.changePct !== null);
    const changes = measured.map((s) => s.changePct).sort((a, b) => a - b);
    return {
      recorded: group.length,
      measured: measured.length,
      gone: group.filter((s) => !s.inScan).length,
      median: changes.length ? changes[Math.floor(changes.length / 2)] : null,
    };
  };
  const healthy = groupStats("healthier");
  const risky = groupStats("riskiest");
  const statLine = (label, g) =>
    `<div class="stat"><div class="value">${g.recorded}</div><div class="label">${label} · ${t().journalRecorded} · ${g.measured} ${t().journalMeasured} · ${g.gone} ${t().journalGone}${g.median !== null ? ` · ${t().journalMedianChange}: ${fmtChange(g.median)}` : ""}</div></div>`;

  view.innerHTML = `
    <div class="brief-head">
      <div>
        <h2>${t().journalTitle}</h2>
        <p class="brief-intro">${t().journalIntro}</p>
      </div>
      ${signals.length ? `<button id="journal-clear" class="btn btn-ghost" type="button">${t().journalClear}</button>` : ""}
    </div>
    ${signals.length ? `
    <div class="summary brief-summary">
      ${statLine(t().kindHealthier, healthy)}
      ${statLine(t().kindRiskiest, risky)}
    </div>
    ${enriched.length < 12 ? `<p class="brief-none">${t().journalSmallSample}</p>` : ""}
    ${enriched.map((s) => `
      <article class="brief-entry">
        <div class="score-ring band-${s.entryBand ?? "caution"}"><div>${s.entryScore ?? "—"}<small>${t().riskScore}</small></div></div>
        <div class="brief-entry-main">
          <div class="pool-name">${escapeHtml(s.name)}${s.demo ? " · DEMO" : ""}</div>
          <div class="pool-meta">${s.kind === "healthier" ? t().kindHealthier : t().kindRiskiest} · ${new Date(s.recordedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")} · ${fmtAge(s.ageHours)} ${t().journalSince}</div>
          <div class="pool-numbers">
            <span>${t().journalEntry} <strong>${fmtPrice(s.entryPriceUsd)}</strong></span>
            <span>${t().journalNow} <strong>${s.inScan ? fmtPrice(s.currentPriceUsd) : t().journalNotInScan}</strong></span>
            ${s.changePct !== null ? `<span class="${s.changePct >= 0 ? "up" : "down"}"><strong>${fmtChange(s.changePct)}</strong></span>` : ""}
            <span>${t().liquidity} <strong>${fmtUsd(s.entryLiquidityUsd)}</strong></span>
          </div>
        </div>
        <span class="band-chip chip-${s.entryBand ?? "caution"}">${t().bands[s.entryBand] ?? ""}</span>
      </article>`).join("")}
    ` : `<div class="empty">${t().journalEmpty}</div>`}
  `;
  const clearBtn = $("journal-clear");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem(JOURNAL_KEY);
      renderJournal();
    });
  }
}

function setView(view) {
  state.view = view;
  $("tab-trending").classList.toggle("active", view === "scanner" && state.source === "trending");
  $("tab-new").classList.toggle("active", view === "scanner" && state.source === "new");
  $("tab-brief").classList.toggle("active", view === "brief");
  $("tab-journal").classList.toggle("active", view === "journal");
  $("scanner-layout").hidden = view !== "scanner";
  $("control-row").hidden = view !== "scanner";
  $("summary").hidden = view !== "scanner";
  $("brief-view").hidden = view !== "brief";
  $("journal-view").hidden = view !== "journal";
  if (view === "brief" && !state.brief) loadBrief();
  if (view === "brief") renderBrief();
  if (view === "journal") {
    renderJournal();
    if (!state.brief) loadBrief();
  }
}


applyI18n();
load();
