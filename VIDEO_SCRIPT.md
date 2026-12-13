# Demo video script — PoolGuard (max 3 minutes, English)

Record the screen at 1080p if possible. Start the app with a real CoinGecko
Demo key in `.env` so the header badge says **LIVE · COINGECKO**. If the key
is not ready in time, record in DEMO mode and say so honestly in the intro —
the badge makes it transparent either way.

Total target: ~2:40.

---

**[0:00–0:20] The problem**
*On screen: PoolGuard home, trending pools loaded.*

> "Every day, thousands of new tokens launch on Solana — and most of them
> go to zero within hours. The data to spot the traps exists, but nobody
> reads raw pool metrics. So I built an agent that does. This is
> PoolGuard."

**[0:20–0:45] What it is**
*On screen: slowly scroll the pool list; point at the summary stats and the
risk rings.*

> "PoolGuard is an autonomous risk scout for Solana's long-tail DEX
> pools. It pulls trending and newly created pools from the CoinGecko
> Onchain API, and scores every pool from 0, healthier, to 100, extreme
> risk. Right now it scanned these pools and flagged how many are high
> risk, caution, or healthier."

**[0:45–1:25] The agent report — high-risk example**
*On screen: click the highest-risk pool. Show the score, verdict, and
scroll the factor bars.*

> "Let's open the riskiest one. The agent doesn't just give a number — it
> explains itself. Liquidity depth: this pool holds only a few hundred
> dollars, so one sell can crash it. Pool age: under an hour old. Volume
> is dozens of times the liquidity — classic bot churn. And the FDV is
> hundreds of times the actual depth. The verdict: watch, don't touch."

**[1:25–1:55] The healthier end + filters**
*On screen: sort by "Risk: low to high", click a healthier pool. Then set
minimum liquidity to $50k and toggle "Only < 24h old".*

> "Sort the other way and you see pools with deep liquidity, real age, and
> balanced buy-sell flow. Filters let you set a minimum liquidity, focus
> only on pools under 24 hours old, or search by token. The New pools tab
> watches fresh launches as they appear on Solana."

**[1:55–2:20] Bilingual + how it works**
*On screen: click the PT toggle — UI and report switch to Portuguese —
then back to EN. Briefly show the footer attribution.*

> "The whole interface and every report is bilingual, English and
> Portuguese, because the Brazilian trading community is underserved by
> tools like this. Under the hood it's a deterministic scoring engine over
> CoinGecko onchain data — reserve, volume, pool age, price change, FDV,
> and buy-sell flow. No black box: every point is explained. Data by
> CoinGecko, as you can see in the footer."

**[2:20–2:40] Safety + close**
*On screen: back to the list, summary visible.*

> "It's read-only — no wallet, no orders, no custody — and it's not
> investment advice. PoolGuard exists to help people avoid the traps in
> Solana's long tail. Next steps: contract checks for mint authority and
> holder concentration, plus alerts. Thanks for watching."

---

## Recording checklist

- [ ] `npm start` running, badge shows LIVE (or DEMO, said out loud)
- [ ] Browser zoom ~110%, notifications off, no personal tabs visible
- [ ] Practice the click path once: riskiest pool → sort low→high →
      healthier pool → filters → New pools tab → PT toggle → back
- [ ] Keep it under 3:00; upload to YouTube (unlisted is fine) or Loom
- [ ] Paste the video link into SUBMISSION.md and the Superteam form
