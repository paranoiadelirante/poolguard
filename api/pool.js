// Vercel serverless GET /api/pool?address=<solana pool address>
// One pool's full risk report by address — powers shareable links
// (?pool=<address>) and the journal job's checkpoint follow-up.
import { fetchPoolByAddress, demoPools, withAnalysis } from "../lib/pools.js";
import { fetchTokenChecks } from "../lib/token-checks.js";
import { sellabilityCheck } from "../lib/winner-ideas.js";

const CACHE_MS = 60_000;
const cache = new Map();
const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export default async function handler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const address = url.searchParams.get("address") || "";
  const apiKey = process.env.COINGECKO_API_KEY || "";

  if (!ADDRESS_RE.test(address) && !address.startsWith("DEMO")) {
    return res.status(400).json({ error: "Invalid Solana pool address." });
  }

  if (!apiKey) {
    const demo = [...demoPools("trending"), ...demoPools("new")].find(
      (pool) => pool.address === address,
    );
    if (!demo) {
      return res.status(404).json({
        error: "Pool not found in demo data. Add COINGECKO_API_KEY for live lookups.",
      });
    }
    return res.status(200).json({
      mode: "demo",
      fetchedAt: new Date().toISOString(),
      pool: withAnalysis([demo])[0],
    });
  }

  const cached = cache.get(address);
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return res.status(200).json({ ...cached.body, cached: true });
  }

  try {
    const pool = withAnalysis([await fetchPoolByAddress(address, apiKey)])[0];
    pool.tokenChecks = await fetchTokenChecks(pool.baseToken?.address, fetch, undefined, pool);
    pool.analysis.sellability = sellabilityCheck(pool, pool.tokenChecks);
    const body = { mode: "live", fetchedAt: new Date().toISOString(), pool };
    cache.set(address, { at: Date.now(), body });
    return res.status(200).json(body);
  } catch (error) {
    if (error.status === 404) {
      return res.status(404).json({ error: error.message });
    }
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
