# Signal journal automation

The public paper-signal journal (`data/journal.json` +
`docs/signal-journal.md`) is maintained by `scripts/update-journal.mjs`.
It needs no secrets and no paid services: it reads the live PoolGuard
deployment (which holds the CoinGecko key server-side), records the
day's Daily Brief highlights once, fills due +1h/+6h/+24h checkpoints
(looking pools up by address, so disappeared pools are recorded as
gone), and rewrites the journal files.

Run it by hand any time:

```bash
node scripts/update-journal.mjs            # update the journal files
node scripts/update-journal.mjs --dry-run  # preview, write nothing
```

## Hourly schedule (GitHub Actions, free)

To run it hourly, add this file as `.github/workflows/journal.yml` in
the repository (GitHub web UI: **Add file → Create new file**, paste,
commit). It is kept here as documentation because the automation that
maintains this repo does not hold the `workflows` permission needed to
create workflow files — a human with repo access adds it once, and from
then on the journal records and commits itself every hour.

```yaml
name: Signal journal

# Hourly paper-signal journal: records the Daily Brief highlights and
# fills +1h/+6h/+24h checkpoints into data/journal.json +
# docs/signal-journal.md, committing the result so the history is
# public and auditable. Free on public repositories. No secrets: the
# job reads the live PoolGuard deployment, which holds the CoinGecko
# key server-side.

on:
  schedule:
    - cron: "17 * * * *"
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: signal-journal
  cancel-in-progress: false

jobs:
  update-journal:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - name: Record signals and fill checkpoints
        run: node scripts/update-journal.mjs
      - name: Commit journal update
        run: |
          if git diff --quiet -- data/journal.json docs/signal-journal.md; then
            echo "No journal changes."
            exit 0
          fi
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add data/journal.json docs/signal-journal.md
          git commit -m "journal: record signals and fill checkpoints"
          git push
```

Notes:

- Public repositories get free Actions minutes; this job runs for
  seconds per hour.
- The job only commits when the journal actually changed.
- Each journal commit triggers a fresh Vercel deploy, so
  `/api/journal` and the Track record tab always serve the latest
  committed record.
