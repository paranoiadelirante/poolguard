// Vercel serverless GET /api/brief — the agent's Daily Brief.
// Combines trending + new Solana pools from CoinGecko Onchain into one
// dated, plain-language report (see lib/brief.js). Same cache pattern
// and demo-mode behavior as /api/pools.
import { fetchPools, demoPools, withAnalysis } from "../lib/pools.js";
import { buildBrief } from "../lib/brief.js";

const CACHE_MS = 60_000;
let cache = null;

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const force = url.searchParams.get("force") === "1";
  const apiKey = process.env.COINGECKO_API_KEY || "";
  const siteUrl = `https://${req.headers.host}/`;

  if (!apiKey) {
    const brief = buildBrief({
      trending: withAnalysis(demoPools("trending")),
      newPools: withAnalysis(demoPools("new")),
      siteUrl,
    });
    return res.status(200).json({
      mode: "demo",
      fetchedAt: new Date().toISOString(),
      notice:
        "DEMO MODE: sample data, not real pools. Add COINGECKO_API_KEY for live Solana data from CoinGecko.",
      brief,
    });
  }

  if (!force && cache && Date.now() - cache.at < CACHE_MS) {
    return res.status(200).json({ ...cache.body, cached: true });
  }

  try {
    const [trendingRaw, newRaw] = await Promise.all([
      fetchPools("trending", apiKey),
      fetchPools("new", apiKey),
    ]);
    const brief = buildBrief({
      trending: withAnalysis(trendingRaw),
      newPools: withAnalysis(newRaw),
      siteUrl,
    });
    const body = { mode: "live", fetchedAt: new Date().toISOString(), brief };
    cache = { at: Date.now(), body };
    return res.status(200).json(body);
  } catch (error) {
    if (cache) {
      return res.status(200).json({
        ...cache.body,
        cached: true,
        warning: `Live refresh failed (${error.message}). Showing last good brief.`,
      });
    }
    return res.status(502).json({ error: error.message });
  }
}
