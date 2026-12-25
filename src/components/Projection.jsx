import { addDays, formatDateShort, weekdayShort } from '../lib/dates';
import { formatRate, formatSmartMoney } from '../lib/format';
import { projectionFrom, projectionRunway } from '../lib/plan';
import { Icon } from './ui';
import TargetGrid from './TargetGrid';

export default function Projection({ ledger, plan, today }) {
  const t = ledger.today;
  const targets = projectionFrom(t.capital, plan);
  const runway = projectionRunway(ledger, plan, today, 7);
  const tomorrow = addDays(today, 1);
  const dayLabel = (date) => (date === today ? 'Today' : date === tomorrow ? 'Tomorrow' : weekdayShort(date));

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="trend" size={17} className="title-ico" /> Compounding projection
        </h2>
        <span className="card-meta">
          {formatRate(ledger.rate)}%/hr · {ledger.hours} hrs/day
        </span>
      </div>

      <TargetGrid targets={targets} currency={plan.currency} />

      <div className="proj-table">
        <div className="proj-head">
          <span>Next 7 days</span>
          <span className="proj-cap">Capital</span>
          <span className="proj-tgt">Target</span>
        </div>
        {runway.map((row) => (
          <div className={`proj-row ${row.date === today ? 'is-today' : ''}`} key={row.date}>
            <span className="proj-day">
              <b>{dayLabel(row.date)}</b>
              <span>{formatDateShort(row.date)}</span>
            </span>
            <span className="proj-cap">{formatSmartMoney(row.capital, plan.currency)}</span>
            <span className="proj-tgt">+{formatSmartMoney(row.target, plan.currency)}</span>
          </div>
        ))}
      </div>

      <p className="grid-note">
        If you hit target every day, each day's profit is added to the next day's capital — so tomorrow's hourly and
        daily targets grow with it.
      </p>
    </section>
  );
}
