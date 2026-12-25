import { formatMoney } from '../lib/format';
import { formatRange } from '../lib/dates';
import { periodProgress } from '../lib/goal';
import { Icon } from './ui';

const ROWS = [
  { id: 'week', title: 'ဒီတစ်ပတ်' },
  { id: 'month', title: 'ဒီလ' },
  { id: 'year', title: 'ဒီနှစ်' },
];

export default function PeriodCards({ ledger, goal, today }) {
  const t = ledger.today;
  const hourlyToday = t.required / goal.hoursPerDay;

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="target" size={17} className="title-ico" /> ကာလအလိုက် တိုးတက်မှု
        </h2>
        <span className="card-meta">ဒီနေ့အထိ</span>
      </div>

      <div className="period-list">
        <div className="period-row hourly-row">
          <div className="period-head">
            <div>
              <div className="period-title">
                တစ်နာရီ ရှာရမယ်{' '}
                <span className="period-range">
                  ဒီနေ့လိုအပ်ချက် {formatMoney(t.required, goal.currency)} ÷ {goal.hoursPerDay} နာရီ
                </span>
              </div>
            </div>
            <div className="hourly-val">
              {formatMoney(hourlyToday, goal.currency)}
              <span> / နာရီ</span>
            </div>
          </div>
        </div>

        {ROWS.map((r) => {
          const st = periodProgress(ledger, goal, today, r.id);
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
                    <b>{formatMoney(st.earned, goal.currency)}</b> / {formatMoney(st.target, goal.currency)}
                  </div>
                  {st.expense > 0.5 && (
                    <div className="period-sub">
                      ရှာပြီး {formatMoney(st.income, goal.currency)} − သုံးပြီး {formatMoney(st.expense, goal.currency)}
                    </div>
                  )}
                </div>
                <div className={`period-pct ${over ? 'done' : ''}`}>{Math.round(pct)}%</div>
              </div>
              <div className="bar">
                <div className={`bar-fill ${over ? 'done' : ''}`} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
              </div>
              {st.carriedIn > 0.5 && (
                <div className="period-carry">
                  <Icon name="info" size={12} />
                  <span>မပြည့်ခဲ့တဲ့ရက်တွေရဲ့ {formatMoney(st.carriedIn, goal.currency)} ပါ ထည့်တွက်ထားတယ်</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
