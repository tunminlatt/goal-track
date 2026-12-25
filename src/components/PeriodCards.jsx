import { formatMoney, formatRate } from '../lib/format';
import { formatRange } from '../lib/dates';
import { periodProgress } from '../lib/plan';
import { Icon } from './ui';

const ROWS = [
  { id: 'week', title: 'This week' },
  { id: 'month', title: 'This month' },
  { id: 'year', title: 'This year' },
];

export default function PeriodCards({ ledger, plan, today }) {
  const t = ledger.today;

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="target" size={17} className="title-ico" /> Progress by period
        </h2>
        <span className="card-meta">So far</span>
      </div>

      <div className="period-list">
        <div className="period-row hourly-row">
          <div className="period-head">
            <div>
              <div className="period-title">
                {t.skipped ? 'Next hour target' : `Hour ${t.hoursLogged + 1} target`}{' '}
                <span className="period-range">
                  Capital {formatMoney(t.capitalAfter, plan.currency)} × {formatRate(ledger.mult)}×
                </span>
              </div>
            </div>
            <div className="hourly-val">
              {formatMoney(t.hourly, plan.currency)}
              <span> / hr</span>
            </div>
          </div>
        </div>

        {ROWS.map((r) => {
          const st = periodProgress(ledger, plan, today, r.id);
          const pct = st.pct;
          const over = pct >= 100;
          return (
            <div className="period-row" key={r.id}>
              <div className="period-head">
                <div>
                  <div className="period-title">
                    {r.title} <span className="period-range">{formatRange(st.start, st.end)}</span>
                  </div>
                  <div className="period-amounts">
                    <b>{formatMoney(st.earned, plan.currency)}</b> / {formatMoney(st.target, plan.currency)}
                  </div>
                  {st.expense > 0.5 && (
                    <div className="period-sub">
                      Profit {formatMoney(st.income, plan.currency)} − Loss {formatMoney(st.expense, plan.currency)}
                    </div>
                  )}
                </div>
                <div className={`period-pct ${over ? 'done' : ''}`}>{Math.round(pct)}%</div>
              </div>
              <div className="bar">
                <div className={`bar-fill ${over ? 'done' : ''}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
