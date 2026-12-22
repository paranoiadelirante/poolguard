// Vercel serverless GET /api/journal — the public paper-signal record.
// data/journal.json lives in the GitHub repo and is updated hourly by
// GitHub Actions (scripts/update-journal.mjs); each deploy ships the
// latest committed version. Read-only, paper tracking, not advice.
import journalData from "../data/journal.json" with { type: "json" };
import { summarizeJournal, calibrationByBand } from "../lib/journal-server.js";
import { calibrationReport } from "../lib/paper-bot.js";

export default function handler(req, res) {
  res.status(200).json({
    mode: "public-record",
    updatedAt: journalData.updatedAt ?? null,
    signals: journalData.signals ?? [],
    summary: summarizeJournal(journalData.signals ?? []),
    calibration: calibrationByBand(journalData.signals ?? []),
    calibrationReport: calibrationReport(journalData.signals ?? []),
  });
}
