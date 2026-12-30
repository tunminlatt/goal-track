import { describe, it, expect } from 'vitest';
import {
  DEFAULT_PLAN,
  planRates,
  projectionFrom,
  computeLedger,
  periodProgress,
  overallStats,
  safeWithdrawAdvice,
  lossCheck,
  riskSettings,
  riskPlan,
  DEFAULT_RISK,
  projectionRunway,
} from './src/lib/plan';
import { todayKey, addDays } from './src/lib/dates';

const basePlan = {
  capital: 100000,
  hourlyRate: 1.3,
  hoursPerDay: 8,
  currency: 'MMK',
  startDate: todayKey(),
};

describe('planRates', () => {
  it('computes multiplier, hours, growth and daily rate', () => {
    const { mult, hours, g, dailyRatePct } = planRates({ capital: 100000, hourlyRate: 1.3, hoursPerDay: 8 });
    expect(mult).toBe(1.3);
    expect(hours).toBe(8);
    expect(g).toBe(Math.pow(1.3, 8));
    expect(dailyRatePct).toBe((g - 1) * 100);
  });

  it('clamps multiplier to at least 1', () => {
    const { mult } = planRates({ capital: 100000, hourlyRate: 0, hoursPerDay: 8 });
    expect(mult).toBe(1);
  });

  it('defaults hours to 8', () => {
    const { hours } = planRates({ capital: 100000, hourlyRate: 1.3 });
    expect(hours).toBe(8);
  });
});

describe('projectionFrom', () => {
  it('computes hourly, daily, week, month, year projections', () => {
    const plan = { capital: 100000, hourlyRate: 1.1, hoursPerDay: 8, currency: 'MMK' };
    const proj = projectionFrom(100000, plan);
    expect(proj.hourly).toBe(100000 * (1.1 - 1));
    expect(proj.daily).toBe(100000 * (Math.pow(1.1, 8) - 1));
    expect(proj.week).toBe(100000 * Math.pow(1.1, 8 * 7));
    expect(proj.month).toBe(100000 * Math.pow(1.1, 8 * 30));
    expect(proj.year).toBe(100000 * Math.pow(1.1, 8 * 365));
  });
});

describe('computeLedger', () => {
  it('returns ledger with current capital equal to start capital when no entries', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const ledger = computeLedger(plan, [], today, []);
    expect(ledger.currentCapital).toBe(100000);
    expect(ledger.days.length).toBe(1);
    expect(ledger.today.met).toBe(false);
    expect(ledger.today.skipped).toBe(false);
  });

  it('applies income to capital', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const entries = [{ id: '1', date: today, amount: 40000, note: 'profit', type: 'income', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    expect(ledger.currentCapital).toBe(140000);
    expect(ledger.today.earned).toBe(40000);
  });

  it('marks target not met when income below daily target', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const entries = [{ id: '1', date: today, amount: 10000, note: 'small profit', type: 'income', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    expect(ledger.today.met).toBe(false);
    expect(ledger.today.remaining).toBeGreaterThan(0);
  });

  it('skips a day and carries capital over unchanged', () => {
    const today = todayKey();
    const yesterday = addDays(today, -1);
    const plan = { ...basePlan, startDate: yesterday };
    const entries = [{ id: '1', date: yesterday, amount: 50000, note: 'profit', type: 'income', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, [yesterday]);
    const skippedDay = ledger.days.find(d => d.date === yesterday);
    expect(skippedDay.skipped).toBe(true);
    expect(skippedDay.capitalAfter).toBe(100000);
    expect(skippedDay.target).toBe(0);
  });

  it('applies expense and withdraw correctly', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const entries = [
      { id: '1', date: today, amount: 50000, note: 'profit', type: 'income', createdAt: new Date().toISOString() },
      { id: '2', date: today, amount: 10000, note: 'loss', type: 'expense', createdAt: new Date().toISOString() },
      { id: '3', date: today, amount: 5000, note: 'withdraw', type: 'withdraw', createdAt: new Date().toISOString() },
    ];
    const ledger = computeLedger(plan, entries, today, []);
    expect(ledger.today.income).toBe(50000);
    expect(ledger.today.expense).toBe(10000);
    expect(ledger.today.withdrawn).toBe(5000);
    expect(ledger.today.earned).toBe(40000);
    expect(ledger.withdrawn).toBe(5000);
  });

  it('applies deposit to capital', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today, capital: 0 };
    const entries = [{ id: '1', date: today, amount: 100000, note: 'redeposit', type: 'deposit', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    expect(ledger.currentCapital).toBe(100000);
    expect(ledger.deposited).toBe(100000);
  });
});

describe('overallStats', () => {
  it('computes stats correctly', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const entries = [
      { id: '1', date: today, amount: 40000, note: 'profit', type: 'income', createdAt: new Date().toISOString() },
      { id: '2', date: today, amount: 5000, note: 'withdraw', type: 'withdraw', createdAt: new Date().toISOString() },
    ];
    const ledger = computeLedger(plan, entries, today, []);
    const stats = overallStats(ledger);
    expect(stats.income).toBe(40000);
    expect(stats.withdrawn).toBe(5000);
    expect(stats.available).toBe(5000);
    expect(stats.capital).toBe(135000);
    expect(stats.hitDays).toBe(0);
  });
});

describe('safeWithdrawAdvice', () => {
  it('returns safe amount above base', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today, capital: 100000 };
    const entries = [{ id: '1', date: today, amount: 40000, note: 'profit', type: 'income', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    const advice = safeWithdrawAdvice(ledger, plan);
    expect(advice.base).toBe(100000);
    expect(advice.capital).toBe(140000);
    expect(advice.safe).toBe(40000);
    expect(advice.fullyRecovered).toBe(false);
  });

  it('reports fully recovered when withdrawn >= base', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today, capital: 100000 };
    const entries = [{ id: '1', date: today, amount: 100000, note: 'withdraw', type: 'withdraw', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    const advice = safeWithdrawAdvice(ledger, plan);
    expect(advice.fullyRecovered).toBe(true);
  });
});

describe('lossCheck', () => {
  it('computes loss and after-loss capital', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today, capital: 100000 };
    const entries = [{ id: '1', date: today, amount: 40000, note: 'profit', type: 'income', createdAt: new Date().toISOString() }];
    const ledger = computeLedger(plan, entries, today, []);
    const check = lossCheck(ledger, plan);
    expect(check.capital).toBe(140000);
    expect(check.loss).toBe(140000 * (1.3 - 1));
    expect(check.afterLoss).toBe(140000 - check.loss);
  });
});

describe('riskSettings', () => {
  it('falls back to defaults when fields are missing', () => {
    expect(riskSettings({})).toEqual(DEFAULT_RISK);
    expect(riskSettings({ riskPct: 0, stopPct: -1, dailyLossPct: '' })).toEqual(DEFAULT_RISK);
  });

  it('clamps extreme values into safe ranges', () => {
    const s = riskSettings({ riskPct: 99, stopPct: 0.01, dailyLossPct: 500 });
    expect(s.riskPct).toBe(10);
    expect(s.stopPct).toBe(0.1);
    expect(s.dailyLossPct).toBe(50);
  });
});

describe('riskPlan', () => {
  const makeLedger = (plan, entries = []) => {
    const today = todayKey();
    const p = { ...basePlan, startDate: today, ...plan };
    return { ledger: computeLedger(p, entries, today, []), plan: p, today };
  };

  it('sizes the position so a stop-out loses the risk amount', () => {
    const { ledger, plan } = makeLedger({ riskPct: 1, stopPct: 2, dailyLossPct: 3 });
    const rk = riskPlan(ledger, plan);
    expect(rk.riskAmount).toBe(1000);
    expect(rk.position).toBe(50000);
    expect(rk.maxLoss).toBe(1000);
    expect(rk.capped).toBe(false);
    expect(rk.dailyLimit).toBe(3000);
    expect(rk.stopOutsLeft).toBe(3);
    expect(rk.rMultiple).toBeCloseTo(30, 6);
  });

  it('uses the hourly multiplier to compare the hour target with risk', () => {
    const { ledger, plan } = makeLedger({ hourlyRate: 1.1, riskPct: 2, stopPct: 5, dailyLossPct: 5 });
    const rk = riskPlan(ledger, plan);
    expect(rk.riskAmount).toBe(2000);
    expect(rk.position).toBeCloseTo(40000, 6);
    expect(rk.hourTarget).toBeCloseTo(10000, 6);
    expect(rk.rMultiple).toBeCloseTo(5, 6);
  });

  it('caps the position at capital when there is no leverage', () => {
    const { ledger, plan } = makeLedger({ riskPct: 3, stopPct: 1, dailyLossPct: 3 });
    const rk = riskPlan(ledger, plan);
    expect(rk.capped).toBe(true);
    expect(rk.position).toBe(100000);
    expect(rk.maxLoss).toBe(1000);
  });

  it('flags a stop-trading day once today’s losses reach the daily limit', () => {
    const today = todayKey();
    const loss = (amount) => ({ id: 'e', date: today, amount, note: 'loss', type: 'expense', createdAt: new Date().toISOString() });
    const partial = makeLedger({ riskPct: 1, stopPct: 2, dailyLossPct: 3 }, [loss(2500)]);
    const rk1 = riskPlan(partial.ledger, partial.plan);
    expect(rk1.todayLoss).toBe(2500);
    expect(rk1.dailyRemaining).toBe(500);
    expect(rk1.stoppedToday).toBe(false);
    expect(rk1.stopOutsLeft).toBe(0);

    const full = makeLedger({ riskPct: 1, stopPct: 2, dailyLossPct: 3 }, [loss(3000)]);
    const rk2 = riskPlan(full.ledger, full.plan);
    expect(rk2.stoppedToday).toBe(true);
    expect(rk2.dailyRemaining).toBe(0);
  });

  it('handles a wiped-out account with no capital', () => {
    const today = todayKey();
    const entries = [{ id: 'e', date: today, amount: 100000, note: 'wipe', type: 'expense', createdAt: new Date().toISOString() }];
    const { ledger, plan } = makeLedger({ riskPct: 1, stopPct: 2, dailyLossPct: 3 }, entries);
    const rk = riskPlan(ledger, plan);
    expect(rk.hasCapital).toBe(false);
    expect(rk.position).toBe(0);
    expect(rk.maxLoss).toBe(0);
    expect(rk.rMultiple).toBe(0);
  });
});

describe('projectionRunway', () => {
  it('generates runway rows starting from today', () => {
    const today = todayKey();
    const plan = { ...basePlan, startDate: today };
    const ledger = computeLedger(plan, [], today, []);
    const rows = projectionRunway(ledger, plan, today, 3);
    expect(rows.length).toBe(3);
    expect(rows[0].capital).toBe(100000);
    expect(rows[0].end).toBe(100000 * Math.pow(1.3, 8));
  });
});
