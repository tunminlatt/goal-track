import { addDays, diffDays, startOfWeek, toKey } from './dates';

const EPS = 0.5;

export const PERIODS = [
  { id: 'day', label: 'တစ်နေ့' },
  { id: 'week', label: 'တစ်ပတ်' },
  { id: 'month', label: 'တစ်လ' },
  { id: 'year', label: 'တစ်နှစ်' },
];

export const PERIOD_LABEL = { day: 'တစ်နေ့', week: 'တစ်ပတ်', month: 'တစ်လ', year: 'တစ်နှစ်' };

export function deriveTargets(goal) {
  const amount = Number(goal.amount) || 0;
  const hours = Number(goal.hoursPerDay) || 8;
  let daily;
  if (goal.period === 'week') daily = amount / 7;
  else if (goal.period === 'month') daily = amount / 30;
  else if (goal.period === 'year') daily = amount / 365;
  else daily = amount;
  return {
    hourly: daily / hours,
    daily,
    weekly: daily * 7,
    monthly: daily * 30,
    yearly: daily * 365,
  };
}

export function computeLedger(goal, entries, today) {
  const targets = deriveTargets(goal);
  const base = targets.daily;
  const byDate = new Map();
  for (const e of entries) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }
  const sumOn = (date) => {
    let income = 0;
    let expense = 0;
    for (const e of byDate.get(date) || []) {
      if (e.type === 'expense') expense += e.amount;
      else income += e.amount;
    }
    return { income, expense, net: income - expense };
  };

  const days = [];
  let debt = 0;
  let cursor = goal.startDate <= today ? goal.startDate : today;
  while (cursor <= today) {
    const carriedIn = debt;
    const required = base + carriedIn;
    const { income, expense, net: earned } = sumOn(cursor);
    if (cursor === today) {
      const remaining = earned + EPS >= required ? 0 : required - earned;
      const surplus = earned > required ? earned - required : 0;
      days.push({
        date: cursor,
        carriedIn,
        required,
        income,
        expense,
        earned,
        remaining,
        surplus,
        shortfall: 0,
        met: remaining === 0,
        isToday: true,
      });
    } else {
      // မပြည့်ခဲ့တဲ့ လိုနေမှုကို နောက်ရက်ရဲ့ လိုအပ်ချက်ထဲ ကူးထည့်တွက်တယ်
      const shortfall = required - earned > EPS ? required - earned : 0;
      days.push({ date: cursor, carriedIn, required, income, expense, earned, shortfall, met: shortfall === 0, isToday: false });
      debt = shortfall;
    }
    cursor = addDays(cursor, 1);
  }

  let missedStreak = 0;
  for (let i = days.length - 2; i >= 0; i--) {
    if (days[i].shortfall > 0) missedStreak += 1;
    else break;
  }

  return { targets, base, byDate, sumOn, days, today: days[days.length - 1], missedStreak };
}

export function periodProgress(ledger, goal, today, period) {
  let pStart;
  let pEnd;
  if (period === 'week') {
    pStart = startOfWeek(today);
    pEnd = addDays(pStart, 6);
  } else if (period === 'month') {
    const [y, m] = today.split('-').map(Number);
    pStart = toKey(new Date(y, m - 1, 1));
    pEnd = toKey(new Date(y, m, 0));
  } else {
    const y = today.slice(0, 4);
    pStart = `${y}-01-01`;
    pEnd = `${y}-12-31`;
  }
  const effStart = goal.startDate > pStart ? goal.startDate : pStart;
  const prevRow = ledger.days.find((d) => d.date === addDays(pStart, -1));
  const carriedIn = prevRow ? prevRow.shortfall : 0;
  const dayCount = Math.max(0, diffDays(effStart, pEnd) + 1);
  const target = ledger.base * dayCount + carriedIn;
  let earned = 0;
  let income = 0;
  let expense = 0;
  for (const d of ledger.days) {
    if (d.date >= effStart && d.date <= today) {
      earned += d.earned;
      income += d.income;
      expense += d.expense;
    }
  }
  const pct = target > 0 ? (earned / target) * 100 : 0;
  return { period, start: effStart, end: pEnd, target, earned, income, expense, carriedIn, dayCount, pct };
}

export function overallStats(ledger) {
  let income = 0;
  let expense = 0;
  for (const d of ledger.days) {
    income += d.income;
    expense += d.expense;
  }
  const net = income - expense;
  const count = ledger.days.length;
  return { income, expense, net, total: net, days: count, avg: count ? net / count : 0 };
}
