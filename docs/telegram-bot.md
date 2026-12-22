# PoolGuard Telegram bot — ready to switch on (owner steps only)

The code is done and tested (`lib/telegram.js`, `api/telegram.js`).
Nothing is live until Jessey creates the bot himself — account
creation and tokens are never done by the agent, and the token never
goes through chat.

## What it does

- `/check <pool address>` — plain-language risk report + exit plan
- `/brief` — today's daily brief summary
- `/paper` — public paper-bot scoreboard
- `/help` — what it does, read-only limits stated

Read-only like the site: no wallet, no orders, no custody, not
financial advice. Unknown data is never shown as safe.

## Switch-on checklist (Jessey, ~5 minutes)

1. In Telegram, talk to **@BotFather** → `/newbot` → pick a name and
   username (suggestion: `PoolGuard` / `poolguard_risk_bot`).
2. BotFather gives a token. **Do not paste it in chat.** Put it
   straight into Vercel → poolguard project → Settings →
   Environment Variables:
   - `TELEGRAM_BOT_TOKEN` = the token from BotFather
   - `TELEGRAM_WEBHOOK_SECRET` = any long random string you invent
3. Redeploy (Vercel does it automatically on env change if you ask,
   or push any commit).
4. Register the webhook once, from your own terminal/browser tool,
   replacing the placeholders with the same values:
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://poolguard-theta.vercel.app/api/telegram&secret_token=<SECRET>`
5. Message the bot `/help`, then `/check` with a real pool address.

## Deliberately not built yet (needs Jessey's decision)

**Push exit alerts in Telegram.** That requires storing each user's
chat id + watched pools server-side (a small database and a privacy
note: what is stored, for how long, how to delete). That is a
product/privacy decision, so `/watch` currently answers with the
exit plan and points to the web watchlist instead of silently
tracking people. Approve the store design and it can be built on
top of the hourly job that already runs the paper bot.
