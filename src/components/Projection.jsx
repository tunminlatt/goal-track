import { addDays, formatDateShort, parseKey, weekdayShort } from '../lib/dates';
import { formatCompact, formatRate, formatSmartMoney } from '../lib/format';
import { projectionFrom, projectionRunway } from '../lib/plan';
import { Icon } from './ui';
import TargetGrid from './TargetGrid';

export default function Projection({ ledger, plan, today }) {
  const t = ledger.today;
  const targets = projectionFrom(t.capitalAfter, plan);
  const runway = projectionRunway(ledger, plan, today, 7);
  const tomorrow = addDays(today, 1);
  const dayLabel = (date) => (date === today ? 'Today' : date === tomorrow ? 'Tomorrow' : weekdayShort(date));

  const logOf = (v) => (Number.isFinite(v) ? Math.log10(Math.max(1, v)) : 308);
  const logs = runway.map((r) => logOf(r.end));
  const minLog = Math.min(...logs);
  const maxLog = Math.max(...logs);
  const span = maxLog - minLog;

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="trend" size={17} className="title-ico" /> Compounding projection
        </h2>
        <span className="card-meta">
          ×{formatRate(ledger.mult)}/hr · {ledger.hours} hrs/day
        </span>
      </div>

      <TargetGrid targets={targets} currency={plan.currency} />

      {t.capitalAfter > 0 ? (
        <>
          <div className="dayby-head">
            <span className="dayby-title">Day by day</span>
            <span className="dayby-meta">×{formatRate(ledger.g)} per day if every hour hits</span>
          </div>

          <div className="dayby-chart" aria-hidden="true">
            {runway.map((row, i) => {
              const h = span > 0 ? 22 + ((logs[i] - minLog) / span) * 78 : 60;
              return (
                <div className={`dayby-col ${row.date === today ? 'is-today' : ''}`} key={row.date}>
                  <span className="dayby-val">{formatCompact(row.end)}</span>
                  <span className="dayby-track">
                    <span className="dayby-fill" style={{ height: `${h}%` }} />
                  </span>
                  <span className="dayby-day">Day {i + 1}</span>
                  <span className="dayby-date">{parseKey(row.date).getDate()}</span>
                </div>
              );
            })}
          </div>

          <div className="dayby-list">
            {runway.map((row, i) => (
              <div className={`dayby-row ${row.date === today ? 'is-today' : ''}`} key={row.date}>
                <span className="dayby-name">
                  <b>Day {i + 1}</b>
                  <span>
                    {dayLabel(row.date)} · {formatDateShort(row.date)}
                  </span>
                </span>
                <span className="dayby-gain">+{formatSmartMoney(row.target, plan.currency)}</span>
                <span className="dayby-flow">
                  {formatSmartMoney(row.capital, plan.currency)} <i>→</i> <b>{formatSmartMoney(row.end, plan.currency)}</b>
                </span>
              </div>
            ))}
          </div>

          <p className="grid-note">
            Day 1 starts from today's capital. Hit every hour's target and each day's profit (green) rolls into the next
            day — so the capital grows a little more every day (bar height is log-scaled so every day stays visible).
          </p>
        </>
      ) : (
        <div className="proj-empty">
          <span className="proj-empty-ico">
            <Icon name="wallet" size={16} />
          </span>
          <div className="proj-empty-text">
            <b>Capital is 0</b>
            <span>Add a deposit to restart compounding — the day-by-day projection grows from your new balance.</span>
          </div>
        </div>
      )}
    </section>
  );
}
