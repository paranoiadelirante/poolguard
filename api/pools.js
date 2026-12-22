// Vercel serverless version of GET /api/pools (same logic as server.js).
import { fetchPools, demoPools, withAnalysis, scoutScan } from "../lib/pools.js";

const CACHE_MS = 60_000;
const cache = new Map();

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const source = url.searchParams.get("source") === "new" ? "new" : "trending";
  const force = url.searchParams.get("force") === "1";
  const apiKey = process.env.COINGECKO_API_KEY || "";

  if (!apiKey) {
    return res.status(200).json({
      mode: "demo",
      source,
      fetchedAt: new Date().toISOString(),
      notice:
        "DEMO MODE: sample data, not real pools. Add COINGECKO_API_KEY for live Solana data from CoinGecko.",
      pools: withAnalysis(demoPools(source)),
      scout: scoutScan(withAnalysis(demoPools(source))),
    });
  }

  const cached = cache.get(source);
  if (!force && cached && Date.now() - cached.at < CACHE_MS) {
    return res.status(200).json({ ...cached.body, cached: true });
  }

  try {
    const pools = withAnalysis(await fetchPools(source, apiKey));
    const body = { mode: "live", source, fetchedAt: new Date().toISOString(), pools, scout: scoutScan(pools) };
    cache.set(source, { at: Date.now(), body });
    return res.status(200).json(body);
  } catch (error) {
    if (cached) {
      return res.status(200).json({
        ...cached.body,
        cached: true,
        warning: `Live refresh failed (${error.message}). Showing last good snapshot.`,
      });
    }
    return res.status(502).json({ error: error.message });
  }
}
