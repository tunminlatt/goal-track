import { currencyOf, formatMoney, formatNum, formatSmartMoney } from '../lib/format';
import { formatDateLong, weekdayName } from '../lib/dates';
import { Icon, ProgressRing } from './ui';

export default function Hero({ ledger, plan, today }) {
  const t = ledger.today;
  const pct = t.target > 0 ? (t.earned / t.target) * 100 : 0;
  const clamped = Math.max(0, Math.min(100, pct));
  const met = t.met;
  const c = currencyOf(plan.currency);

  if (t.skipped) {
    const nextHourTarget = t.capitalAfter * (ledger.mult - 1);
    return (
      <section className="hero hero-skip">
        <div className="hero-date">
          <span className="dot" />
          <span>Today · {weekdayName(today)}, {formatDateLong(today)}</span>
        </div>

        <div className="hero-main">
          <div className="hero-info">
            <div className="hero-label">Rest day — no trade</div>
            <div className="hero-amount">
              <span className="hero-amount-num">Skipped</span>
            </div>
            <div className="hero-chips">
              <span className="hero-chip">Capital {formatMoney(t.capital, plan.currency)}</span>
              <span className="hero-chip">Next hour {formatMoney(nextHourTarget, plan.currency)}</span>
            </div>
          </div>
          <ProgressRing pct={0}>
            <span className="ring-skip">
              <Icon name="skip" size={24} strokeWidth={2.2} />
            </span>
            <span className="ring-sub">Rest</span>
          </ProgressRing>
        </div>

        <div className="hero-note">
          <Icon name="info" size={13} />
          <span>
            No target today — your capital carries over to the next trading day. Hour 1 target then:{' '}
            {formatMoney(nextHourTarget, plan.currency)}
          </span>
        </div>
      </section>
    );
  }

  if (t.capitalAfter <= 0) {
    const available = Math.max(0, ledger.withdrawn - ledger.deposited);
    const title = t.wiped
      ? 'Capital wiped out'
      : t.capitalBefore > 0
        ? 'Capital fully withdrawn'
        : 'No trading capital';
    return (
      <section className="hero hero-wipe">
        <div className="hero-date">
          <span className="dot" />
          <span>Today · {weekdayName(today)}, {formatDateLong(today)}</span>
        </div>

        <div className="hero-main">
          <div className="hero-info">
            <div className="hero-label">{title}</div>
            <div className="hero-amount">
              {!c.suffix && <span className="hero-amount-unit pre">{c.symbol}</span>}
              <span className="hero-amount-num">0</span>
              {c.suffix && <span className="hero-amount-unit">{c.symbol}</span>}
            </div>
            <div className="hero-chips">
              <span className="hero-chip">Withdrawn {formatMoney(ledger.withdrawn, plan.currency)}</span>
              <span className="hero-chip">Re-deposited {formatMoney(ledger.deposited, plan.currency)}</span>
            </div>
          </div>
          <ProgressRing pct={0}>
            <span className="ring-skip ring-wipe">
              <Icon name="restart" size={22} strokeWidth={2.2} />
            </span>
            <span className="ring-sub">0 left</span>
          </ProgressRing>
        </div>

        <div className="hero-note">
          <Icon name="info" size={13} />
          <span>
            {available > 0.5
              ? `Re-deposit to restart — ${formatMoney(available, plan.currency)} from withdrawals is ready. Hour 1 target then: ${formatMoney(available * (ledger.mult - 1), plan.currency)}.`
              : 'Add a deposit to restart trading — the next hour target grows from your new capital.'}
          </span>
        </div>
      </section>
    );
  }

  const hourNo = t.hoursLogged + 1;
  const withinPlan = hourNo <= ledger.hours;
  const label = met
    ? 'Daily target hit'
    : withinPlan
      ? `Hour ${hourNo} of ${ledger.hours} target`
      : 'Extra hour target';
  const amount = met ? t.target : t.hourly;
  const nextHourTarget = t.hourlyGoal * (ledger.mult - 1);
  const safeNow = Math.max(0, t.capitalAfter - (Number(plan.capital) || 0));

  return (
    <section className={`hero ${met ? 'hero-done' : ''}`}>
      <div className="hero-date">
        <span className="dot" />
        <span>Today · {weekdayName(today)}, {formatDateLong(today)}</span>
      </div>

      <div className="hero-main">
        <div className="hero-info">
          <div className="hero-label">{label}</div>
          <div className="hero-amount">
            {!c.suffix && <span className="hero-amount-unit pre">{c.symbol}</span>}
            <span className="hero-amount-num">{formatNum(amount)}</span>
            {c.suffix && <span className="hero-amount-unit">{c.symbol}</span>}
          </div>
          <div className="hero-chips">
            <span className="hero-chip">Capital {formatMoney(t.capitalAfter, plan.currency)}</span>
            <span className="hero-chip">Goal {formatMoney(t.hourlyGoal, plan.currency)}</span>
            <span className="hero-chip">Daily {formatMoney(t.target, plan.currency)}</span>
            {safeNow > 0.5 && (
              <span className="hero-chip hero-chip-safe">Safe to withdraw {formatSmartMoney(safeNow, plan.currency)}</span>
            )}
          </div>
        </div>
        <ProgressRing pct={pct}>
          {met ? (
            <>
              <span className="ring-check">
                <Icon name="check" size={24} strokeWidth={2.6} />
              </span>
              <span className="ring-sub">Hit</span>
            </>
          ) : (
            <>
              <span className="ring-pct">{Math.round(clamped)}%</span>
              <span className="ring-sub">Progress</span>
            </>
          )}
        </ProgressRing>
      </div>

      <div className="hero-bar">
        <div className="hero-bar-fill" style={{ width: `${clamped}%` }} />
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="stat-label">Profit</span>
          <span className="stat-val">{formatMoney(t.income, plan.currency)}</span>
        </div>
        <span className="v-divider" />
        <div className="hero-stat">
          <span className="stat-label">Loss</span>
          <span className={`stat-val ${t.expense > 0.5 ? 'amber' : ''}`}>{formatMoney(t.expense, plan.currency)}</span>
        </div>
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="stat-label">Net today</span>
          <span className="stat-val">{formatMoney(t.earned, plan.currency)}</span>
        </div>
        <span className="v-divider" />
        {met ? (
          <div className="hero-stat">
            <span className="stat-label">Surplus</span>
            <span className="stat-val lime">{t.surplus >= 0.5 ? formatMoney(t.surplus, plan.currency) : '—'}</span>
          </div>
        ) : (
          <div className="hero-stat">
            <span className="stat-label">Still needed</span>
            <span className="stat-val amber">{formatMoney(t.remaining, plan.currency)}</span>
          </div>
        )}
      </div>

      {met ? (
        <div className="hero-note">
          <Icon name="check" size={13} strokeWidth={2.4} />
          <span>Hit — tomorrow you trade with {formatMoney(t.capitalAfter, plan.currency)}</span>
        </div>
      ) : t.remainingHours > 0 ? (
        <div className="hero-note">
          <Icon name="info" size={13} />
          <span>
            Hit this hour → next hour trades with {formatMoney(t.hourlyGoal, plan.currency)} · target{' '}
            {formatMoney(nextHourTarget, plan.currency)}
          </span>
        </div>
      ) : (
        <div className="hero-note">
          <Icon name="info" size={13} />
          <span>Tomorrow's capital: {formatMoney(t.capitalAfter, plan.currency)} — today's net rolls into it</span>
        </div>
      )}
    </section>
  );
}
