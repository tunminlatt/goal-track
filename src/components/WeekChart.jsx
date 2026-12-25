import { addDays, formatDateShort, parseKey, weekdayShort } from '../lib/dates';
import { formatCompact, formatMoney } from '../lib/format';
import { Icon } from './ui';

export default function WeekChart({ ledger, goal, today, onPickDate }) {
  const dayMap = new Map(ledger.days.map((d) => [d.date, d]));
  const cols = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(today, -i);
    cols.push({ date, row: dayMap.get(date), day: parseKey(date).getDate(), isToday: date === today });
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="calendar" size={17} className="title-ico" /> နောက်ဆုံး ၇ ရက်
        </h2>
        <div className="legend">
          <span>
            <i className="dot ok" />
            ပြည့်
          </span>
          <span>
            <i className="dot miss" />
            မပြည့်
          </span>
        </div>
      </div>

      <div className="chart">
        {cols.map((col) => {
          const { row } = col;
          if (!row) {
            return (
              <div className="chart-col is-before" key={col.date}>
                <span className="chart-val" />
                <span className="chart-track" />
                <span className="chart-day">{weekdayShort(col.date)}</span>
                <span className="chart-date">{col.day}</span>
              </div>
            );
          }
          const pct = row.required > 0 ? Math.min(100, Math.max(0, (row.earned / row.required) * 100)) : 0;
          const tip =
            row.expense > 0.5
              ? `${formatDateShort(col.date)} · ရှာပြီး ${formatMoney(row.income, goal.currency)} · သုံးပြီး ${formatMoney(row.expense, goal.currency)} · အသားတင် ${formatMoney(row.earned, goal.currency)} / ${formatMoney(row.required, goal.currency)}`
              : `${formatDateShort(col.date)} · ${formatMoney(row.earned, goal.currency)} / ${formatMoney(row.required, goal.currency)}`;
          return (
            <button
              type="button"
              key={col.date}
              className={`chart-col ${row.met ? 'ok' : 'miss'} ${col.isToday ? 'is-today' : ''}`}
              onClick={() => onPickDate(col.date)}
              title={tip}
            >
              <span className="chart-val">{row.earned > 0 ? formatCompact(row.earned) : ''}</span>
              <span className="chart-track">
                <span className={`chart-fill ${row.met ? 'ok' : 'miss'}`} style={{ height: `${pct}%` }} />
              </span>
              <span className="chart-day">{col.isToday ? 'ဒီနေ့' : weekdayShort(col.date)}</span>
              <span className="chart-date">{col.day}</span>
            </button>
          );
        })}
      </div>

      <div className="chart-hint">ဘားအမြင့်က ထိုရက်ရဲ့ အသားတင်ငွေကို လိုအပ်ချက်နဲ့ နှိုင်းယှဉ်ပြထားတာပါ · ရက်ကိုနှိပ်ပြီး ဝင်ငွေ/ထွက်ငွေ ထည့်နိုင်တယ်</div>
    </section>
  );
}
