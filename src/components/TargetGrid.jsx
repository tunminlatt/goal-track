import { Money } from './ui';

const ITEMS = [
  { key: 'hourly', label: 'တစ်နာရီ' },
  { key: 'daily', label: 'တစ်နေ့' },
  { key: 'weekly', label: 'တစ်ပတ်' },
  { key: 'monthly', label: 'တစ်လ' },
  { key: 'yearly', label: 'တစ်နှစ်' },
];

export default function TargetGrid({ targets, currency, hoursPerDay }) {
  return (
    <div className="target-grid">
      {ITEMS.map((it) => (
        <div className="tile" key={it.key}>
          <div className="tile-label">{it.label}</div>
          <div className="tile-val">
            <Money value={targets[it.key]} currency={currency} />
          </div>
        </div>
      ))}
      <div className="tile">
        <div className="tile-label">အလုပ်ချိန်</div>
        <div className="tile-val">
          <span className="num">{hoursPerDay}</span>
          <span className="unit">နာရီ/နေ့</span>
        </div>
      </div>
    </div>
  );
}
