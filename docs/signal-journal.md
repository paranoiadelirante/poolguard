# PoolGuard signal journal — paper tracking

Dogfooding, on the record. Every day the agent's Daily Brief highlights the
healthier and riskiest Solana long-tail pools it scanned. Those highlights
are recorded here with the price, liquidity and risk score at that moment,
then followed up at **1h / 6h / 24h**.

This file is generated from [`data/journal.json`](../data/journal.json) by
`scripts/update-journal.mjs`, which runs hourly on GitHub Actions (free)
and commits every recording and checkpoint fill. The git history is the
audit trail: entries are never edited after the fact, and a pool that
disappears is recorded as gone, not quietly dropped.

Rules we hold ourselves to:

- **Paper only.** No real trades, no wallet, no custody. This journal exists
  to measure whether the risk filter has any value before anyone risks money.
- **First record stands.** One signal per pool/kind/day; re-running the job
  never duplicates or overwrites an entry.
- **Disappearing counts.** If a pool leaves CoinGecko's index, that is the
  outcome recorded in its checkpoint columns.
- **Corrections stay visible.** On 2026-12-14 we found and fixed a job bug
  that could mark other pools as disappeared while filling one pool, and
  checkpoint fills now record the real measurement age when they are late.
  Rows written before the fix keep their original values; read early
  "gone" cells with that caveat.
- **Not financial advice.** A "healthier" flag means "not obviously a trap",
  never "this will go up". Most long-tail tokens go to zero.

## How to read it

The question this journal answers over time: do the pools the agent flags as
*healthier* actually hold up better than the ones it flags as *riskiest*?
Until there are dozens of measured signals, treat every row as anecdote.

- Healthier picks recorded: 37 (26 measured at +24h, median +2.7%, 2 disappeared)
- Riskiest flags recorded: 66 (45 measured at +24h, median -33.4%, 4 disappeared)

## Entries

| Recorded (UTC) | Kind | Pool | Risk at entry | Price at entry | Liquidity at entry | +1h | +6h | +24h |
|---|---|---|---|---|---|---|---|---|
| 2026-12-19T18:33:12.614Z | healthier | [jellyjelly / SOL](https://poolguard-theta.vercel.app/?pool=3bC2e2RxcfvF9oP22LvbaNsVwoS2T98q6ErCRoayQYdq) | 10/100 (healthier) | $0.06423 | $4.16M | — | — | — |
| 2026-12-19T18:33:12.614Z | riskiest | [beer / SOL](https://poolguard-theta.vercel.app/?pool=gjW5FzyCpAoS1EJhi4mWTqSWknJK3tmB1G2Exytasrk) | 83/100 (high) | $6.09e-7 | $774.38 | — | — | — |
| 2026-12-19T18:33:12.614Z | riskiest | [STARS / SOL](https://poolguard-theta.vercel.app/?pool=GKe9TJ1ko6maqAjVoP9sU8XGhLAmr1NiwXZbdUy6rebf) | 81/100 (high) | $0.00000451 | $1.7k | — | — | — |
| 2026-12-19T18:33:12.614Z | riskiest | [CHIPS / SOL](https://poolguard-theta.vercel.app/?pool=3n3WU6gAodHxtrrLco4hDTDnSxDc6jwhgj7SrpPYkzrM) | 78/100 (high) | $1.77e-7 | $744.21 | — | — | — |
| 2026-12-19T14:14:42.795Z | healthier | [ANSEM / SOL](https://poolguard-theta.vercel.app/?pool=FnzKY6x7entQ1eR3D225dQyT7ybfka4PskBMQhb8L3CC) | 17/100 (healthier) | $0.01897 | $722.5k | -2.7% ($0.01845, measured late at +4.3h) | — | — |
| 2026-12-19T14:14:42.795Z | riskiest | [CONCRETE / SOL](https://poolguard-theta.vercel.app/?pool=4iaHkYa4DQoS3yf3Z8MsyA7mgDu3EyC5RXbfEP46haC7) | 92/100 (high) | $0.0000333 | $0.09 | -78.8% ($0.00000708, measured late at +4.3h) | — | — |
| 2026-12-19T14:14:42.795Z | riskiest | [PQAI / SOL](https://poolguard-theta.vercel.app/?pool=9gQ5stkAPMFwQ2m2UZALcNTMXRMQDuLTfGjKXVN9AWbG) | 78/100 (high) | $0.0000672 | $1.96 | -99.7% ($2.05e-7, measured late at +4.3h) | — | — |
| 2026-12-19T14:14:42.795Z | riskiest | [PAIN / SOL](https://poolguard-theta.vercel.app/?pool=3S5kVKcxGdEXb8Yy9u2Gi1zHv3x9rywmgXnGRc22KXuy) | 73/100 (high) | $0.00000414 | $3.3k | +0.0% ($0.00000414, measured late at +4.3h) | — | — |
| 2026-12-19T08:05:10.671Z | healthier | [CATE / SOL](https://poolguard-theta.vercel.app/?pool=HMzvsEEmtzHhvZNw9uwbaG85HCTmFnkbhzUx16cy7ca3) | 12/100 (healthier) | $0.01949 | $1.28M | -0.7% ($0.01936, measured late at +6.2h) | -0.7% ($0.01936) | — |
| 2026-12-19T08:05:10.671Z | healthier | [Punch / SOL](https://poolguard-theta.vercel.app/?pool=A6KHMiFzn9AM7VKBtVP4fZNY9bCo2jP63R9dphaW1vrq) | 16/100 (healthier) | $0.00119 | $253.9k | -11.5% ($0.00105, measured late at +6.2h) | -11.5% ($0.00105) | — |
| 2026-12-19T08:05:10.671Z | riskiest | [DOGE PAID / SOL](https://poolguard-theta.vercel.app/?pool=GZxWmKBT2kJzUGmruMfy5ZYXRd6tM4i1X8G42nn2ikF9) | 78/100 (high) | $2.58e-7 | $179.42 | +40.6% ($3.63e-7, measured late at +6.2h) | +40.6% ($3.63e-7) | — |
| 2026-12-19T08:05:10.671Z | riskiest | [Fenaridle / SOL](https://poolguard-theta.vercel.app/?pool=4J8M97zyaQWK8C8Jvo6pCiYxasqg13y85u91h379qqx3) | 78/100 (high) | $0.0000110 | $3.6k | -100.0% ($5.62e-10, measured late at +6.2h) | -100.0% ($5.62e-10) | — |
| 2026-12-19T08:05:10.671Z | riskiest | [MCH / SOL](https://poolguard-theta.vercel.app/?pool=6o7Ei6jyHucbewqbQVGsU3rLfNX3axkvYPauLoaQYeH2) | 76/100 (high) | $0.00000614 | $3.9k | +216.8% ($0.0000195, measured late at +6.2h) | +216.8% ($0.0000195) | — |
| 2026-12-19T02:15:19.992Z | healthier | [USELESS / SOL](https://poolguard-theta.vercel.app/?pool=Q2sPHPdUWFMg7M7wwrQKLrn619cAucfRsmhVJffodSp) | 13/100 (healthier) | $0.09945 | $2.54M | +0.9% ($0.10037, measured late at +5.8h) | +2.3% ($0.10173, measured late at +12h) | — |
| 2026-12-19T02:15:19.992Z | healthier | [CLAUDIA / SOL](https://poolguard-theta.vercel.app/?pool=Fe7bpDYCs74GqiCUF14HwgUMToPKV1d9mDYVX5BTohFr) | 17/100 (healthier) | $0.01167 | $518.3k | +6.1% ($0.01238, measured late at +5.8h) | +5.7% ($0.01233, measured late at +12h) | — |
| 2026-12-19T02:15:19.992Z | healthier | [Pnut / SOL](https://poolguard-theta.vercel.app/?pool=4AZRPNEfCJ7iw28rJu5aUyeQhYcvdcNm8cswyL51AY9i) | 18/100 (healthier) | $0.00363 | $700.3k | +1.2% ($0.00368, measured late at +5.8h) | -0.6% ($0.00361, measured late at +12h) | — |
| 2026-12-19T02:15:19.992Z | riskiest | [PXPBR / SOL](https://poolguard-theta.vercel.app/?pool=4npPdhpivpiA2573aHT34FFuBfw9YKqz8w74KzRe8xhr) | 76/100 (high) | $0.00000959 | $5.9k | -99.8% ($1.93e-8, measured late at +5.8h) | -99.8% ($1.93e-8, measured late at +12h) | — |
| 2026-12-19T02:15:19.992Z | riskiest | [sol / SOL](https://poolguard-theta.vercel.app/?pool=4wkKrqF73iasxjGFc3HDdoTKbRp1XTr7kqCPw6v5cqLV) | 75/100 (high) | $0.00000103 | $625.64 | +11.9% ($0.00000115, measured late at +5.8h) | +11.9% ($0.00000115, measured late at +12h) | — |
| 2026-12-19T02:15:19.992Z | riskiest | [EL50 / SOL](https://poolguard-theta.vercel.app/?pool=6hxX47QNkxcBdvnc2C6fNkpkDVBP4uVDEX1qZ7C9Emua) | 71/100 (high) | $5.96e-7 | $506.98 | +10.9% ($6.61e-7, measured late at +5.8h) | +11.1% ($6.62e-7, measured late at +12h) | — |
| 2026-12-18T22:50:58.704Z | healthier | [CLAUDIA / SOL](https://poolguard-theta.vercel.app/?pool=Fe7bpDYCs74GqiCUF14HwgUMToPKV1d9mDYVX5BTohFr) | 18/100 (healthier) | $0.01164 | $509.1k | +0.2% ($0.01167, measured late at +3.4h) | +6.3% ($0.01238, measured late at +9.2h) | — |
| 2026-12-18T22:50:58.704Z | riskiest | [GROK / SOL](https://poolguard-theta.vercel.app/?pool=D8U9uvYEHN8vahzNd49qU48EJoKaUXLeFatF2MAYouiQ) | 76/100 (high) | $0.00000133 | $856.54 | -83.0% ($2.26e-7, measured late at +3.4h) | -83.0% ($2.26e-7, measured late at +9.2h) | — |
| 2026-12-18T22:50:58.704Z | riskiest | [NOVETO / SOL](https://poolguard-theta.vercel.app/?pool=7w9XRZpMmecHWDxgfSK3GPfUXSxFHsZrAF6hjATikc2s) | 72/100 (high) | $9.25e-7 | $734.37 | -97.3% ($2.49e-8, measured late at +3.4h) | -97.3% ($2.49e-8, measured late at +9.2h) | — |
| 2026-12-18T22:50:58.704Z | riskiest | [$HIPER / SOL](https://poolguard-theta.vercel.app/?pool=ECBdnGtN74DcowKEpi7QJhgvTXxEPRnvpQ65PW9mM75u) | 68/100 (high) | $0.00000117 | $805.87 | -99.5% ($5.62e-9, measured late at +3.4h) | -99.5% ($5.62e-9, measured late at +9.2h) | — |
| 2026-12-18T18:57:42.650Z | riskiest | [BLACKROCK / SOL](https://poolguard-theta.vercel.app/?pool=F2okDr2fd44yDSBpwwRxRSxu5yhFqFhvf5QF7WkSYMNu) | 75/100 (high) | $0.00000104 | $830.18 | -76.4% ($2.46e-7, measured late at +3.9h) | -76.4% ($2.46e-7) | — |
| 2026-12-18T18:57:42.650Z | riskiest | [SUNNYUNI / SOL](https://poolguard-theta.vercel.app/?pool=5M9U11PC1FQKZxregrmzxevu9dQyk39hxm9cpMMSo6we) | 73/100 (high) | $6.38e-7 | $858.71 | -99.1% ($5.46e-9, measured late at +3.9h) | -99.1% ($5.46e-9) | — |
| 2026-12-18T18:57:42.650Z | riskiest | [LaMisery / SOL](https://poolguard-theta.vercel.app/?pool=A9PkwnPjef5MnAMCToQjPpwBdp3Ft3CrtYSzdH9HD551) | 69/100 (high) | $5.32e-7 | $972.61 | +0.0% ($5.32e-7, measured late at +3.9h) | +0.0% ($5.32e-7) | — |
| 2026-12-18T13:56:20.038Z | riskiest | [PERPRINT / SOL](https://poolguard-theta.vercel.app/?pool=CPmWH8EASW8cif5Jk1skdPHs7GhaGU2w4sJDPTqZ94b7) | 78/100 (high) | $0.0000824 | $0.89 | -99.5% ($4.35e-7, measured late at +5h) | -99.5% ($4.35e-7, measured late at +8.9h) | -99.5% ($4.35e-7) |
| 2026-12-18T13:56:20.038Z | riskiest | [goldinu / SOL](https://poolguard-theta.vercel.app/?pool=7sK8PbeLa2D8CBcTHn7miMia96vWPC29BkB4QRum5mvU) | 78/100 (high) | $4.53e-7 | $828.91 | -0.0% ($4.53e-7, measured late at +5h) | -0.0% ($4.53e-7, measured late at +8.9h) | -0.0% ($4.53e-7) |
| 2026-12-18T13:56:20.038Z | riskiest | [KimJong / SOL](https://poolguard-theta.vercel.app/?pool=8b7KiC6wwLQgyHDaAD9S5fMjWv9hr8kgRYHz1858549z) | 72/100 (high) | $8.19e-7 | $1.0k | -13.3% ($7.10e-7, measured late at +5h) | -13.3% ($7.10e-7, measured late at +8.9h) | -13.3% ($7.10e-7) |
| 2026-12-18T06:40:06.932Z | healthier | [SI / NVDAx](https://poolguard-theta.vercel.app/?pool=B4VFURUHHzyt8YzBGBV9jiarBvjh1EbMAbRNBnNqaxUD) | 15/100 (healthier) | $0.01185 | $425.5k | -7.1% ($0.01100, measured late at +7.3h) | -7.1% ($0.01100) | +16.4% ($0.01379) |
| 2026-12-18T06:40:06.932Z | healthier | [Punch / SOL](https://poolguard-theta.vercel.app/?pool=A6KHMiFzn9AM7VKBtVP4fZNY9bCo2jP63R9dphaW1vrq) | 15/100 (healthier) | $0.000760 | $195.5k | +28.7% ($0.000978, measured late at +7.3h) | +28.7% ($0.000978) | +56.6% ($0.00119) |
| 2026-12-18T06:40:06.932Z | riskiest | [king / SOL](https://poolguard-theta.vercel.app/?pool=4r94doWQz3V5LmKxmbGJBTTRddLRnckXssGoci9ucJGE) | 78/100 (high) | $6.70e-7 | $532.07 | +0.0% ($6.70e-7, measured late at +7.3h) | +0.0% ($6.70e-7) | +0.0% ($6.70e-7) |
| 2026-12-18T06:40:06.932Z | riskiest | [att / SOL](https://poolguard-theta.vercel.app/?pool=nzUSzSKaAksapVyDLgmQRT2RAA7tYpsnbcmqsyqKz1i) | 75/100 (high) | $2.64e-7 | $329.45 | -19.5% ($2.12e-7, measured late at +7.3h) | -19.5% ($2.12e-7) | -19.5% ($2.12e-7) |
| 2026-12-18T06:40:06.932Z | riskiest | [GrenCAT / SOL](https://poolguard-theta.vercel.app/?pool=6bbE5FjVAx1A3GxXv81fBvHLK9gTSG44hDjKheKkjaNL) | 75/100 (high) | $3.03e-7 | $757.28 | -0.1% ($3.03e-7, measured late at +7.3h) | -0.1% ($3.03e-7) | -0.1% ($3.03e-7) |
| 2026-12-18T00:39:23.290Z | healthier | [jellyjelly / SOL](https://poolguard-theta.vercel.app/?pool=3bC2e2RxcfvF9oP22LvbaNsVwoS2T98q6ErCRoayQYdq) | 8/100 (healthier) | $0.06841 | $4.16M | +1.3% ($0.06927, measured late at +6h) | +1.3% ($0.06927) | +9.7% ($0.07507) |
| 2026-12-18T00:39:23.290Z | healthier | [Pnut / SOL](https://poolguard-theta.vercel.app/?pool=4AZRPNEfCJ7iw28rJu5aUyeQhYcvdcNm8cswyL51AY9i) | 12/100 (healthier) | $0.00679 | $926.4k | -4.9% ($0.00646, measured late at +6h) | -4.9% ($0.00646) | -46.5% ($0.00363) |
| 2026-12-18T00:39:23.290Z | healthier | [USELESS / SOL](https://poolguard-theta.vercel.app/?pool=Q2sPHPdUWFMg7M7wwrQKLrn619cAucfRsmhVJffodSp) | 15/100 (healthier) | $0.09461 | $2.41M | -1.5% ($0.09317, measured late at +6h) | -1.5% ($0.09317) | +5.1% ($0.09945) |
| 2026-12-18T00:39:23.290Z | riskiest | [DOGE PAID / SOL](https://poolguard-theta.vercel.app/?pool=Eejdwh7bSoAukits1pJRHUPnAXkfKenqyvoJ8RFQRvrw) | 78/100 (high) | $1.72e-7 | $466.26 | -2.0% ($1.69e-7, measured late at +6h) | -2.0% ($1.69e-7) | +2.0% ($1.75e-7) |
| 2026-12-18T00:39:23.290Z | riskiest | [$BWIZ / SOL](https://poolguard-theta.vercel.app/?pool=9H87c8MZ1ZuFdNDN27HWsmnqQFs31qjEmGtxPbL3HNrF) | 75/100 (high) | $9.63e-8 | $93.37 | -60.9% ($3.76e-8, measured late at +6h) | -60.9% ($3.76e-8) | -60.9% ($3.76e-8) |
| 2026-12-18T00:39:23.290Z | riskiest | [ice / SOL](https://poolguard-theta.vercel.app/?pool=BZ1bTCSF9e9GdZTc1SYZL2LwYh8i9x9P7Cxj6zvRWFy) | 75/100 (high) | $3.46e-7 | $275.24 | -0.2% ($3.45e-7, measured late at +6h) | -0.2% ($3.45e-7) | -0.2% ($3.45e-7) |
| 2026-12-17T20:35:37.413Z | healthier | [Pnut / SOL](https://poolguard-theta.vercel.app/?pool=4AZRPNEfCJ7iw28rJu5aUyeQhYcvdcNm8cswyL51AY9i) | 12/100 (healthier) | $0.00701 | $953.7k | -3.1% ($0.00679, measured late at +4.1h) | -7.9% ($0.00646, measured late at +10.1h) | -5.5% ($0.00662, measured late at +26.3h) |
| 2026-12-17T20:35:37.413Z | riskiest | [appleman / SOL](https://poolguard-theta.vercel.app/?pool=9fP6xBSJJhiFHZFE4AspUgHjALsy8xzeH8zs8d7Cuzz4) | 74/100 (high) | $0.00000166 | $1.3k | -0.3% ($0.00000166, measured late at +4.1h) | -6.2% ($0.00000156, measured late at +10.1h) | -6.2% ($0.00000156, measured late at +26.3h) |
| 2026-12-17T20:35:37.413Z | riskiest | [QSD / SOL](https://poolguard-theta.vercel.app/?pool=9RTBE1or9hbvA6ek7eJPFGN5fYWQcXsYE8D8C3pxvpTB) | 72/100 (high) | $0.00000433 | $3.4k | -91.7% ($3.62e-7, measured late at +4.1h) | -91.7% ($3.62e-7, measured late at +10.1h) | -91.7% ($3.62e-7, measured late at +26.3h) |
| 2026-12-17T20:35:37.413Z | riskiest | [Claudia / SOL](https://poolguard-theta.vercel.app/?pool=6LuEUggYDmtu158UToEu4MxJzi17NRXeRUEdU6EQm9QV) | 71/100 (high) | $3.25e-7 | $400.81 | -92.5% ($2.43e-8, measured late at +4.1h) | -92.5% ($2.43e-8, measured late at +10.1h) | -92.5% ($2.43e-8, measured late at +26.3h) |
| 2026-12-17T15:50:12.689Z | healthier | [Punch / SOL](https://poolguard-theta.vercel.app/?pool=A6KHMiFzn9AM7VKBtVP4fZNY9bCo2jP63R9dphaW1vrq) | 15/100 (healthier) | $0.000891 | $213.0k | -4.3% ($0.000853, measured late at +4.8h) | -7.6% ($0.000823, measured late at +8.8h) | +47.3% ($0.00131, measured late at +27.1h) |
| 2026-12-17T15:50:12.689Z | riskiest | [QM / SOL](https://poolguard-theta.vercel.app/?pool=4zTctvbPEncgeuZrdncV1w6j1ZpaS5bFtvnGWGDM9MRt) | 75/100 (high) | $8.44e-7 | $670.37 | +0.0% ($8.44e-7, measured late at +4.8h) | +0.0% ($8.44e-7, measured late at +8.8h) | +0.0% ($8.44e-7, measured late at +27.1h) |
| 2026-12-17T15:50:12.689Z | riskiest | [MCH / SOL](https://poolguard-theta.vercel.app/?pool=FF6VFvETP16bqMg31SZJ41a8w712nBeQqy2NRD3EDNoG) | 71/100 (high) | $3.53e-8 | $29.12 | +0.0% ($3.53e-8, measured late at +4.8h) | +0.0% ($3.53e-8, measured late at +8.8h) | +0.0% ($3.53e-8, measured late at +27.1h) |
| 2026-12-17T15:50:12.689Z | riskiest | [ANCHR / SOL](https://poolguard-theta.vercel.app/?pool=7pAk7wPFXwZKsUjG2q25nAk83VMo7uBq3K5NRDab7eqj) | 71/100 (high) | $1.20e-7 | $203.62 | +191.7% ($3.49e-7, measured late at +4.8h) | +191.7% ($3.49e-7, measured late at +8.8h) | +191.7% ($3.49e-7, measured late at +27.1h) |
| 2026-12-17T08:29:42.291Z | healthier | [CLAUDIA / SOL](https://poolguard-theta.vercel.app/?pool=Fe7bpDYCs74GqiCUF14HwgUMToPKV1d9mDYVX5BTohFr) | 15/100 (healthier) | $0.01073 | $475.7k | +7.4% ($0.01153, measured late at +7.3h) | +7.4% ($0.01153) | +4.0% ($0.01117, measured late at +29.4h) |
| 2026-12-17T08:29:42.291Z | riskiest | [福咩咩 / SOL](https://poolguard-theta.vercel.app/?pool=EuxbWRg756QtVrwu9bkqM2RLE8a4tnMV9G3WMbMQoQAj) | 86/100 (high) | $0.0000427 | $0.17 | -87.7% ($0.00000526, measured late at +7.3h) | -87.7% ($0.00000526) | -88.8% ($0.00000480, measured late at +29.4h) |
| 2026-12-17T08:29:42.291Z | riskiest | [PS2FEEL / SOL](https://poolguard-theta.vercel.app/?pool=3vcS19m4DnZ7RgpkdBrweqobUqe37HMQ3ZUDWGMgQaZa) | 75/100 (high) | $6.04e-7 | $481.86 | +0.0% ($6.04e-7, measured late at +7.3h) | +0.0% ($6.04e-7) | -0.0% ($6.04e-7, measured late at +29.4h) |
| 2026-12-17T08:29:42.291Z | riskiest | [winner / SOL](https://poolguard-theta.vercel.app/?pool=Bwuy46axagcx9BFNHLbrQ6Dd951G3uU78LFkHAM9bsKi) | 71/100 (high) | $3.32e-7 | $402.77 | -1.6% ($3.27e-7, measured late at +7.3h) | -1.6% ($3.27e-7) | -1.6% ($3.27e-7, measured late at +29.4h) |
| 2026-12-17T01:25:53.368Z | healthier | [jellyjelly / SOL](https://poolguard-theta.vercel.app/?pool=3bC2e2RxcfvF9oP22LvbaNsVwoS2T98q6ErCRoayQYdq) | 10/100 (healthier) | $0.06796 | $4.06M | +0.2% ($0.06811, measured late at +7.1h) | +0.2% ($0.06811) | +1.9% ($0.06927, measured late at +29.2h) |
| 2026-12-17T01:25:53.368Z | healthier | [PENGUIN / SOL](https://poolguard-theta.vercel.app/?pool=DRAf8QxQY86h7yeHdo9GytXAF6GoTTT8oZjknwXV6dCS) | 13/100 (healthier) | $0.000689 | $142.3k | +3.5% ($0.000713, measured late at +7.1h) | +3.5% ($0.000713) | +12.0% ($0.000772, measured late at +29.2h) |
| 2026-12-17T01:25:53.368Z | healthier | [TRUMP / USDC](https://poolguard-theta.vercel.app/?pool=3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9) | 14/100 (healthier) | $0.78288 | $3.27M | +6.8% ($0.83630, measured late at +7.1h) | +6.8% ($0.83630) | -2.7% ($0.76181, measured late at +29.2h) |
| 2026-12-17T01:25:53.368Z | riskiest | [DOOROC / SOL](https://poolguard-theta.vercel.app/?pool=5Pm46Mp8SYhntDQH7Eb1cGuWmX2mXJmzuB1cde6FFTXi) | 78/100 (high) | $2.48e-7 | $683.83 | -82.1% ($4.45e-8, measured late at +7.1h) | -82.1% ($4.45e-8) | -82.1% ($4.45e-8, measured late at +29.2h) |
| 2026-12-17T01:25:53.368Z | riskiest | [X402 moon / SOL](https://poolguard-theta.vercel.app/?pool=p8sdGZyVztjUezgmqV46QJktqohWpMkwSCkDf8QWLyJ) | 71/100 (high) | $3.20e-7 | $331.41 | -21.4% ($2.52e-7, measured late at +7.1h) | -21.4% ($2.52e-7) | -21.4% ($2.52e-7, measured late at +29.2h) |
| 2026-12-17T01:25:53.368Z | riskiest | [togi / SOL](https://poolguard-theta.vercel.app/?pool=4rf1P2Geb39vy2CM5jTFjMNrLAHFo9eGFAZK8LYtPywW) | 71/100 (high) | $0.00000251 | $985.93 | -94.8% ($1.30e-7, measured late at +7.1h) | -94.8% ($1.30e-7) | -94.8% ($1.30e-7, measured late at +29.2h) |
| 2026-12-16T09:52:21.107Z | healthier | [PENGUIN / SOL](https://poolguard-theta.vercel.app/?pool=DRAf8QxQY86h7yeHdo9GytXAF6GoTTT8oZjknwXV6dCS) | 15/100 (healthier) | $0.000630 | $136.9k | -4.2% ($0.000604, measured late at +10.1h) | -4.2% ($0.000604, measured late at +10.1h) | +24.0% ($0.000782, measured late at +30h) |
| 2026-12-16T09:52:21.107Z | healthier | [Pnut / SOL](https://poolguard-theta.vercel.app/?pool=4AZRPNEfCJ7iw28rJu5aUyeQhYcvdcNm8cswyL51AY9i) | 17/100 (healthier) | $0.01017 | $1.11M | -22.9% ($0.00784, measured late at +10.1h) | -22.9% ($0.00784, measured late at +10.1h) | -39.7% ($0.00613, measured late at +30h) |
| 2026-12-16T09:52:21.107Z | healthier | [GTR / USDC](https://poolguard-theta.vercel.app/?pool=6tgpinsu1Mj5tr6c3HE8BXCGa1jfTtX86jGWYouKwrtV) | 18/100 (healthier) | $0.07212 | $1.00M | +2.3% ($0.07376, measured late at +10.1h) | +2.3% ($0.07376, measured late at +10.1h) | +18.1% ($0.08519, measured late at +30h) |
| 2026-12-16T09:52:21.107Z | riskiest | [HORIZON / SOL](https://poolguard-theta.vercel.app/?pool=GBKguDhwsmTHQcnmFYpwfE1MMKmWuyS79GxM2EKQbSJp) | 86/100 (high) | $0.0000510 | $0.19 | -98.0% ($0.00000100, measured late at +10.1h) | -98.0% ($0.00000100, measured late at +10.1h) | -98.0% ($0.00000100, measured late at +30h) |
| 2026-12-16T09:52:21.107Z | riskiest | [dumsday / SOL](https://poolguard-theta.vercel.app/?pool=9H8Ymg1tNQ5KWzWGHgkm9PgXqR8pof1hBh5hcSXsgQNr) | 73/100 (high) | $0.0000460 | $0.01 | -31.3% ($0.0000316, measured late at +10.1h) | -31.3% ($0.0000316, measured late at +10.1h) | -40.7% ($0.0000273, measured late at +30h) |
| 2026-12-16T09:52:21.107Z | riskiest | [MADPAN / SOL](https://poolguard-theta.vercel.app/?pool=J3qsdB1C9ePzmNaYfe5rfNcyJa5F7sPK7xf8yvpf4Jck) | 71/100 (high) | $5.90e-8 | $128.70 | -94.1% ($3.48e-9, measured late at +10.1h) | -94.1% ($3.48e-9, measured late at +10.1h) | -93.5% ($3.83e-9, measured late at +30h) |
| 2026-12-15T21:44:08.549Z | riskiest | [cayenne / SOL](https://poolguard-theta.vercel.app/?pool=oRuhDzQWbEgtZf81Tn7TEb8EVoMze6j3JRoDvn79hok) | 75/100 (high) | $9.03e-8 | $73.06 | -93.5% ($5.86e-9, measured late at +12.1h) | -93.5% ($5.86e-9, measured late at +12.1h) | -93.5% ($5.86e-9, measured late at +27.7h) |
| 2026-12-15T21:44:08.549Z | riskiest | [CATIA82 / SOL](https://poolguard-theta.vercel.app/?pool=C4AEMHtACpezqcMeofKhTGgoVV6LzUitqSSK7C1BQkZW) | 74/100 (high) | $0.00000182 | $1.4k | -86.9% ($2.38e-7, measured late at +12.1h) | -86.9% ($2.38e-7, measured late at +12.1h) | -86.9% ($2.38e-7, measured late at +27.7h) |
| 2026-12-15T21:44:08.549Z | riskiest | [SOL / SOL](https://poolguard-theta.vercel.app/?pool=9xfNdVVStPHp3kvMrQCJwErasa25YKH25EeDbUeZGvuR) | 73/100 (high) | $9.01e-7 | $713.63 | -89.9% ($9.07e-8, measured late at +12.1h) | -89.9% ($9.07e-8, measured late at +12.1h) | -89.9% ($9.07e-8, measured late at +27.7h) |
| 2026-12-15T18:47:06.564Z | healthier | [ZEC / SOL](https://poolguard-theta.vercel.app/?pool=2TAgfogn8JRwwTnsGKUa6WUT5Xdv1iMEzfEDMor68X9C) | 13/100 (healthier) | $616.0580 | $2.64M | +2.3% ($629.9396) | -1.5% ($606.7597, measured late at +15.1h) | +2.4% ($630.8223) |
| 2026-12-15T18:47:06.564Z | healthier | [Punch / SOL](https://poolguard-theta.vercel.app/?pool=A6KHMiFzn9AM7VKBtVP4fZNY9bCo2jP63R9dphaW1vrq) | 15/100 (healthier) | $0.00132 | $253.4k | -3.3% ($0.00127) | -2.8% ($0.00128, measured late at +15.1h) | -22.3% ($0.00102) |
| 2026-12-15T18:47:06.564Z | riskiest | [$ABU / SOL](https://poolguard-theta.vercel.app/?pool=2LqM5QG25KznMH1p546HgJPz321vt8zMSmZZtdn3qDUo) | 73/100 (high) | $7.92e-7 | $178.05 | -73.1% ($2.13e-7) | -73.1% ($2.13e-7, measured late at +15.1h) | -73.1% ($2.13e-7) |
| 2026-12-15T18:47:06.564Z | riskiest | [MINIERS / SOL](https://poolguard-theta.vercel.app/?pool=9WeyVrMaWNQJKt78GdYHQpxetkjswT9y5BLTavt6JwCn) | 71/100 (high) | $1.47e-8 | $37.40 | -22.5% ($1.14e-8) | -22.5% ($1.14e-8, measured late at +15.1h) | -22.5% ($1.14e-8) |
| 2026-12-15T18:47:06.564Z | riskiest | [INUX / SOL](https://poolguard-theta.vercel.app/?pool=62VpRFRPqYBGxu4WvbSAW7nVat6vpGgASpyYUH43sAUA) | 71/100 (high) | $3.55e-7 | $110.21 | -51.6% ($1.72e-7) | -51.6% ($1.72e-7, measured late at +15.1h) | -51.6% ($1.72e-7) |
| 2026-12-15T12:13:11.638Z | healthier | [FLOAT / SOL](https://poolguard-theta.vercel.app/?pool=FJk9sajdc2Q4heRPPu3yLzkmf2ZByZkpiHQLv9e2bn5A) | 15/100 (healthier) | $0.00135 | $183.7k | -2.1% ($0.00132, measured late at +6.6h) | -2.1% ($0.00132) | -9.4% ($0.00123, measured late at +31.7h) |
| 2026-12-15T12:13:11.638Z | riskiest | [REACHY / SOL](https://poolguard-theta.vercel.app/?pool=3aXCnHTwMs9QqWsExjSuF4y7TeHpQgWMuWgXNuZF8naA) | 81/100 (high) | $2.26e-8 | $13.58 | -97.1% ($6.62e-10, measured late at +6.6h) | -97.1% ($6.62e-10) | -97.1% ($6.59e-10, measured late at +31.7h) |
| 2026-12-15T12:13:11.638Z | riskiest | [vrl / SOL](https://poolguard-theta.vercel.app/?pool=9D3qjeDHyWGk38pQPjVNnxpEF34yM45LGt7fSD3EeRYG) | 76/100 (high) | $0.00000809 | $7.5k | +57.1% ($0.0000127, measured late at +6.6h) | +57.1% ($0.0000127) | +57.1% ($0.0000127, measured late at +31.7h) |
| 2026-12-15T12:13:11.638Z | riskiest | [GrenCAT / SOL](https://poolguard-theta.vercel.app/?pool=B713Vz75KbY7hQDDin5bmH4Mh4T6ecE959ocqrtECNQD) | 71/100 (high) | $1.53e-8 | $45.56 | -2.9% ($1.49e-8, measured late at +6.6h) | -2.9% ($1.49e-8) | -2.9% ($1.49e-8, measured late at +31.7h) |
| 2026-12-15T01:53:29.076Z | healthier | [USELESS / SOL](https://poolguard-theta.vercel.app/?pool=Q2sPHPdUWFMg7M7wwrQKLrn619cAucfRsmhVJffodSp) | 13/100 (healthier) | $0.07865 | $2.17M | +4.9% ($0.08254, measured late at +10.3h) | +4.9% ($0.08254, measured late at +10.3h) | +2.7% ($0.08081, measured late at +32h) |
| 2026-12-15T01:53:29.076Z | healthier | [TRUMP / USDC](https://poolguard-theta.vercel.app/?pool=3C5YE97HADPDxZehYq9Cis8AXr9aNyrUsczKzE1nDbW9) | 14/100 (healthier) | $0.72847 | $3.08M | +2.3% ($0.74540, measured late at +10.3h) | +2.3% ($0.74540, measured late at +10.3h) | +12.7% ($0.82133, measured late at +32h) |
| 2026-12-15T01:53:29.076Z | healthier | [ACT / SOL](https://poolguard-theta.vercel.app/?pool=B4PHSkL6CeZbxVqm1aUPQuVpc5ERFcaZj7u9dhtphmVX) | 15/100 (healthier) | $0.00702 | $912.7k | +6.6% ($0.00748, measured late at +10.3h) | +6.6% ($0.00748, measured late at +10.3h) | +13.0% ($0.00794, measured late at +32h) |
| 2026-12-15T01:53:29.076Z | riskiest | [STENKS / SOL](https://poolguard-theta.vercel.app/?pool=G9H5DxZxeBvRYHCjiASmfEW3vgs6r1S3pCb8NPkuHqfQ) | 75/100 (high) | $3.19e-8 | $28.47 | +0.0% ($3.19e-8, measured late at +10.3h) | +0.0% ($3.19e-8, measured late at +10.3h) | +0.0% ($3.19e-8, measured late at +32h) |
| 2026-12-15T01:53:29.076Z | riskiest | [$BWIZ / SOL](https://poolguard-theta.vercel.app/?pool=txxgaEeqMdfeTw5GoU6mRdLcLVqnr12DzHr6zQ3J4NF) | 75/100 (high) | $6.17e-7 | $775.71 | +0.0% ($6.17e-7, measured late at +10.3h) | +0.0% ($6.17e-7, measured late at +10.3h) | +0.0% ($6.17e-7, measured late at +32h) |
| 2026-12-15T01:53:29.076Z | riskiest | [Avengers / SOL](https://poolguard-theta.vercel.app/?pool=9YrfDGqHpwP5qCfegnusGq69YEUmnFaDiw9rneS8a6BZ) | 73/100 (high) | $1.08e-7 | $742.34 | +115.5% ($2.32e-7, measured late at +10.3h) | +115.5% ($2.32e-7, measured late at +10.3h) | +115.5% ($2.32e-7, measured late at +32h) |
| 2026-12-14T05:42:32.451Z | healthier | [ACT / SOL](https://poolguard-theta.vercel.app/?pool=B4PHSkL6CeZbxVqm1aUPQuVpc5ERFcaZj7u9dhtphmVX) | 8/100 (healthier) | $0.01113 | $1.17M | -36.9% ($0.00702, measured late at +20.2h) | -36.9% ($0.00702, measured late at +20.2h) | -32.7% ($0.00748, measured late at +30.5h) |
| 2026-12-14T05:42:32.451Z | healthier | [USELESS / SOL](https://poolguard-theta.vercel.app/?pool=Q2sPHPdUWFMg7M7wwrQKLrn619cAucfRsmhVJffodSp) | 13/100 (healthier) | $0.07915 | $2.23M | -0.6% ($0.07865, measured late at +20.2h) | -0.6% ($0.07865, measured late at +20.2h) | +4.3% ($0.08254, measured late at +30.5h) |
| 2026-12-14T05:42:32.451Z | healthier | [Punch / SOL](https://poolguard-theta.vercel.app/?pool=A6KHMiFzn9AM7VKBtVP4fZNY9bCo2jP63R9dphaW1vrq) | 19/100 (healthier) | $0.00215 | $324.6k | -30.5% ($0.00149, measured late at +20.2h) | -30.5% ($0.00149, measured late at +20.2h) | -40.3% ($0.00128, measured late at +30.5h) |
| 2026-12-14T05:42:32.451Z | riskiest | [ADA / SOL](https://poolguard-theta.vercel.app/?pool=2VSK3hTKkRxsyFBxqSy34gRBVYrw7VmHwmVepo6YHLRR) | 86/100 (high) | $0.0000575 | $0.24 | -95.0% ($0.00000286, measured late at +20.2h) | -95.0% ($0.00000286, measured late at +20.2h) | -33.4% ($0.0000383, measured late at +30.5h) |
| 2026-12-14T05:42:32.451Z | riskiest | [Sctay / SOL](https://poolguard-theta.vercel.app/?pool=DkKHCo2dbLsXzd4GSACmhrKFHupXDNkSzpdDogVC8nvs) | 70/100 (high) | $0.00000246 | $0.00 | -34.2% ($0.00000162, measured late at +20.2h) | -34.2% ($0.00000162, measured late at +20.2h) | -34.2% ($0.00000162, measured late at +30.5h) |
| 2026-12-14T05:42:32.451Z | riskiest | [ADA / SOL](https://poolguard-theta.vercel.app/?pool=7UQYjzbtojVYg84T6XUma6Pb3m83eVw1az3hR5wSVHB) | 70/100 (high) | $2.60e-11 | $0.00 | +0.0% ($2.60e-11, measured late at +20.2h) | +0.0% ($2.60e-11, measured late at +20.2h) | +0.0% ($2.60e-11, measured late at +30.5h) |
| 2026-12-13T15:08:20.732Z | riskiest | [Tcam / SOL](https://poolguard-theta.vercel.app/?pool=83xvCos7Enzcjp1Ha8KrQDsRKR8EAhZR6poKCGbWw2PL) | 71/100 (high) | $7.72e-8 | $79.94 | -72.4% ($2.13e-8) | -72.4% ($2.13e-8) | -72.4% ($2.13e-8, measured late at +34.8h) |
| 2026-12-13T15:08:20.732Z | riskiest | [PULSE / SOL](https://poolguard-theta.vercel.app/?pool=FW8Wv2ZgF3kvuy4Xz77RgmiyQj1gzQrjw1ZrVMXb98Av) | 68/100 (high) | $0.00000501 | $3.9k | gone | gone | -49.9% ($0.00000251, measured late at +34.8h) |
| 2026-12-13T15:08:20.732Z | riskiest | [BRUME / SOL](https://poolguard-theta.vercel.app/?pool=A98T6KbEJwYEdeQu9D5xr8nXraRRhR8PrivxSZiTssFm) | 67/100 (high) | $0.000150 | $26.3k | -76.6% ($0.0000351) | -76.6% ($0.0000351) | -86.5% ($0.0000203, measured late at +34.8h) |
| 2026-12-13T15:02:04.683Z | healthier | [ACT / SOL](https://poolguard-theta.vercel.app/?pool=B4PHSkL6CeZbxVqm1aUPQuVpc5ERFcaZj7u9dhtphmVX) | 11/100 (healthier) | $0.00912 | $1.05M | +22.0% ($0.01113) | +22.0% ($0.01113) | -23.0% ($0.00702, measured late at +34.9h) |
| 2026-12-13T15:02:04.683Z | healthier | [TripleT / SOL](https://poolguard-theta.vercel.app/?pool=3KFCgJ5R3zshW8hTDbzjSrrKSRYmKvsMfhc4Vo4iddxD) | 12/100 (healthier) | $0.00204 | $251.4k | gone | gone | -11.5% ($0.00181, measured late at +34.9h) |
| 2026-12-13T15:02:04.683Z | healthier | [CLAUDIA / SOL](https://poolguard-theta.vercel.app/?pool=Fe7bpDYCs74GqiCUF14HwgUMToPKV1d9mDYVX5BTohFr) | 15/100 (healthier) | $0.01186 | $501.6k | gone | gone | -7.6% ($0.01096, measured late at +34.9h) |
| 2026-12-13T15:02:04.683Z | riskiest | [DOG / SOL](https://poolguard-theta.vercel.app/?pool=EPfy42oaZc3Dp7tMyBfXByDsjWaY3HEb4xcMudnKn8Ur) | 80/100 (high) | $0.0000335 | $2.91 | gone | gone | +75.0% ($0.0000585, measured late at +34.9h) |
| 2026-12-13T15:02:04.683Z | riskiest | [$cmon! / SOL](https://poolguard-theta.vercel.app/?pool=8B2kPNNZnMBUjv3T2zVjNdw38mjjqGEh4BPdNBERWuPB) | 75/100 (high) | $8.58e-8 | $24.16 | gone | gone | -99.4% ($5.35e-10, measured late at +34.9h) |
| 2026-12-13T15:02:04.683Z | riskiest | [NUKE / SOL](https://poolguard-theta.vercel.app/?pool=BjHD8tyUS548U1c1AA8UPgHXHnnzwgBQEyox7tneewUz) | 73/100 (high) | $0.00000216 | $664.36 | gone | gone | -96.3% ($8.02e-8, measured late at +34.9h) |
| 2026-12-13T14:14:28.845Z | healthier | ACT / SOL | 11/100 (healthier) | $0.00886 | $1.04M | — | — | — |
| 2026-12-13T14:14:28.845Z | healthier | TripleT / SOL | 17/100 (healthier) | $0.00202 | $249.3k | — | — | — |
| 2026-12-13T14:14:28.845Z | healthier | Punch / SOL | 18/100 (healthier) | $0.00157 | $273.8k | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | BRUME / SOL | 75/100 (high) | $5.24e-8 | $43.66 | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | SATINU / SOL | 75/100 (high) | $7.98e-7 | $903.88 | — | — | — |
| 2026-12-13T14:14:28.845Z | riskiest | Bang / SOL | 73/100 (high) | $9.53e-7 | $750.27 | — | — | — |

Rows without a link were seeded by hand on 2026-12-13, before the hourly
job existed; they carry no pool address, so their checkpoints stay blank.
Every row after that is recorded and followed up automatically.

Last updated by the journal job: 2026-12-19T18:33:11.574Z. Data by CoinGecko.
