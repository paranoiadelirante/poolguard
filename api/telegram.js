// Vercel serverless POST /api/telegram — Telegram webhook.
//
// Dormant until Jessey creates the bot himself with @BotFather and
// sets TELEGRAM_BOT_TOKEN + TELEGRAM_WEBHOOK_SECRET in Vercel env.
// No token in code, no account creation here, read-only commands.
import { fetchPools, fetchPoolByAddress, withAnalysis } from "../lib/pools.js";
import { buildBrief } from "../lib/brief.js";
import { summarizePaperBot } from "../lib/paper-bot.js";
import {
  parseTelegramUpdate, routeTelegramCommand, sendTelegramMessage,
} from "../lib/telegram.js";
import ledger from "../data/paper-bot.json" with { type: "json" };

const BASE = "https://poolguard-theta.vercel.app";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  if (!token || !secret) {
    return res.status(503).json({ error: "Telegram bot not configured yet (owner setup pending)." });
  }
  if (req.headers["x-telegram-bot-api-secret-token"] !== secret) {
    return res.status(401).json({ error: "Bad webhook secret." });
  }
  const parsed = parseTelegramUpdate(req.body);
  if (!parsed) return res.status(200).json({ ok: true, ignored: true });
  const apiKey = process.env.COINGECKO_API_KEY || "";
  const loaders = {
    poolByAddress: async (address) => {
      if (!apiKey) return null;
      try {
        return withAnalysis([await fetchPoolByAddress(address, apiKey)])[0];
      } catch {
        return null;
      }
    },
    brief: async () => buildBrief({
      trending: apiKey ? withAnalysis(await fetchPools("trending", apiKey)) : [],
      newPools: apiKey ? withAnalysis(await fetchPools("new", apiKey)) : [],
      siteUrl: BASE,
    }),
    paperSummary: async () => summarizePaperBot(ledger.positions ?? []),
  };
  try {
    const text = await routeTelegramCommand(parsed, loaders, BASE);
    if (text) await sendTelegramMessage(token, parsed.chatId, text);
    return res.status(200).json({ ok: true });
  } catch (error) {
    // Telegram retries non-200 webhooks; answer 200 and log instead.
    console.error(`telegram webhook failed: ${error.message}`);
    return res.status(200).json({ ok: false });
  }
}
