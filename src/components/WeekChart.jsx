import { addDays, formatDateShort, parseKey, weekdayShort } from '../lib/dates';
import { formatCompact, formatMoney } from '../lib/format';
import { Icon } from './ui';

export default function WeekChart({ ledger, plan, today, onPickDate }) {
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
          <Icon name="calendar" size={17} className="title-ico" /> Last 7 days
        </h2>
        <div className="legend">
          <span>
            <i className="dot ok" />
            Hit
          </span>
          <span>
            <i className="dot miss" />
            Missed
          </span>
          <span>
            <i className="dot skip" />
            Skipped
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
          const pct = row.target > 0 ? Math.min(100, Math.max(0, (row.earned / row.target) * 100)) : 0;
          const neutral = row.skipped || row.idle || row.funded;
          let tip;
          if (row.skipped) {
            tip = `${formatDateShort(col.date)} · Skipped — capital carried over`;
          } else if (row.idle) {
            tip = `${formatDateShort(col.date)} · No capital — deposit to restart`;
          } else if (row.funded) {
            tip = `${formatDateShort(col.date)} · Deposited ${formatMoney(row.deposited, plan.currency)} — trading restarts`;
          } else if (row.expense > 0.5) {
            tip = `${formatDateShort(col.date)} · Profit ${formatMoney(row.income, plan.currency)} · Loss ${formatMoney(row.expense, plan.currency)} · Net ${formatMoney(row.earned, plan.currency)} / ${formatMoney(row.target, plan.currency)}${row.wiped ? ' · Wiped out' : ''}`;
          } else {
            tip = `${formatDateShort(col.date)} · ${formatMoney(row.earned, plan.currency)} / ${formatMoney(row.target, plan.currency)}`;
          }
          return (
            <button
              type="button"
              key={col.date}
              className={`chart-col ${neutral ? 'skip' : row.met ? 'ok' : 'miss'} ${col.isToday ? 'is-today' : ''}`}
              onClick={() => onPickDate(col.date)}
              title={tip}
            >
              <span className="chart-val">{!neutral && row.earned > 0 ? formatCompact(row.earned) : ''}</span>
              <span className="chart-track">
                {!neutral && (
                  <span className={`chart-fill ${row.met ? 'ok' : 'miss'}`} style={{ height: `${pct}%` }} />
                )}
              </span>
              <span className="chart-day">{col.isToday ? 'Today' : weekdayShort(col.date)}</span>
              <span className="chart-date">{col.day}</span>
            </button>
          );
        })}
      </div>

      <div className="chart-hint">
        Bar height compares each day's net against that day's compounded target · Tap a day to add an entry
      </div>
    </section>
  );
}
