import { currencyOf, formatMoney, formatNum } from '../lib/format';
import { formatDateLong, weekdayName } from '../lib/dates';
import { Icon, ProgressRing } from './ui';

export default function Hero({ ledger, plan, today }) {
  const t = ledger.today;
  const pct = t.target > 0 ? (t.earned / t.target) * 100 : 0;
  const clamped = Math.max(0, Math.min(100, pct));
  const met = t.met;
  const c = currencyOf(plan.currency);

  if (t.skipped) {
    const nextTarget = ((t.capitalAfter * ledger.rate) / 100) * ledger.hours;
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
              <span className="hero-chip">Next target {formatMoney(nextTarget, plan.currency)}</span>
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
            No target today — your capital carries over to the next trading day. Target then:{' '}
            {formatMoney(nextTarget, plan.currency)}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className={`hero ${met ? 'hero-done' : ''}`}>
      <div className="hero-date">
        <span className="dot" />
        <span>Today · {weekdayName(today)}, {formatDateLong(today)}</span>
      </div>

      <div className="hero-main">
        <div className="hero-info">
          <div className="hero-label">{met ? 'Daily target hit' : "Today's target"}</div>
          <div className="hero-amount">
            {!c.suffix && <span className="hero-amount-unit pre">{c.symbol}</span>}
            <span className="hero-amount-num">{formatNum(t.target)}</span>
            {c.suffix && <span className="hero-amount-unit">{c.symbol}</span>}
          </div>
          <div className="hero-chips">
            <span className="hero-chip">Capital {formatMoney(t.capital, plan.currency)}</span>
            <span className="hero-chip">Hourly {formatMoney(t.hourly, plan.currency)}</span>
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
      ) : (
        <div className="hero-note">
          <Icon name="info" size={13} />
          <span>Tomorrow's capital: {formatMoney(t.capitalAfter, plan.currency)} — today's net rolls into it</span>
        </div>
      )}
    </section>
  );
}
