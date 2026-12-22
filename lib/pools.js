// Data layer: CoinGecko Onchain API (Solana) + clearly-labeled demo data.
//
// Endpoints used (base https://api.coingecko.com/api/v3):
//   GET /onchain/networks/solana/trending_pools?include=base_token,quote_token,dex
//   GET /onchain/networks/solana/new_pools?include=base_token,quote_token,dex
//   GET /onchain/networks/solana/pools/{address}?include=base_token,quote_token,dex
// Auth: header `x-cg-demo-api-key: <COINGECKO_API_KEY>` (free Demo plan).
//
// Response shape (JSON:API style):
//   { data: [ { id, type: "pool", attributes: { address, name,
//       pool_created_at, base_token_price_usd, fdv_usd, market_cap_usd,
//       price_change_percentage: { h24, ... }, volume_usd: { h24, ... },
//       reserve_in_usd, transactions: { h24: { buys, sells, ... } } },
//       relationships: { base_token, quote_token, dex } } ],
//     included: [ tokens and dexes ] }

import { analyzePool } from "./agent.js";
import { scoutScan } from "./winner-ideas.js";

export { scoutScan };

const API_BASE = "https://api.coingecko.com/api/v3";
const SOURCES = {
  trending: "/onchain/networks/solana/trending_pools",
  new: "/onchain/networks/solana/new_pools",
};

function stripNetworkPrefix(id) {
  return typeof id === "string" && id.startsWith("solana_") ? id.slice(7) : id;
}

export function normalizePool(item, includedById = new Map()) {
  const a = item.attributes ?? {};
  const rel = item.relationships ?? {};
  const baseToken = includedById.get(rel.base_token?.data?.id);
  const quoteToken = includedById.get(rel.quote_token?.data?.id);
  const dex = includedById.get(rel.dex?.data?.id);

  return {
    id: item.id,
    address: a.address ?? stripNetworkPrefix(item.id),
    name: a.name ?? "Unknown pool",
    dex: dex?.attributes?.name ?? rel.dex?.data?.id ?? "Unknown DEX",
    baseToken: {
      address: stripNetworkPrefix(rel.base_token?.data?.id),
      symbol: baseToken?.attributes?.symbol ?? null,
      name: baseToken?.attributes?.name ?? null,
      imageUrl: baseToken?.attributes?.image_url ?? null,
    },
    quoteToken: {
      address: stripNetworkPrefix(rel.quote_token?.data?.id),
      symbol: quoteToken?.attributes?.symbol ?? null,
    },
    priceUsd: a.base_token_price_usd ?? null,
    reserveInUsd: a.reserve_in_usd ?? null,
    volume24hUsd: a.volume_usd?.h24 ?? null,
    fdvUsd: a.fdv_usd ?? null,
    marketCapUsd: a.market_cap_usd ?? null,
    priceChange24hPct: a.price_change_percentage?.h24 ?? null,
    priceChange1hPct: a.price_change_percentage?.h1 ?? null,
    buys24h: a.transactions?.h24?.buys ?? null,
    sells24h: a.transactions?.h24?.sells ?? null,
    uniqueTraders24h: a.transactions?.h24?.unique_traders ?? null,
    poolCreatedAt: a.pool_created_at ?? null,
  };
}

export function normalizeResponse(payload) {
  const includedById = new Map(
    (payload.included ?? []).map((entry) => [entry.id, entry]),
  );
  return (payload.data ?? []).map((item) => normalizePool(item, includedById));
}

async function fetchOnchain(path, apiKey, fetchImpl, extraQuery = "") {
  const url = `${API_BASE}${path}?include=base_token,quote_token,dex${extraQuery}`;
  let response;
  try {
    response = await fetchImpl(url, {
      headers: {
        accept: "application/json",
        "x-cg-demo-api-key": apiKey,
      },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    throw new Error(
      `Could not reach the CoinGecko API (${error.name === "TimeoutError" ? "request timed out after 15s" : error.message}). Check your connection and refresh.`,
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error(
      "CoinGecko rejected the API key (401/403). Check COINGECKO_API_KEY in your .env — it must be a Demo plan key from coingecko.com/en/api.",
    );
  }
  if (response.status === 429) {
    throw new Error(
      "CoinGecko rate limit reached (429). The free Demo plan allows a limited number of calls per minute — wait a moment and refresh.",
    );
  }
  if (response.status === 404) {
    const error = new Error("Pool not found on CoinGecko for the Solana network.");
    error.status = 404;
    throw error;
  }
  if (!response.ok) {
    throw new Error(`CoinGecko API error: HTTP ${response.status}.`);
  }
  return response.json();
}

export async function fetchPools(source, apiKey, fetchImpl = fetch) {
  const path = SOURCES[source] ?? SOURCES.trending;
  const payload = await fetchOnchain(path, apiKey, fetchImpl, "&page=1");
  return normalizeResponse(payload);
}

/** One pool by its Solana address (shareable links, journal follow-up). */
export async function fetchPoolByAddress(address, apiKey, fetchImpl = fetch) {
  const payload = await fetchOnchain(
    `/onchain/networks/solana/pools/${encodeURIComponent(address)}`,
    apiKey,
    fetchImpl,
  );
  if (!payload.data) {
    const error = new Error("Pool not found on CoinGecko for the Solana network.");
    error.status = 404;
    throw error;
  }
  const includedById = new Map(
    (payload.included ?? []).map((entry) => [entry.id, entry]),
  );
  return normalizePool(payload.data, includedById);
}

// ---------------------------------------------------------------------------
// Demo data — used ONLY when no API key is configured, and always labeled
// as demo in the UI and API response. Values are illustrative, not real pools.
// ---------------------------------------------------------------------------
const HOUR = 3_600_000;
function demoPool(overrides) {
  return {
    id: `demo_${overrides.address}`,
    dex: "Raydium",
    quoteToken: { address: "So11111111111111111111111111111111111111112", symbol: "SOL" },
    marketCapUsd: null,
    priceChange1hPct: null,
    uniqueTraders24h: null,
    demo: true,
    ...overrides,
  };
}

export function demoPools(source, now = Date.now()) {
  const iso = (msAgo) => new Date(now - msAgo).toISOString();
  const pools = [
    demoPool({
      address: "DEMOpool1111111111111111111111111111111111",
      name: "MOONCAT / SOL",
      baseToken: { address: "DEMOtoken111111111111111111111111111111111", symbol: "MOONCAT", name: "Moon Cat (demo)", imageUrl: null },
      priceUsd: "0.00042", reserveInUsd: "820", volume24hUsd: "64000",
      fdvUsd: "210000", priceChange24hPct: "412.5",
      buys24h: 1820, sells24h: 640, poolCreatedAt: iso(0.6 * HOUR),
    }),
    demoPool({
      address: "DEMOpool2222222222222222222222222222222222",
      name: "TURBOFROG / SOL",
      baseToken: { address: "DEMOtoken222222222222222222222222222222222", symbol: "TURBOFROG", name: "Turbo Frog (demo)", imageUrl: null },
      priceUsd: "0.0031", reserveInUsd: "14500", volume24hUsd: "210000",
      fdvUsd: "890000", priceChange24hPct: "-68.2",
      buys24h: 940, sells24h: 2210, poolCreatedAt: iso(9 * HOUR),
    }),
    demoPool({
      address: "DEMOpool3333333333333333333333333333333333",
      name: "SAMBA / SOL",
      baseToken: { address: "DEMOtoken333333333333333333333333333333333", symbol: "SAMBA", name: "Samba Token (demo)", imageUrl: null },
      priceUsd: "0.018", reserveInUsd: "45000", volume24hUsd: "180000",
      fdvUsd: "900000", priceChange24hPct: "38.2",
      buys24h: 3120, sells24h: 2680, poolCreatedAt: iso(20 * HOUR),
    }),
    demoPool({
      address: "DEMOpool4444444444444444444444444444444444",
      name: "GUARD / SOL",
      baseToken: { address: "DEMOtoken444444444444444444444444444444444", symbol: "GUARD", name: "Guard (demo)", imageUrl: null },
      priceUsd: "0.27", reserveInUsd: "640000", volume24hUsd: "520000",
      fdvUsd: "3800000", priceChange24hPct: "6.4",
      buys24h: 5210, sells24h: 4890, poolCreatedAt: iso(46 * 24 * HOUR),
    }),
    demoPool({
      address: "DEMOpool5555555555555555555555555555555555",
      name: "SOLARIS / USDC",
      dex: "Orca",
      quoteToken: { address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC" },
      baseToken: { address: "DEMOtoken555555555555555555555555555555555", symbol: "SOLARIS", name: "Solaris (demo)", imageUrl: null },
      priceUsd: "1.84", reserveInUsd: "2400000", volume24hUsd: "1100000",
      fdvUsd: "9200000", priceChange24hPct: "-3.1",
      buys24h: 8420, sells24h: 8110, poolCreatedAt: iso(210 * 24 * HOUR),
    }),
    demoPool({
      address: "DEMOpool6666666666666666666666666666666666",
      name: "QUIET / SOL",
      baseToken: { address: "DEMOtoken666666666666666666666666666666666", symbol: "QUIET", name: "Quiet Pool (demo)", imageUrl: null },
      priceUsd: "0.0009", reserveInUsd: "38000", volume24hUsd: "240",
      fdvUsd: "120000", priceChange24hPct: "0.4",
      buys24h: 12, sells24h: 9, poolCreatedAt: iso(18 * 24 * HOUR),
    }),
    demoPool({
      address: "DEMOpool7777777777777777777777777777777777",
      name: "ROCKETDOG / SOL",
      baseToken: { address: "DEMOtoken777777777777777777777777777777777", symbol: "ROCKETDOG", name: "Rocket Dog (demo)", imageUrl: null },
      priceUsd: "0.00007", reserveInUsd: "5200", volume24hUsd: "98000",
      fdvUsd: "640000", priceChange24hPct: "188.9",
      buys24h: 4310, sells24h: 1980, poolCreatedAt: iso(2.5 * HOUR),
    }),
    demoPool({
      address: "DEMOpool8888888888888888888888888888888888",
      name: "CAIPIRA / SOL",
      dex: "Meteora",
      baseToken: { address: "DEMOtoken888888888888888888888888888888888", symbol: "CAIPIRA", name: "Caipira (demo)", imageUrl: null },
      priceUsd: "0.052", reserveInUsd: "60000", volume24hUsd: "420000",
      fdvUsd: "2100000", priceChange24hPct: "-44.6",
      buys24h: 1520, sells24h: 2480, poolCreatedAt: iso(30 * HOUR),
    }),
  ];
  if (source === "new") {
    return [...pools].sort(
      (a, b) => Date.parse(b.poolCreatedAt) - Date.parse(a.poolCreatedAt),
    );
  }
  return pools;
}

export function withAnalysis(pools, now = Date.now()) {
  return pools.map((pool) => ({ ...pool, analysis: analyzePool(pool, now) }));
}
