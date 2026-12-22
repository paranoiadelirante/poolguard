const I18N = {
  en: {
    tagline: "A plain-spoken risk check for Solana long-tail pools",
    heroKicker: "Solana long-tail · live CoinGecko data · read-only",
    heroLine1: "Most new tokens die within hours.",
    heroLine2: "See the risk before you step in.",
    legendHealthier: "Healthier",
    legendCaution: "Caution",
    legendHigh: "High risk",
    legendNote: "0 = calmer · 100 = trap territory",
    howItWorks: "Check before you step in. Know when to get out. Evidence in plain language — never a buy signal, never your wallet.",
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
    fdv: "Headline value (FDV)",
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
      turnover: "Trading volume vs money in the pool",
      volatility: "Price volatility (24h)",
      valuation: "Headline value vs real money in the pool",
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
    journalIntro: "We test our own filter in public: every day the agent's highlighted pools (healthier + riskiest) are recorded here with price, liquidity and risk score, then followed up at 1h / 6h / 24h. Paper tracking only — no real trades, no wallet, not financial advice. If the filter has no value, this page will show it.",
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
    copyLink: "Copy link to this report",
    linkCopied: "Link copied ✓",
    flagsTitle: "Extra warnings from the agent",
    flagsNote: "Extra warnings from sudden 1h moves, how few traders there are, and how few tokens actually circulate. Warnings do not change the score.",
    journalPublic: "Public record: recorded automatically every day and followed up hourly on GitHub — the git history is the audit trail.",
    journalCheckpoint: "follow-up checks",
    calibrationTitle: "Does the score work? Measured in public",
    calibrationIntro: "The score is a fixed rule today. This table measures it against what actually happened 24h later, so the weights can be re-fit on real outcomes — not vibes.",
    calibrationMeasured: "measured at +24h",
    calibrationFellHalf: "fell 50% or more",
    poolNotFound: "That pool link could not be loaded",
    checkLabel: "Check any Solana pool before you step in",
    checkPlaceholder: "Paste a Solana pool address…",
    checkButton: "Check risk",
    checkHint: "Works for any pool, even one that is not trending. Read-only — we never touch your wallet.",
    checkInvalid: "That does not look like a Solana pool address. Paste the full pool address (not the token name).",
    checkLoading: "Checking that pool…",
    tokenChecksTitle: "Token contract checks",
    tokenChecksNote: "Read straight from Solana (read-only): can someone create more tokens, freeze accounts, or do a few accounts hold most of the supply? These warnings do not change the score.",
    tokenChecksLoading: "Checking the token contract on Solana…",
    errorPrefix: "Could not load pools",
    watchlist: "Watchlist · exit alerts",
    watchTitle: "Watchlist — exit alerts",
    watchIntro: "Pools you chose to watch, saved only in this browser. On every refresh we compare each one with the snapshot from when you added it and alert you here if the money in the pool drops 30%, the price falls 25%, or the risk score rises 15 points. No wallet, no orders — the alert tells you, the decision stays yours. No alert does not mean safe.",
    watchEmpty: "Nothing watched yet. Open a pool report and tap “Watch this pool”.",
    watchAdd: "Watch this pool",
    watchRemove: "Stop watching",
    watchSince: "watching since",
    watchNoAlert: "No exit trigger fired since you added it. That is not a safety guarantee.",
    watchNotify: "Enable browser notifications",
    reasoningTitle: "How the agent reached this score",
    winnerTitle: "Exit, survival and liquidity — plain checks",
    scoutTitle: "Signal scout",
    door1Step: "1 · Before you buy", door2Step: "2 · While you hold",
    door2Title: "Know when to get out",
    door2Text: "Watch a pool and get an exit alert here if the money in it drops 30%, the price falls 25%, or risk jumps 15 points.",
    door2Button: "Open exit alerts",
    qFreeze: "Can someone freeze it?", qSell: "Could you actually sell?",
    qSurvive: "Did it survive day two?", qExit: "Is the exit shrinking?",
    scoutAvoid: "Avoid", scoutWatch: "Watch", scoutInteresting: "Worth a look",
    scanNow: "The scan, right now", lastCheck: "Last check",
    qCanSell: "Can you sell?", qSurvived: "Did it survive?", qLiquidity: "If you provide liquidity", qExitPlan: "Your exit plan",
    paperTitle: "Paper bot — simulated trading, public ledger",
    paperIntro: "Fictional $1,000 bankroll, $100 simulated positions, automatic exits (liquidity -30%, price -25%, risk +15, trailing stop, 24h max), slippage and fees charged. Two rules tested: healthier pools, and dip-recovery after a brutal drop only when the exit is still real. No wallet, no real money — if the rules lose, this page shows it.",
    paperOpen: "open", paperClosed: "closed", paperWins: "wins", paperPnl: "paper PnL", paperExpectancy: "expectancy/trade",
    paperEmpty: "No paper positions yet — the bot opens only when a pool meets the rules. It runs hourly.",
  },
  pt: {
    tagline: "Uma checagem de risco direta, sem enrolação, pras pools long-tail da Solana",
    heroKicker: "Long-tail da Solana · dados CoinGecko ao vivo · só leitura",
    heroLine1: "A maioria dos tokens novos morre em horas.",
    heroLine2: "Veja o risco antes de entrar.",
    legendHealthier: "Mais saudável",
    legendCaution: "Cautela",
    legendHigh: "Risco alto",
    legendNote: "0 = mais calmo · 100 = território de armadilha",
    howItWorks: "Confira antes de entrar. Saiba quando sair. Evidência em linguagem simples — nunca sinal de compra, nunca sua carteira.",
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
    fdv: "Valor de fachada (FDV)",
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
      turnover: "Volume negociado vs dinheiro no pool",
      volatility: "Volatilidade do preço (24h)",
      valuation: "Valor de fachada vs dinheiro real no pool",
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
    journalIntro: "Testamos nosso próprio filtro em público: todo dia as pools destacadas pelo agente (mais saudáveis + mais arriscadas) são gravadas aqui com preço, liquidez e score de risco, e acompanhadas em 1h / 6h / 24h. Só acompanhamento em papel — sem trades reais, sem carteira, não é recomendação financeira. Se o filtro não tiver valor, esta página vai mostrar.",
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
    copyLink: "Copiar link deste relatório",
    linkCopied: "Link copiado ✓",
    flagsTitle: "Avisos extras do agente",
    flagsNote: "Avisos extras de movimentos repentinos em 1h, de quantos traders existem e de quantos tokens realmente circulam. Avisos não mudam a nota.",
    journalPublic: "Registro público: gravado automaticamente todo dia e acompanhado de hora em hora no GitHub — o histórico do git é a auditoria.",
    journalCheckpoint: "conferências de acompanhamento",
    calibrationTitle: "O score funciona? Medido em público",
    calibrationIntro: "Hoje o score é uma regra fixa. Esta tabela mede ele contra o que realmente aconteceu 24h depois, pra reajustar os pesos com resultado real — não com achismo.",
    calibrationMeasured: "medidos em +24h",
    calibrationFellHalf: "caíram 50% ou mais",
    poolNotFound: "Não foi possível carregar o pool desse link",
    checkLabel: "Confira qualquer pool da Solana antes de entrar",
    checkPlaceholder: "Cole o endereço de um pool da Solana…",
    checkButton: "Ver o risco",
    checkHint: "Funciona pra qualquer pool, mesmo fora dos em tendência. Só leitura — nunca tocamos na sua carteira.",
    checkInvalid: "Isso não parece um endereço de pool da Solana. Cole o endereço completo do pool (não o nome do token).",
    checkLoading: "Conferindo esse pool…",
    tokenChecksTitle: "Checagem do contrato do token",
    tokenChecksNote: "Lido direto da Solana (só leitura): alguém pode criar mais tokens, congelar contas, ou poucas contas detêm a maior parte da oferta? Esses avisos não mudam a nota.",
    tokenChecksLoading: "Conferindo o contrato do token na Solana…",
    errorPrefix: "Não foi possível carregar os pools",
    watchlist: "Vigiados · alertas de saída",
    watchTitle: "Vigiados — alertas de saída",
    watchIntro: "Pools que você escolheu vigiar, salvos só neste navegador. A cada atualização comparamos cada um com a foto de quando você adicionou e alertamos aqui se o dinheiro no pool cair 30%, o preço cair 25%, ou a nota de risco subir 15 pontos. Sem carteira, sem ordens — o alerta avisa, a decisão continua sua. Sem alerta não significa seguro.",
    watchEmpty: "Nada vigiado ainda. Abra o relatório de um pool e toque em “Vigiar este pool”.",
    watchAdd: "Vigiar este pool",
    watchRemove: "Parar de vigiar",
    watchSince: "vigiando desde",
    watchNoAlert: "Nenhum gatilho de saída disparou desde que você adicionou. Isso não é garantia de segurança.",
    watchNotify: "Ativar notificações do navegador",
    reasoningTitle: "Como o agente chegou a esta nota",
    winnerTitle: "Saída, sobrevivência e liquidez — checagens diretas",
    scoutTitle: "Scout de sinais",
    door1Step: "1 · Antes de comprar", door2Step: "2 · Enquanto você segura",
    door2Title: "Saiba quando sair",
    door2Text: "Vigie um pool e receba alerta de saída aqui se o dinheiro nele cair 30%, o preço cair 25% ou o risco subir 15 pontos.",
    door2Button: "Abrir alertas de saída",
    qFreeze: "Alguém pode congelar?", qSell: "Dá pra vender de verdade?",
    qSurvive: "Sobreviveu ao segundo dia?", qExit: "A saída está encolhendo?",
    scoutAvoid: "Evitar", scoutWatch: "Observar", scoutInteresting: "Vale olhar",
    scanNow: "A varredura, agora", lastCheck: "Última conferência",
    qCanSell: "Dá pra vender?", qSurvived: "Sobreviveu?", qLiquidity: "Se você fornecer liquidez", qExitPlan: "Seu plano de saída",
    paperTitle: "Bot papel — operação simulada, registro público",
    paperIntro: "Banca fictícia de US$ 1.000, posições simuladas de US$ 100, saídas automáticas (liquidez -30%, preço -25%, risco +15, stop móvel, máx. 24h), slippage e taxas cobrados. Duas regras testadas: pools mais saudáveis e recuperação após queda brutal só quando a saída ainda é real. Sem carteira, sem dinheiro real — se as regras perderem, esta página mostra.",
    paperOpen: "abertas", paperClosed: "fechadas", paperWins: "vitórias", paperPnl: "resultado no papel", paperExpectancy: "expectativa/operação",
    paperEmpty: "Nenhuma posição no papel ainda — o bot só abre quando um pool cumpre as regras. Ele roda de hora em hora.",
  },
};

const state = {
  lang: (() => {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl === "pt" || fromUrl === "en") return fromUrl;
    return localStorage.getItem("poolguard-lang") === "pt" ? "pt" : "en";
  })(),
  source: "trending",
  pools: [],
  selectedId: null,
  mode: null,
  fetchedAt: null,
  cached: false,
  view: "scanner",
  brief: null,
  briefMode: null,
  serverJournal: null,
  paperBot: null,
  scout: null,
  watchCurrent: {},
  sharedPoolAddress: new URLSearchParams(location.search).get("pool"),
  sharedPoolTried: false,
};

const $ = (id) => document.getElementById(id);
const t = () => I18N[state.lang];

function fmtUsd(value) {
  if (value === null || value === undefined || value === "") return "n/a";
  const n = Number(value);
  if (!Number.isFinite(n)) return "n/a";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toFixed(2)}`;
}

function fmtPrice(value) {
  if (value === null || value === undefined || value === "") return "n/a";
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
  if (value === null || value === undefined || value === "") return "n/a";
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
    <div class="summary-head"><strong>${t().scanNow}</strong>${state.fetchedAt ? `<span>${t().lastCheck}: ${new Date(state.fetchedAt).toLocaleTimeString(state.lang === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>` : ""}</div>
    ${state.scout ? `<div class="stat stat-scout"><div class="value">${state.scout.counts.interesting}</div><div class="label">${t().scoutTitle} · ${t().scoutInteresting}<br>${state.scout.counts.watch} ${t().scoutWatch.toLowerCase()} · ${state.scout.counts.avoid} ${t().scoutAvoid.toLowerCase()}</div></div>` : ""}
    <div class="stat"><div class="value">${pools.length}</div><div class="label">${t().poolsScanned}</div></div>
    <div class="stat"><div class="value danger">${counts.high}</div><div class="label">${t().highRisk}</div></div>
    <div class="stat"><div class="value warn">${counts.caution}</div><div class="label">${t().caution}</div></div>
    <div class="stat"><div class="value ok">${counts.healthier}</div><div class="label">${t().healthier}</div></div>
    <div class="stat"><div class="value">${median}</div><div class="label">${t().medianScore} (0–100)</div></div>
`;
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
    const change = pool.priceChange24hPct === null || pool.priceChange24hPct === undefined ? null : Number(pool.priceChange24hPct);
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
          <span class="${change === null || !Number.isFinite(change) ? "" : change >= 0 ? "up" : "down"}"><strong>${fmtChange(pool.priceChange24hPct)}</strong> 24h</span>
        </div>
      </div>
      <span class="card-chips"><span class="band-chip chip-${band}">${t().bands[band]}</span>${pool.analysis.signal ? `<span class="scout-chip scout-${pool.analysis.signal.signal}">${pool.analysis.signal.signal === "avoid" ? t().scoutAvoid : pool.analysis.signal.signal === "interesting" ? t().scoutInteresting : t().scoutWatch}</span>` : ""}</span>
    </button>`;
  }).join("");

  list.querySelectorAll(".pool-card").forEach((card) => {
    card.addEventListener("click", () => {
      selectPool(card.dataset.id);
      if (window.innerWidth <= 920) {
        $("detail").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function poolShareUrl(pool) {
  return `${location.origin}${location.pathname}?pool=${encodeURIComponent(pool.address)}`;
}

function selectPool(id, { updateUrl = true } = {}) {
  state.selectedId = id;
  const pool = state.pools.find((p) => p.id === id);
  if (pool && updateUrl && pool.address) {
    history.replaceState(null, "", `?pool=${encodeURIComponent(pool.address)}`);
  }
  renderList();
  renderDetail();
}

// Open a shared ?pool=<address> link: select it from the scan when
// present, otherwise fetch that single pool from the server.
async function openSharedPool() {
  const address = state.sharedPoolAddress;
  if (!address || state.sharedPoolTried) return;
  state.sharedPoolTried = true;
  const inScan = state.pools.find((p) => p.address === address);
  if (inScan) {
    selectPool(inScan.id, { updateUrl: false });
    return;
  }
  try {
    const response = await fetch(`/api/pool?address=${encodeURIComponent(address)}`);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || `HTTP ${response.status}`);
    state.pools = [body.pool, ...state.pools];
    selectPool(body.pool.id, { updateUrl: false });
    renderSummary();
  } catch (error) {
    const notice = $("notice");
    notice.hidden = false;
    notice.className = "notice error";
    notice.textContent = `${t().poolNotFound}: ${error.message}`;
  }
}

const tokenChecksRequested = new Set();
function ensureTokenChecks(pool) {
  if (!pool || pool.demo || pool.tokenChecks || tokenChecksRequested.has(pool.id)) return;
  tokenChecksRequested.add(pool.id);
  fetch(`/api/pool?address=${encodeURIComponent(pool.address)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((body) => {
      if (!body?.pool) return;
      const idx = state.pools.findIndex((p) => p.id === pool.id);
      if (idx >= 0) state.pools[idx] = { ...state.pools[idx], tokenChecks: body.pool.tokenChecks };
      if (state.selectedId === pool.id) renderDetail();
    })
    .catch(() => {});
}

function renderDetail() {
  const pool = state.pools.find((p) => p.id === state.selectedId) ?? visiblePools()[0];
  const detail = $("detail");
  if (!pool) {
    detail.innerHTML = `<p>${t().selectPool}</p>`;
    return;
  }
  state.selectedId = pool.id;
  ensureTokenChecks(pool);
  const { score, band, factors, verdict, ageHours, flags = [] } = pool.analysis;
  document.title = `${pool.name} — risk ${score}/100 · PoolGuard`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = `${pool.name} on ${pool.dex}: PoolGuard risk score ${score}/100 (${t().bands[band]}). ${verdict[state.lang]} Data by CoinGecko. Not investment advice.`;
  }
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
      <button id="watch-pool-top" class="btn btn-exit" type="button">${isWatched(pool.address) ? t().watchRemove : t().watchAdd}</button>
    </div>
    <div class="verdict"><strong>${t().agentReport}:</strong> ${escapeHtml(verdict[lang])}</div>
    ${pool.analysis.dataQuality ? `<div class="verdict">${escapeHtml(pool.analysis.dataQuality[lang])}</div>` : ""}
    ${pool.analysis.exitCheck ? `<div class="verdict">${escapeHtml(pool.analysis.exitCheck[lang])}</div>` : ""}
    ${pool.analysis.signal ? `<h3 class="brief-h3">${t().winnerTitle}</h3>
    <div class="verdict verdict-scout">${escapeHtml(pool.analysis.signal[lang])}</div>
    <div class="question-grid">
      <div class="question-card"><h4>${t().qCanSell}</h4><p>${escapeHtml(pool.analysis.sellability[lang])}</p></div>
      <div class="question-card"><h4>${t().qSurvived}</h4><p>${escapeHtml(pool.analysis.survival[lang])}</p></div>
      <div class="question-card"><h4>${t().qExitPlan}</h4><p>${escapeHtml(pool.analysis.exitPlan[lang])}</p></div>
      <div class="question-card"><h4>${t().qLiquidity}</h4><p>${escapeHtml(pool.analysis.liquidityGuide[lang])}</p></div>
    </div>` : ""}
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
    <h3 class="brief-h3">${t().tokenChecksTitle}</h3>
    <p class="brief-none">${t().tokenChecksNote}</p>
    ${pool.tokenChecks
      ? `<div class="verdict">${escapeHtml(pool.tokenChecks[lang])}</div>
         ${(pool.tokenChecks.checks ?? []).map((check) => `<div class="verdict flag-${check.severity}">${escapeHtml(check[lang])}</div>`).join("")}`
      : `<div class="verdict">${pool.demo ? escapeHtml(lang === "pt" ? "Dado de demonstração: sem contrato real pra conferir." : "Demo data: no real contract to check.") : t().tokenChecksLoading}</div>`}
    ${pool.analysis.reasoning ? `<h3 class="brief-h3">${t().reasoningTitle}</h3>
    <p class="brief-none">${escapeHtml(pool.analysis.reasoning[lang])}</p>
    ${pool.analysis.reasoning.steps.map((step) => `<div class="verdict flag-${step.severity}">${step.step}. ${escapeHtml(step[lang])}</div>`).join("")}
    <div class="verdict">${escapeHtml(pool.analysis.reasoning.counterfactual[lang])}</div>` : ""}
    ${flags.length ? `
    <h3 class="brief-h3">${t().flagsTitle}</h3>
    <p class="brief-none">${t().flagsNote}</p>
    ${flags.map((flag) => `<div class="verdict flag-${flag.severity}">${escapeHtml(flag[lang])}</div>`).join("")}` : ""}
    <p class="detail-actions">
      <button id="copy-pool-link" class="btn" type="button">${t().copyLink}</button>
      <button id="watch-pool" class="btn" type="button">${isWatched(pool.address) ? t().watchRemove : t().watchAdd}</button>
      ${geckoUrl ? `<a href="${geckoUrl}" target="_blank" rel="noreferrer">${t().viewOnGeckoTerminal}</a>` : ""}
    </p>
  `;
  $("watch-pool").addEventListener("click", () => { toggleWatch(pool); renderDetail(); });
  $("watch-pool-top")?.addEventListener("click", () => { toggleWatch(pool); renderDetail(); });
  $("copy-pool-link").addEventListener("click", async (event) => {
    const link = poolShareUrl(pool);
    try {
      await navigator.clipboard.writeText(link);
      event.target.textContent = t().linkCopied;
      setTimeout(() => { event.target.textContent = t().copyLink; }, 2000);
    } catch {
      window.prompt(t().copyLink, link);
    }
  });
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
    state.scout = body.scout ?? null;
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
    openSharedPool();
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
$("tab-watch").addEventListener("click", () => setView("watch"));
$("hero-watch")?.addEventListener("click", () => { setView("watch"); $("watch-view").scrollIntoView({ behavior: "smooth", block: "start" }); });
$("refresh").addEventListener("click", () => {
  if (state.view === "journal") { loadServerJournal(); loadBrief(true); }
  else if (state.view === "brief") loadBrief(true);
  else load(true);
});
$("lang-toggle").addEventListener("click", () => {
  state.lang = state.lang === "en" ? "pt" : "en";
  localStorage.setItem("poolguard-lang", state.lang);
  applyI18n();
  renderAll();
  if (state.view === "brief") renderBrief();
  if (state.view === "journal") renderJournal();
  if (state.view === "watch") renderWatch();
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
  <article class="brief-entry" ${entry.address ? `data-pool-address="${escapeHtml(entry.address)}" title="${t().copyLink}"` : ""}>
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
  view.querySelectorAll("[data-pool-address]").forEach((el) => {
    el.style.cursor = "pointer";
    el.addEventListener("click", () => {
      state.sharedPoolAddress = el.dataset.poolAddress;
      state.sharedPoolTried = false;
      setView("scanner");
      openSharedPool();
    });
  });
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

async function loadPaperBot() {
  try {
    const response = await fetch("/api/paper-bot");
    const body = await response.json();
    if (response.ok && body.summary) {
      state.paperBot = body;
      if (state.view === "journal") renderJournal();
    }
  } catch { /* older deployment: section simply stays absent */ }
}

function paperBotHtml() {
  const bot = state.paperBot;
  if (!bot) return "";
  const s = bot.summary;
  const money = (v) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`;
  const verdict = state.lang === "pt" ? s.verdict.pt : s.verdict.en;
  const positions = (bot.positions ?? []).slice(0, 10).map((p) => `
      <article class="brief-entry">
        <div class="score-ring band-${p.entryScore >= 65 ? "high" : p.entryScore >= 40 ? "caution" : "healthier"}"><div>${p.entryScore ?? "—"}<small>${t().riskScore}</small></div></div>
        <div class="brief-entry-main">
          <div class="pool-name">${p.address ? `<a href="?pool=${encodeURIComponent(p.address)}">${escapeHtml(p.name)}</a>` : escapeHtml(p.name)}</div>
          <div class="pool-meta">${escapeHtml(p.strategy)} · ${new Date(p.openedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")} · ${escapeHtml(p.status)}${p.exit ? ` · ${escapeHtml(p.exit.reason)}` : ""}</div>
          <div class="pool-numbers"><span>${t().journalEntry} <strong>${fmtPrice(p.entryPriceUsd)}</strong></span>${p.exit ? `<span class="${p.exit.netChangePct >= 0 ? "up" : "down"}"><strong>${fmtChange(p.exit.netChangePct)} (${money(p.exit.pnlUsd)})</strong></span>` : ""}</div>
        </div>
      </article>`).join("");
  return `<h3>${t().paperTitle}</h3><p class="brief-intro">${t().paperIntro}</p>
    <div class="summary brief-summary">
      <div class="stat"><div class="value">${s.open}</div><div class="label">${t().paperOpen}</div></div>
      <div class="stat"><div class="value">${s.closed}</div><div class="label">${t().paperClosed} · ${s.wins} ${t().paperWins}</div></div>
      <div class="stat"><div class="value">${money(s.totalPnlUsd)}</div><div class="label">${t().paperPnl}</div></div>
      <div class="stat"><div class="value">${s.expectancyUsdPerTrade === null ? "n/a" : money(s.expectancyUsdPerTrade)}</div><div class="label">${t().paperExpectancy}</div></div>
    </div>
    <p class="brief-none">${escapeHtml(verdict)}</p>
    ${positions || `<p class="brief-none">${t().paperEmpty}</p>`}`;
}

async function loadServerJournal() {
  try {
    const response = await fetch("/api/journal");
    const body = await response.json();
    if (response.ok && Array.isArray(body.signals) && body.signals.length) {
      state.serverJournal = body;
      if (state.view === "journal") renderJournal();
    }
  } catch {
    // Offline or older deployment: local journal remains the fallback.
  }
}

function checkpointHtml(signal) {
  const cell = (hours) => {
    const cp = signal.checkpoints?.[hours];
    if (!cp || cp.status === "pending") return `+${hours}h —`;
    const late = cp.late ? ` (${state.lang === "pt" ? "medido com atraso, em" : "measured late, at"} +${cp.measuredAgeHours}h)` : "";
    if (cp.status === "disappeared") return `+${hours}h ${state.lang === "pt" ? "sumiu" : "gone"}${late}`;
    if (cp.status === "not-in-scan") return `+${hours}h ${state.lang === "pt" ? "saiu do scan" : "left scan"}`;
    return `+${hours}h <strong class="${cp.changePct >= 0 ? "up" : "down"}">${fmtChange(cp.changePct)}</strong>${late}`;
  };
  return `<span>${t().journalCheckpoint}: ${cell(1)} · ${cell(6)} · ${cell(24)}</span>`;
}

function calibrationHtml(calibration) {
  if (!calibration) return "";
  const rows = ["healthier", "caution", "high"].map((band) => {
    const b = calibration.bands[band];
    if (!b || !b.recorded) return "";
    return `<div class="stat"><div class="value">${b.measured24h}</div><div class="label">${t().bands[band]} · ${t().calibrationMeasured}${b.medianChange24hPct !== null ? ` · ${t().journalMedianChange}: ${fmtChange(b.medianChange24hPct)}` : ""} · ${b.fellHalfOrMore} ${t().calibrationFellHalf} · ${b.disappeared} ${t().journalGone}</div></div>`;
  }).join("");
  if (!rows) return "";
  return `<h3>${t().calibrationTitle}</h3><p class="brief-intro">${t().calibrationIntro}</p><div class="summary brief-summary">${rows}</div>${calibration.smallSample ? `<p class="brief-none">${t().journalSmallSample} (${calibration.totalMeasured24h} +24h)</p>` : ""}`;
}

function renderServerJournal(view) {
  const { signals, summary, updatedAt, calibration } = state.serverJournal;
  const statLine = (label, g) =>
    `<div class="stat"><div class="value">${g.recorded}</div><div class="label">${label} · ${t().journalRecorded} · ${g.measured24h} +24h${g.medianChange24hPct !== null ? ` · ${t().journalMedianChange}: ${fmtChange(g.medianChange24hPct)}` : ""} · ${g.disappeared} ${t().journalGone}</div></div>`;
  view.innerHTML = `
    <div class="brief-head">
      <div>
        <h2>${t().journalTitle}</h2>
        <p class="brief-intro">${t().journalIntro}</p>
        <p class="brief-none">${t().journalPublic}${updatedAt ? ` ${t().updated}: ${new Date(updatedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")}.` : ""}</p>
      </div>
    </div>
    <div class="summary brief-summary">
      ${statLine(t().kindHealthier, summary.healthier)}
      ${statLine(t().kindRiskiest, summary.riskiest)}
    </div>
    ${paperBotHtml()}
    ${calibrationHtml(calibration)}
    ${signals.length < 12 ? `<p class="brief-none">${t().journalSmallSample}</p>` : ""}
    ${signals.map((signal) => `
      <article class="brief-entry">
        <div class="score-ring band-${signal.entryBand ?? "caution"}"><div>${signal.entryScore ?? "—"}<small>${t().riskScore}</small></div></div>
        <div class="brief-entry-main">
          <div class="pool-name">${signal.address ? `<a href="?pool=${encodeURIComponent(signal.address)}">${escapeHtml(signal.name)}</a>` : escapeHtml(signal.name)}${signal.demo ? " · DEMO" : ""}</div>
          <div class="pool-meta">${signal.kind === "healthier" ? t().kindHealthier : t().kindRiskiest} · ${new Date(signal.recordedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")}</div>
          <div class="pool-numbers">
            <span>${t().journalEntry} <strong>${fmtPrice(signal.entryPriceUsd)}</strong></span>
            <span>${t().liquidity} <strong>${fmtUsd(signal.entryLiquidityUsd)}</strong></span>
            ${checkpointHtml(signal)}
          </div>
        </div>
        <span class="band-chip chip-${signal.entryBand ?? "caution"}">${t().bands[signal.entryBand] ?? ""}</span>
      </article>`).join("")}
  `;
}


function renderJournal() {
  const view = $("journal-view");
  if (state.serverJournal) {
    renderServerJournal(view);
    return;
  }
  const signals = loadJournal();
  const current = currentPoolIndex();
  const now = Date.now();
  const enriched = signals.map((signal) => {
    const cur = signal.address ? current.get(signal.address) : null;
    const entry = signal.entryPriceUsd === null || signal.entryPriceUsd === undefined ? NaN : Number(signal.entryPriceUsd);
    const nowPrice = cur && cur.priceUsd !== null && cur.priceUsd !== undefined ? Number(cur.priceUsd) : null;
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
  $("tab-watch").classList.toggle("active", view === "watch");
  for (const id of ["tab-trending", "tab-new", "tab-brief", "tab-journal", "tab-watch"]) {
    $(id).setAttribute("aria-selected", $(id).classList.contains("active") ? "true" : "false");
  }
  $("scanner-layout").hidden = view !== "scanner";
  $("control-row").hidden = view !== "scanner";
  $("summary").hidden = view !== "scanner";
  $("brief-view").hidden = view !== "brief";
  $("journal-view").hidden = view !== "journal";
  $("watch-view").hidden = view !== "watch";
  if (view === "watch") renderWatch();
  if (view === "brief" && !state.brief) loadBrief();
  if (view === "brief") renderBrief();
  if (view === "journal") {
    renderJournal();
    loadServerJournal();
    loadPaperBot();
    if (!state.brief) loadBrief();
  }
}


$("pool-check").addEventListener("submit", async (event) => {
  event.preventDefault();
  const address = $("pool-check-input").value.trim();
  const notice = $("notice");
  // Solana addresses are base58, 32-44 chars. Reject names/URLs early
  // with a plain explanation instead of a confusing server error.
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
    notice.hidden = false;
    notice.className = "notice error";
    notice.textContent = t().checkInvalid;
    return;
  }
  notice.hidden = false;
  notice.className = "notice";
  notice.textContent = t().checkLoading;
  state.sharedPoolAddress = address;
  state.sharedPoolTried = false;
  setView("scanner");
  await openSharedPool();
  if (state.pools.some((pool) => pool.address === address)) {
    notice.hidden = true;
    history.replaceState(null, "", `?pool=${encodeURIComponent(address)}`);
    $("detail").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

// ---------------------------------------------------------------------------
// Watchlist + exit alerts (winner idea: act, don't just inform).
// Saved only in this browser (localStorage). Snapshot at add time;
// compared on every render/refresh with the same thresholds the
// server publishes in analysis.exitPlan.triggers. In-page alerts,
// optional browser Notification. No wallet, no orders.
// ---------------------------------------------------------------------------
const WATCH_KEY = "poolguard-watchlist-v1";
function loadWatch() {
  try { const v = JSON.parse(localStorage.getItem(WATCH_KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
function saveWatch(list) { localStorage.setItem(WATCH_KEY, JSON.stringify(list.slice(0, 50))); }
function isWatched(address) { return loadWatch().some((w) => w.address === address); }
function toggleWatch(pool) {
  const list = loadWatch();
  if (list.some((w) => w.address === pool.address)) {
    saveWatch(list.filter((w) => w.address !== pool.address));
  } else {
    list.unshift({
      address: pool.address, name: pool.name, demo: Boolean(pool.demo),
      addedAt: new Date().toISOString(),
      snapshot: pool.analysis.exitPlan?.snapshot ?? {
        priceUsd: Number(pool.priceUsd) || null,
        reserveInUsd: Number(pool.reserveInUsd) || null,
        score: pool.analysis.score, band: pool.analysis.band,
      },
      triggers: pool.analysis.exitPlan?.triggers ?? { liquidityDropPct: 30, priceDropPct: 25, scoreRisePoints: 15 },
    });
    saveWatch(list);
  }
}
function exitAlertsFor(watched, current) {
  // Same rules as lib/winner-ideas.js evaluateExitAlerts (tested there).
  const alerts = [];
  if (!current) return alerts;
  const lang = state.lang;
  const drop = (from, to) => (from > 0 && to !== null && to !== undefined ? ((from - to) / from) * 100 : null);
  const liq = drop(watched.snapshot.reserveInUsd, Number(current.reserveInUsd));
  if (liq !== null && liq >= watched.triggers.liquidityDropPct) {
    alerts.push(lang === "pt"
      ? `Alerta de saída: o dinheiro no pool caiu ${liq.toFixed(0)}% desde que você começou a vigiar. A saída está encolhendo — decida agora, não depois.`
      : `Exit alert: money in the pool fell ${liq.toFixed(0)}% since you started watching. The exit is getting smaller — decide now, not later.`);
  }
  const price = drop(watched.snapshot.priceUsd, Number(current.priceUsd));
  if (price !== null && price >= watched.triggers.priceDropPct) {
    alerts.push(lang === "pt"
      ? `Alerta de saída: o preço caiu ${price.toFixed(0)}% desde que você começou a vigiar.`
      : `Exit alert: price fell ${price.toFixed(0)}% since you started watching.`);
  }
  if (current.analysis.score - watched.snapshot.score >= watched.triggers.scoreRisePoints) {
    alerts.push(lang === "pt"
      ? `Alerta de saída: a nota de risco subiu de ${watched.snapshot.score} pra ${current.analysis.score}/100.`
      : `Exit alert: risk score rose from ${watched.snapshot.score} to ${current.analysis.score}/100.`);
  }
  return alerts;
}
async function refreshWatchCurrent(list) {
  for (const w of list) {
    if (state.pools.some((p) => p.address === w.address) || state.watchCurrent[w.address]) continue;
    try {
      const r = await fetch(`/api/pool?address=${encodeURIComponent(w.address)}`);
      if (r.ok) { const body = await r.json(); state.watchCurrent[w.address] = body.pool; }
    } catch { /* offline: show snapshot only, no invented current */ }
  }
  if (state.view === "watch") renderWatch(false);
}
function renderWatch(fetchMissing = true) {
  const view = $("watch-view");
  const list = loadWatch();
  if (fetchMissing && list.length) refreshWatchCurrent(list);
  view.innerHTML = `
    <div class="brief-head"><div>
      <h2>${t().watchTitle}</h2><p class="brief-intro">${t().watchIntro}</p>
    </div>
    ${"Notification" in window && Notification.permission === "default" ? `<button id="watch-notify" class="btn" type="button">${t().watchNotify}</button>` : ""}
    </div>
    ${list.length ? list.map((w) => {
      const current = state.pools.find((p) => p.address === w.address) ?? state.watchCurrent[w.address] ?? null;
      const alerts = exitAlertsFor(w, current);
      if (alerts.length && "Notification" in window && Notification.permission === "granted") {
        new Notification(`PoolGuard — ${w.name}`, { body: alerts[0] });
      }
      return `<article class="brief-entry">
        <div class="score-ring band-${current?.analysis.band ?? w.snapshot.band}"><div>${current?.analysis.score ?? w.snapshot.score}<small>${t().riskScore}</small></div></div>
        <div class="brief-entry-main">
          <div class="pool-name"><a href="?pool=${encodeURIComponent(w.address)}">${escapeHtml(w.name)}</a>${w.demo ? " · DEMO" : ""}</div>
          <div class="pool-meta">${t().watchSince} ${new Date(w.addedAt).toLocaleString(state.lang === "pt" ? "pt-BR" : "en-US")} · ${t().liquidity} ${fmtUsd(w.snapshot.reserveInUsd)} → ${current ? fmtUsd(current.reserveInUsd) : "n/a"} · ${t().price} ${fmtPrice(w.snapshot.priceUsd)} → ${current ? fmtPrice(current.priceUsd) : "n/a"}</div>
          ${alerts.length ? alerts.map((a) => `<div class="verdict flag-danger">${escapeHtml(a)}</div>`).join("") : `<p class="brief-none">${t().watchNoAlert}</p>`}
          <button class="btn btn-ghost" type="button" data-unwatch="${escapeHtml(w.address)}">${t().watchRemove}</button>
        </div>
      </article>`;
    }).join("") : `<div class="empty">${t().watchEmpty}</div>`}`;
  view.querySelectorAll("[data-unwatch]").forEach((btn) => btn.addEventListener("click", () => {
    saveWatch(loadWatch().filter((w) => w.address !== btn.dataset.unwatch));
    renderWatch(false);
  }));
  const notifyBtn = $("watch-notify");
  if (notifyBtn) notifyBtn.addEventListener("click", () => Notification.requestPermission().then(() => renderWatch(false)));
}


applyI18n();
load();
loadServerJournal();
