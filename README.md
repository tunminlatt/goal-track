# goal-track

**GoldTrack — Trade. Reinvest. Compound.**

A React app for a compounding gold-trade plan: start with a capital and an hourly growth multiplier (default 0 — you type your rate, e.g. ×1.3), then let profit compound every hour. At ×1.3 per hour, 100,000 becomes 130,000 after hour 1 (+30,000), then 169,000 after hour 2 (+39,000), and so on. Each logged result is added to capital right away, so the next hour's target grows with it — and the next day starts with everything you made. Rest days can be skipped — no target, and capital carries over unchanged to the next trading day. Profit can be withdrawn to keep it safe; if trading capital gets wiped out to 0, re-deposit from what you withdrew and compounding restarts from the new balance.

## Features

- Compounding plan: starting capital, hourly growth multiplier × (you choose, default 0), trading hours per day, currency, start date
- Hourly compounding: hour target = current capital × (multiplier − 1); daily target = capital × (multiplier^hours − 1)
- Log profit / loss (withdrawals) per hour — each result updates capital immediately, so the next hour's target compounds (50%+ growth per hour is fine; huge projections show in compact / scientific notation)
- Cash transfers: Withdraw takes money out of trading capital, Deposit adds it back (including a one-tap re-deposit of withdrawn savings). Transfers adjust capital immediately but don't consume an hour; day targets count only trading profit/loss
- Cash flow card: total withdrawn, total re-deposited, withdrawn reserve available to re-deposit, net profit, and current trading capital
- Safe withdrawal advisor: how much is safe to withdraw now (profit above your base capital), when to take it (after each hour that hits target), and base-recovery progress — once your original capital is withdrawn in total, even a full wipeout leaves you ahead
- Loss check: the losing side — what one lost hour does to capital (back to base in N winning hours, or wiped in one hour), how many losing hours in a row wipe trading capital, the breakeven loss cushion, and where you stand if wiped out right now
- Wipeout recovery: when capital reaches 0 (all lost), the app shows a wiped-out state and a re-deposit prompt; depositing restarts compounding — the new day's target is based on the deposited capital
- Skip days: mark any day as a rest day — no target, not counted as missed, capital carries over unchanged (entries on a skipped day are kept on hold until you unskip)
- Hero card: today's capital, hourly and daily target, progress ring, net, surplus / still needed, and tomorrow's capital
- Compounding projection: per hour, per day, after 1 week / 1 month / 1 year, daily growth %, plus a visual day-by-day runway — 7 log-scaled bars and a per-day list showing Day 1, Day 2 … each day's profit and capital flow (`capital → end of day`)
- Progress by period: this week / this month / this year against the summed compounded targets
- Last 7 days bar chart, day-by-day history with capital flow chain (`Capital A → B`), entry list, backfill for past days
- Edit plan in settings, or restart from today (clears entries)
- Data stored in localStorage; the day rolls over automatically at midnight
- Apple Liquid Glass UI

## Run

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```
