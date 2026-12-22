// PoolGuard Telegram bot — code ready, account creation is Jessey's.
//
// Nothing here creates a bot, asks for a token in chat, or sends
// anything until Jessey creates the bot with @BotFather himself and
// puts TELEGRAM_BOT_TOKEN in the server environment (Vercel env /
// local .env), plus the webhook secret. Then:
//   POST /api/telegram  (webhook, secret header checked)
// Commands: /start /help /check <pool address> /brief /paper /watch
// Read-only like everything else: no wallet, no orders, no custody.
// Exit alerts are delivered when the hourly job detects a trigger on
// a pool the user watched via /watch <address> — that needs a chat-id
// store, which is deliberately NOT built here: storing user chat ids
// is a product/privacy decision for Jessey, documented in
// docs/telegram-bot.md. Until then /watch answers with the exit plan
// and the web watchlist link.

export const TELEGRAM_COMMANDS = [
  { command: "check", description: "Risk report for a Solana pool address" },
  { command: "brief", description: "Today's daily brief" },
  { command: "paper", description: "Paper bot public scoreboard" },
  { command: "help", description: "What this bot does" },
];

const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function parseTelegramUpdate(update) {
  const message = update?.message ?? update?.edited_message ?? null;
  if (!message?.chat?.id || typeof message.text !== "string") return null;
  const text = message.text.trim();
  const match = text.match(/^\/(\w+)(?:@\w+)?\s*(.*)$/s);
  if (!match) return { chatId: message.chat.id, command: null, arg: text };
  return { chatId: message.chat.id, command: match[1].toLowerCase(), arg: match[2].trim() };
}

export function helpText(baseUrl = "https://poolguard-theta.vercel.app") {
  return [
    "PoolGuard — check before you step in. Know when to leave.",
    "",
    "/check <pool address> — plain-language risk report (EN/PT on the site)",
    "/brief — today's scan summary",
    "/paper — the public paper bot scoreboard (fictional money, real rules)",
    "",
    `Full reports: ${baseUrl}`,
    "Read-only: no wallet, no orders, not financial advice. Unknown is never shown as safe.",
  ].join("\n");
}

export function formatPoolReport(pool, baseUrl = "https://poolguard-theta.vercel.app") {
  const a = pool.analysis;
  const lines = [
    `${pool.name} — risk ${a.score}/100 (${a.band})`,
    a.verdict?.en ?? "",
    "",
    a.sellability?.en ?? "",
    a.survival?.en ?? "",
    "",
    a.exitPlan?.en ?? "",
    "",
    `Full report: ${baseUrl}/?pool=${encodeURIComponent(pool.address)}`,
    "Paper/read-only. Not financial advice.",
  ];
  return lines.filter((l) => l !== "").join("\n").slice(0, 4000);
}

export function formatBrief(brief, baseUrl = "https://poolguard-theta.vercel.app") {
  return [
    `PoolGuard daily brief — ${brief.date}`,
    brief.takeaway?.en ?? "",
    "",
    `Scanned ${brief.summary?.scanned ?? "?"} pools · ${brief.summary?.highRisk ?? "?"} high risk · median risk ${brief.summary?.medianScore ?? "?"}/100`,
    `Full brief: ${baseUrl}`,
  ].join("\n").slice(0, 4000);
}

export function formatPaperSummary(summary, baseUrl = "https://poolguard-theta.vercel.app") {
  return [
    "PoolGuard paper bot — fictional money, automatic exits, costs charged.",
    `Open ${summary.open} · closed ${summary.closed} · wins ${summary.wins}`,
    `Paper PnL $${summary.totalPnlUsd.toFixed(2)} · expectancy ${summary.expectancyUsdPerTrade === null ? "n/a yet" : `$${summary.expectancyUsdPerTrade.toFixed(2)}/trade`}`,
    summary.verdict.en,
    `Ledger: ${baseUrl} (Track record tab)`,
  ].join("\n").slice(0, 4000);
}

/**
 * Pure command router: given a parsed update and data loaders,
 * returns the reply text (or null to stay silent). Loaders are
 * injected so this is unit-testable without network or a token.
 */
export async function routeTelegramCommand(parsed, loaders, baseUrl) {
  if (!parsed) return null;
  const { command, arg } = parsed;
  if (command === "start" || command === "help" || command === null) return helpText(baseUrl);
  if (command === "check" || command === "watch") {
    if (!ADDRESS_RE.test(arg)) {
      return "Send the full Solana pool address, like:\n/check <pool address>\nNot the token name — the pool address from GeckoTerminal/Raydium.";
    }
    const pool = await loaders.poolByAddress(arg);
    if (!pool) return "That pool could not be loaded from CoinGecko. It may have disappeared — treat that as a warning, not a yes.";
    const report = formatPoolReport(pool, baseUrl);
    return command === "watch"
      ? `${report}\n\nTo get exit alerts today, add it to the web watchlist (Watchlist tab). Telegram push alerts need the chat store Jessey still has to approve — no silent tracking.`
      : report;
  }
  if (command === "brief") return formatBrief(await loaders.brief(), baseUrl);
  if (command === "paper") return formatPaperSummary(await loaders.paperSummary(), baseUrl);
  return helpText(baseUrl);
}

/** Send one message via Bot API. Token comes from env only. */
export async function sendTelegramMessage(token, chatId, text, fetchImpl = fetch) {
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  const response = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Telegram sendMessage HTTP ${response.status}`);
  return response.json();
}
