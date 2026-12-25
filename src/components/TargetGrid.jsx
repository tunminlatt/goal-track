import { Money } from './ui';
import { currencyOf, formatCompact, formatRate } from '../lib/format';

const ITEMS = [
  { key: 'hourly', label: 'Per hour', compact: false },
  { key: 'daily', label: 'Per day', compact: false },
  { key: 'week', label: 'After 1 week', compact: true },
  { key: 'month', label: 'After 1 month', compact: true },
  { key: 'year', label: 'After 1 year', compact: true },
];

export default function TargetGrid({ targets, currency }) {
  const c = currencyOf(currency);
  return (
    <div className="target-grid">
      {ITEMS.map((it) => {
        const value = targets[it.key];
        return (
          <div className="tile" key={it.key}>
            <div className="tile-label">{it.label}</div>
            <div className="tile-val">
              {it.compact ? (
                <span className="money">
                  {!c.suffix && <span className="unit pre">{c.symbol}</span>}
                  <span className="num">{formatCompact(value)}</span>
                  {c.suffix && <span className="unit">{c.symbol}</span>}
                </span>
              ) : (
                <Money value={value} currency={currency} />
              )}
            </div>
          </div>
        );
      })}
      <div className="tile">
        <div className="tile-label">Daily growth</div>
        <div className="tile-val">
          <span className="money">
            <span className="num">{formatRate(targets.dailyRatePct)}%</span>
            <span className="unit">/ day</span>
          </span>
        </div>
      </div>
    </div>
  );
}
