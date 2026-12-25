# goal-track

**GoldTrack — Trade. Reinvest. Compound.**

A React app for a compounding gold-trade plan: start with a capital and your own hourly return target (default 0 — you type your rate), then roll everything you make into the next day's capital. Every day's profit becomes tomorrow's trading capital, so tomorrow's hourly and daily targets grow with it. Rest days can be skipped — no target, and capital carries over unchanged to the next trading day.

## Features

- Compounding plan: starting capital, hourly return % (you choose, default 0), trading hours per day, currency, start date
- Daily target = capital × hourly return × hours per day; hourly target = capital × hourly return
- Log profit / loss (withdrawals) per day — net result is added to capital, so tomorrow's targets grow (or shrink) automatically
- Skip days: mark any day as a rest day — no target, not counted as missed, capital carries over unchanged (entries on a skipped day are kept on hold until you unskip)
- Hero card: today's capital, hourly and daily target, progress ring, net, surplus / still needed, and tomorrow's capital
- Compounding projection: per hour, per day, after 1 week / 1 month / 1 year, daily growth %, plus a next-7-days runway table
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
