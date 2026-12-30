import { addDays, parseKey, startOfWeek, toKey } from './dates';

const EPS = 0.5;

export const DEFAULT_PLAN = {
  capital: 100000,
  hourlyRate: 0,
  hoursPerDay: 8,
  currency: 'MMK',
};

export function planRates(plan) {
  const mult = Math.max(1, Number(plan.hourlyRate) || 0);
  const hours = Number(plan.hoursPerDay) || 8;
  const g = Math.pow(mult, hours);
  return { mult, hours, g, dailyRatePct: (g - 1) * 100 };
}

export function projectionFrom(capital, plan) {
  const c = Number(capital) || 0;
  const { mult, hours, g, dailyRatePct } = planRates(plan);
  return {
    hourly: c * (mult - 1),
    daily: c * (g - 1),
    week: c * Math.pow(mult, hours * 7),
    month: c * Math.pow(mult, hours * 30),
    year: c * Math.pow(mult, hours * 365),
    dailyRatePct,
  };
}

export function computeLedger(plan, entries, today, skips = []) {
  const { mult, hours, g, dailyRatePct } = planRates(plan);
  const startCapital = Number(plan.capital) || 0;
  const skipSet = new Set(skips);

  const byDate = new Map();
  for (const e of entries) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }
  for (const list of byDate.values()) {
    list.sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  }

  const days = [];
  let capital = startCapital;
  let totalWithdrawn = 0;
  let totalDeposited = 0;
  let cursor = plan.startDate <= today ? plan.startDate : today;
  while (cursor <= today) {
    const capitalBefore = capital;
    const skipped = skipSet.has(cursor);
    const list = skipped ? [] : byDate.get(cursor) || [];

    let income = 0;
    let expense = 0;
    let withdrawn = 0;
    let deposited = 0;
    let freshBase = 0;
    const hourRows = [];
    let running = capitalBefore;
    list.forEach((e) => {
      const amt = Number(e.amount) || 0;
      if (e.type === 'withdraw') {
        running = Math.max(0, running - amt);
        withdrawn += amt;
        return;
      }
      if (e.type === 'deposit') {
        if (running <= 0) freshBase += amt;
        running += amt;
        deposited += amt;
        return;
      }
      const isExp = e.type === 'expense';
      if (isExp) expense += amt;
      else income += amt;
      const net = isExp ? -amt : amt;
      const hourTarget = running * (mult - 1);
      const hit = net + EPS >= hourTarget;
      const capitalAfterHour = Math.max(0, running + net);
      hourRows.push({
        index: hourRows.length + 1,
        capitalBefore: running,
        target: hourTarget,
        goal: running * mult,
        net,
        hit,
        capitalAfter: capitalAfterHour,
        entryId: e.id,
      });
      running = capitalAfterHour;
    });

    const net = income - expense;
    const dayBase = capitalBefore > 0 ? capitalBefore : freshBase;
    const target = skipped ? 0 : dayBase * (g - 1);
    const met = target > 0 ? net + EPS >= target : !skipped && net > EPS;
    const remaining = met ? 0 : target - net;
    const surplus = net > target ? net - target : 0;
    const shortfall = met ? 0 : target - net;
    const capitalAfter = skipped ? capitalBefore : running;
    const capitalDelta = capitalAfter - capitalBefore;
    const growthPct = capitalBefore > 0 ? (capitalDelta / capitalBefore) * 100 : 0;
    const wiped = !skipped && capitalAfter <= 0 && (capitalBefore > 0 || deposited > 0) && net < 0;
    const idle = !skipped && capitalBefore <= 0 && capitalAfter <= 0 && !wiped;
    const funded = !skipped && capitalBefore <= 0 && capitalAfter > 0 && net <= EPS;
    const hoursLogged = hourRows.length;
    const remainingHours = skipped ? 0 : Math.max(0, hours - hoursLogged);
    totalWithdrawn += withdrawn;
    totalDeposited += deposited;

    days.push({
      date: cursor,
      skipped,
      capital: capitalBefore,
      hourly: capitalAfter * (mult - 1),
      hourlyGoal: capitalAfter * mult,
      target,
      income,
      expense,
      withdrawn,
      deposited,
      earned: net,
      remaining,
      surplus,
      shortfall,
      met,
      wiped,
      idle,
      funded,
      capitalAfter,
      growthPct,
      hours: hourRows,
      hoursLogged,
      remainingHours,
      isToday: cursor === today,
    });
    capital = capitalAfter;
    cursor = addDays(cursor, 1);
  }

  return {
    mult,
    hours,
    g,
    dailyRatePct,
    startCapital,
    days,
    today: days[days.length - 1],
    currentCapital: capital,
    withdrawn: totalWithdrawn,
    deposited: totalDeposited,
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
  let withdrawn = 0;
  let deposited = 0;
  let hitDays = 0;
  for (const d of ledger.days) {
    income += d.income;
    expense += d.expense;
    withdrawn += d.withdrawn;
    deposited += d.deposited;
    if (d.met && !d.skipped) hitDays++;
  }
  const net = income - expense;
  const count = ledger.days.length;
  return {
    income,
    expense,
    net,
    withdrawn,
    deposited,
    available: Math.max(0, withdrawn - deposited),
    startCapital: ledger.startCapital,
    capital: ledger.currentCapital,
    growthPct: ledger.startCapital > 0 ? (net / ledger.startCapital) * 100 : 0,
    days: count,
    hitDays,
    avg: count ? net / count : 0,
  };
}

export function safeWithdrawAdvice(ledger, plan) {
  const base = Number(plan.capital) || 0;
  const stats = overallStats(ledger);
  const safe = Math.max(0, stats.capital - base);
  const recovered = stats.available;
  const fullyRecovered = base > 0 && recovered + EPS >= base;
  const recoveryPct = base > 0 ? Math.min(100, Math.max(0, (recovered / base) * 100)) : 0;
  return {
    base,
    capital: stats.capital,
    safe,
    recovered,
    fullyRecovered,
    recoveryPct,
    toRecover: Math.max(0, base - recovered),
    nextTarget: stats.capital > 0 ? stats.capital * (ledger.mult - 1) : 0,
  };
}

export function lossCheck(ledger, plan) {
  const base = Number(plan.capital) || 0;
  const stats = overallStats(ledger);
  const capital = stats.capital;
  const reserve = stats.available;
  const mult = ledger.mult;
  const loss = capital > 0 ? capital * (mult - 1) : 0;
  const afterLoss = Math.max(0, capital - loss);
  const cushion = Math.max(0, capital + reserve - base);
  let hoursToBase = 0;
  let wipedInOne = false;
  if (loss > 0.5) {
    if (afterLoss <= 0.5) {
      wipedInOne = true;
    } else if (afterLoss < base - 0.5) {
      hoursToBase = mult > 1.0001 ? Math.ceil(Math.log(base / afterLoss) / Math.log(mult) - 1e-9) : Infinity;
    }
  }
  const streak = loss > 0.5 ? Math.max(1, Math.ceil(capital / loss - 1e-9)) : 0;
  return {
    base,
    capital,
    reserve,
    net: stats.net,
    mult,
    loss,
    afterLoss,
    cushion,
    hoursToBase,
    wipedInOne,
    streak,
    vsStartIfWiped: reserve - base,
  };
}

export const DEFAULT_RISK = { riskPct: 1, stopPct: 2, dailyLossPct: 3 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function riskSettings(plan) {
  const p = plan || {};
  const pick = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };
  return {
    riskPct: clamp(pick(p.riskPct, DEFAULT_RISK.riskPct), 0.1, 10),
    stopPct: clamp(pick(p.stopPct, DEFAULT_RISK.stopPct), 0.1, 50),
    dailyLossPct: clamp(pick(p.dailyLossPct, DEFAULT_RISK.dailyLossPct), 0.1, 50),
  };
}

export function riskPlan(ledger, plan) {
  const { riskPct, stopPct, dailyLossPct } = riskSettings(plan);
  const capital = Math.max(0, ledger.currentCapital || 0);
  const hasCapital = capital > 0.5;
  const riskAmount = hasCapital ? (capital * riskPct) / 100 : 0;
  const rawPosition = hasCapital ? riskAmount / (stopPct / 100) : 0;
  const capped = hasCapital && rawPosition > capital + 0.5;
  const position = Math.min(capital, rawPosition);
  const maxLoss = (position * stopPct) / 100;
  const actualRiskPct = capital > 0.5 ? (maxLoss / capital) * 100 : 0;

  const today = ledger.today;
  const dayBase = today && today.capital > 0.5 ? today.capital : capital;
  const dailyLimit = dayBase > 0.5 ? (dayBase * dailyLossPct) / 100 : 0;
  const todayLoss = today ? Math.max(0, Number(today.expense) || 0) : 0;
  const dailyRemaining = Math.max(0, dailyLimit - todayLoss);
  const stoppedToday = dailyLimit > 0.5 && todayLoss + EPS >= dailyLimit;
  const stopOutsLeft = maxLoss > 0.5 ? Math.floor((dailyRemaining + EPS) / maxLoss) : 0;

  const hourTarget = hasCapital ? capital * (ledger.mult - 1) : 0;
  const rMultiple = maxLoss > 0.5 && hourTarget > 0.5 ? hourTarget / maxLoss : 0;
  const wipeOuts = maxLoss > 0.5 ? Math.ceil(capital / maxLoss - 1e-9) : 0;

  return {
    riskPct,
    stopPct,
    dailyLossPct,
    capital,
    hasCapital,
    riskAmount,
    position,
    capped,
    maxLoss,
    actualRiskPct,
    dayBase,
    dailyLimit,
    todayLoss,
    dailyRemaining,
    stoppedToday,
    stopOutsLeft,
    hourTarget,
    rMultiple,
    wipeOuts,
  };
}

export function projectionRunway(ledger, plan, today, count = 7) {
  const { mult, hours } = planRates(plan);
  const t = ledger.today;
  let capital = t ? t.capitalAfter : Number(plan.capital) || 0;
  let cursor = today;
  const rows = [];
  const pushRow = (date, h) => {
    const growth = Math.pow(mult, h);
    const target = capital * (growth - 1);
    rows.push({ date, capital, target, end: capital * growth });
    capital *= growth;
  };

  if (t) {
    if (t.skipped) {
      cursor = addDays(today, 1);
    } else if (t.remainingHours > 0) {
      pushRow(today, t.remainingHours);
      cursor = addDays(today, 1);
    } else {
      cursor = addDays(today, 1);
    }
  }
  while (rows.length < count) {
    pushRow(cursor, hours);
    cursor = addDays(cursor, 1);
  }
  return rows;
}
