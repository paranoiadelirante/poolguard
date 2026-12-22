// Vercel serverless GET /api/paper-bot — public simulated-trading ledger.
// data/paper-bot.json lives in the GitHub repo and is updated hourly by
// GitHub Actions (scripts/update-paper-bot.mjs); each deploy ships the
// latest committed version. Fictional money only, not advice.
import ledger from "../data/paper-bot.json" with { type: "json" };
import journalData from "../data/journal.json" with { type: "json" };
import { summarizePaperBot, calibrationReport, PAPER_RULES } from "../lib/paper-bot.js";

export default function handler(req, res) {
  const positions = ledger.positions ?? [];
  res.status(200).json({
    mode: "paper-only",
    updatedAt: ledger.updatedAt ?? null,
    rules: PAPER_RULES,
    summary: summarizePaperBot(positions),
    calibration: calibrationReport(journalData.signals ?? []),
    positions,
  });
}
