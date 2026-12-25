import { addDays, parseKey, startOfWeek, toKey } from './dates';

const EPS = 0.5;

export const DEFAULT_PLAN = {
  capital: 100000,
  hourlyRate: 0,
  hoursPerDay: 8,
  currency: 'MMK',
};

export function planRates(plan) {
  const rate = Number(plan.hourlyRate) || 0;
  const hours = Number(plan.hoursPerDay) || 8;
  return { rate, hours, g: 1 + (rate * hours) / 100, dailyRatePct: rate * hours };
}

export function projectionFrom(capital, plan) {
  const c = Number(capital) || 0;
  const { rate, hours, g, dailyRatePct } = planRates(plan);
  const hourly = (c * rate) / 100;
  return {
    hourly,
    daily: hourly * hours,
    week: c * Math.pow(g, 7),
    month: c * Math.pow(g, 30),
    year: c * Math.pow(g, 365),
    dailyRatePct,
  };
}

export function computeLedger(plan, entries, today, skips = []) {
  const { rate, hours, g, dailyRatePct } = planRates(plan);
  const startCapital = Number(plan.capital) || 0;
  const skipSet = new Set(skips);

  const byDate = new Map();
  for (const e of entries) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }
  const sumOn = (date) => {
    let income = 0;
    let expense = 0;
    for (const e of byDate.get(date) || []) {
      if (e.type === 'expense') expense += Number(e.amount) || 0;
      else income += Number(e.amount) || 0;
    }
    return { income, expense, net: income - expense };
  };

  const days = [];
  let capital = startCapital;
  let cursor = plan.startDate <= today ? plan.startDate : today;
  while (cursor <= today) {
    const capitalBefore = capital;
    const hourly = (capitalBefore * rate) / 100;
    const skipped = skipSet.has(cursor);
    const target = skipped ? 0 : hourly * hours;
    const { income, expense, net } = skipped ? { income: 0, expense: 0, net: 0 } : sumOn(cursor);
    const met = net + EPS >= target;
    const remaining = met ? 0 : target - net;
    const surplus = net > target ? net - target : 0;
    const shortfall = met ? 0 : target - net;
    const capitalAfter = Math.max(0, capitalBefore + net);
    const growthPct = capitalBefore > 0 ? (net / capitalBefore) * 100 : 0;
    days.push({
      date: cursor,
      skipped,
      capital: capitalBefore,
      hourly,
      target,
      income,
      expense,
      earned: net,
      remaining,
      surplus,
      shortfall,
      met,
      capitalAfter,
      growthPct,
      isToday: cursor === today,
    });
    capital = capitalAfter;
    cursor = addDays(cursor, 1);
  }

  return {
    rate,
    hours,
    g,
    dailyRatePct,
    startCapital,
    days,
    today: days[days.length - 1],
    currentCapital: capital,
  };
}

export function periodProgress(ledger, plan, today, period) {
  const t = parseKey(today);
  let pStart;
  let pEnd;
  if (period === 'week') {
    pStart = startOfWeek(today);
    pEnd = addDays(pStart, 6);
  } else if (period === 'month') {
    pStart = toKey(new Date(t.getFullYear(), t.getMonth(), 1));
    pEnd = toKey(new Date(t.getFullYear(), t.getMonth() + 1, 0));
  } else {
    pStart = toKey(new Date(t.getFullYear(), 0, 1));
    pEnd = toKey(new Date(t.getFullYear(), 11, 31));
  }

  const effStart = plan.startDate > pStart ? plan.startDate : pStart;
  let target = 0;
  let earned = 0;
  let income = 0;
  let expense = 0;
  let dayCount = 0;
  for (const d of ledger.days) {
    if (d.date >= effStart && d.date <= today) {
      target += d.target;
      earned += d.earned;
      income += d.income;
      expense += d.expense;
      dayCount++;
    }
  }
  const pct = target > 0 ? (earned / target) * 100 : 0;
  return { period, start: effStart, end: pEnd, target, earned, income, expense, dayCount, pct };
}

export function overallStats(ledger) {
  let income = 0;
  let expense = 0;
  let hitDays = 0;
  for (const d of ledger.days) {
    income += d.income;
    expense += d.expense;
    if (d.met && !d.skipped) hitDays++;
  }
  const net = income - expense;
  const count = ledger.days.length;
  return {
    income,
    expense,
    net,
    startCapital: ledger.startCapital,
    capital: ledger.currentCapital,
    growthPct: ledger.startCapital > 0 ? (net / ledger.startCapital) * 100 : 0,
    days: count,
    hitDays,
    avg: count ? net / count : 0,
  };
}

export function projectionRunway(ledger, plan, today, count = 7) {
  const { rate, hours } = planRates(plan);
  const t = ledger.today;
  const skippedToday = !!t?.skipped;
  let capital = t ? (skippedToday ? t.capitalAfter : t.capital) : Number(plan.capital) || 0;
  let cursor = skippedToday ? addDays(today, 1) : today;
  const rows = [];
  for (let i = 0; i < count; i++) {
    const hourly = (capital * rate) / 100;
    const target = hourly * hours;
    rows.push({ date: cursor, capital, hourly, target, end: capital + target });
    capital += target;
    cursor = addDays(cursor, 1);
  }
  return rows;
}
