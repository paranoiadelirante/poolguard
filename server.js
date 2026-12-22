// PoolGuard server — zero dependencies, Node >= 18 (built-in fetch).
//
//   npm start            -> http://localhost:3000
//
// Configuration via environment (or a local .env file):
//   COINGECKO_API_KEY    free Demo key from https://www.coingecko.com/en/api
//   PORT                 default 3000
//
// Without a key the app runs in clearly-labeled DEMO mode with sample data,
// so the UI and the agent report can be explored immediately.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchPools, fetchPoolByAddress, demoPools, withAnalysis, scoutScan } from "./lib/pools.js";
import { sellabilityCheck } from "./lib/winner-ideas.js";
import { summarizeJournal, calibrationByBand } from "./lib/journal-server.js";
import { summarizePaperBot, calibrationReport, PAPER_RULES } from "./lib/paper-bot.js";
import { buildBrief } from "./lib/brief.js";
import { fetchTokenChecks } from "./lib/token-checks.js";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PUBLIC_DIR = join(ROOT, "public");

// Minimal .env loader (KEY=value lines), real environment wins.
function loadDotEnv() {
  const path = join(ROOT, ".env");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}
loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.COINGECKO_API_KEY || "";
const CACHE_MS = 60_000; // respect Demo plan rate limits
const cache = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function handlePools(url, res) {
  const source = url.searchParams.get("source") === "new" ? "new" : "trending";
  const force = url.searchParams.get("force") === "1";

  if (!API_KEY) {
    return sendJson(res, 200, {
      mode: "demo",
      source,
      fetchedAt: new Date().toISOString(),
      notice:
        "DEMO MODE: sample data, not real pools. Add COINGECKO_API_KEY to .env for live Solana data from CoinGecko.",
      pools: withAnalysis(demoPools(source)),
      scout: scoutScan(withAnalysis(demoPools(source))),
    });
  }

  const cached = cache.get(source);
  if (!force && cached && Date.now() - cached.at < CACHE_MS) {
    return sendJson(res, 200, { ...cached.body, cached: true });
  }

  try {
    const pools = withAnalysis(await fetchPools(source, API_KEY));
    const body = {
      mode: "live",
      source,
      fetchedAt: new Date().toISOString(),
      pools,
      scout: scoutScan(pools),
    };
    cache.set(source, { at: Date.now(), body });
    return sendJson(res, 200, body);
  } catch (error) {
    // Serve stale cache rather than an empty screen when possible.
    if (cached) {
      return sendJson(res, 200, {
        ...cached.body,
        cached: true,
        warning: `Live refresh failed (${error.message}). Showing last good snapshot.`,
      });
    }
    return sendJson(res, 502, { error: error.message });
  }
}

let briefCache = null;
async function handleBrief(url, req, res) {
  const force = url.searchParams.get("force") === "1";
  const siteUrl = `http://${req.headers.host}/`;
  if (!API_KEY) {
    return sendJson(res, 200, {
      mode: "demo",
      fetchedAt: new Date().toISOString(),
      notice:
        "DEMO MODE: sample data, not real pools. Add COINGECKO_API_KEY to .env for live Solana data from CoinGecko.",
      brief: buildBrief({
        trending: withAnalysis(demoPools("trending")),
        newPools: withAnalysis(demoPools("new")),
        siteUrl,
      }),
    });
  }
  if (!force && briefCache && Date.now() - briefCache.at < CACHE_MS) {
    return sendJson(res, 200, { ...briefCache.body, cached: true });
  }
  try {
    const [trendingRaw, newRaw] = await Promise.all([
      fetchPools("trending", API_KEY),
      fetchPools("new", API_KEY),
    ]);
    const body = {
      mode: "live",
      fetchedAt: new Date().toISOString(),
      brief: buildBrief({
        trending: withAnalysis(trendingRaw),
        newPools: withAnalysis(newRaw),
        siteUrl,
      }),
    };
    briefCache = { at: Date.now(), body };
    return sendJson(res, 200, body);
  } catch (error) {
    if (briefCache) {
      return sendJson(res, 200, {
        ...briefCache.body,
        cached: true,
        warning: `Live refresh failed (${error.message}). Showing last good brief.`,
      });
    }
    return sendJson(res, 502, { error: error.message });
  }
}


const poolCache = new Map();
async function handlePool(url, res) {
  const address = url.searchParams.get("address") || "";
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address) && !address.startsWith("DEMO")) {
    return sendJson(res, 400, { error: "Invalid Solana pool address." });
  }
  if (!API_KEY) {
    const demo = [...demoPools("trending"), ...demoPools("new")].find(
      (pool) => pool.address === address,
    );
    if (!demo) {
      return sendJson(res, 404, {
        error: "Pool not found in demo data. Add COINGECKO_API_KEY for live lookups.",
      });
    }
    return sendJson(res, 200, {
      mode: "demo",
      fetchedAt: new Date().toISOString(),
      pool: withAnalysis([demo])[0],
    });
  }
  const cached = poolCache.get(address);
  if (cached && Date.now() - cached.at < CACHE_MS) {
    return sendJson(res, 200, { ...cached.body, cached: true });
  }
  try {
    const pool = withAnalysis([await fetchPoolByAddress(address, API_KEY)])[0];
    pool.tokenChecks = await fetchTokenChecks(pool.baseToken?.address, fetch, undefined, pool);
    // Freeze authority can switch the exit off — sellability must say so.
    pool.analysis.sellability = sellabilityCheck(pool, pool.tokenChecks);
    const body = { mode: "live", fetchedAt: new Date().toISOString(), pool };
    poolCache.set(address, { at: Date.now(), body });
    return sendJson(res, 200, body);
  } catch (error) {
    if (error.status === 404) return sendJson(res, 404, { error: error.message });
    if (cached) {
      return sendJson(res, 200, {
        ...cached.body,
        cached: true,
        warning: `Live refresh failed (${error.message}). Showing last good snapshot.`,
      });
    }
    return sendJson(res, 502, { error: error.message });
  }
}

async function handleJournal(res) {
  try {
    const raw = await readFile(join(ROOT, "data", "journal.json"), "utf8");
    const journal = JSON.parse(raw);
    return sendJson(res, 200, {
      mode: "public-record",
      updatedAt: journal.updatedAt ?? null,
      signals: journal.signals ?? [],
      summary: summarizeJournal(journal.signals ?? []),
      calibration: calibrationByBand(journal.signals ?? []),
      calibrationReport: calibrationReport(journal.signals ?? []),
    });
  } catch {
    return sendJson(res, 200, {
      mode: "public-record",
      updatedAt: null,
      signals: [],
      summary: summarizeJournal([]),
    });
  }
}

async function handlePaperBot(res) {
  let ledger = { updatedAt: null, positions: [] };
  let signals = [];
  try { ledger = JSON.parse(await readFile(join(ROOT, "data", "paper-bot.json"), "utf8")); } catch {}
  try { signals = JSON.parse(await readFile(join(ROOT, "data", "journal.json"), "utf8")).signals ?? []; } catch {}
  const positions = ledger.positions ?? [];
  return sendJson(res, 200, {
    mode: "paper-only",
    updatedAt: ledger.updatedAt ?? null,
    rules: PAPER_RULES,
    summary: summarizePaperBot(positions),
    calibration: calibrationReport(signals),
    positions,
  });
}

async function serveStatic(pathname, res) {
  const relative = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = normalize(join(PUBLIC_DIR, relative));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const content = await readFile(filePath);
    res.writeHead(200, {
      "content-type": MIME[extname(filePath)] || "application/octet-stream",
    });
    res.end(content);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/api/health") {
    return sendJson(res, 200, {
      ok: true,
      mode: API_KEY ? "live" : "demo",
      service: "poolguard",
    });
  }
  if (url.pathname === "/api/pools") return handlePools(url, res);
  if (url.pathname === "/api/brief") return handleBrief(url, req, res);
  if (url.pathname === "/api/pool") return handlePool(url, res);
  if (url.pathname === "/api/journal") return handleJournal(res);
  if (url.pathname === "/api/paper-bot") return handlePaperBot(res);
  if (url.pathname === "/api/agent") {
    const { agentCard } = await import("./lib/agent-card.js");
    return sendJson(res, 200, agentCard(`http://${req.headers.host}`));
  }
  return serveStatic(url.pathname, res);
});

server.listen(PORT, () => {
  console.log(`PoolGuard running at http://localhost:${PORT}`);
  console.log(
    API_KEY
      ? "Mode: LIVE (CoinGecko Onchain API, Solana)"
      : "Mode: DEMO (no COINGECKO_API_KEY set — sample data, clearly labeled)",
  );
});
