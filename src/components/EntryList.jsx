import { formatMoney } from '../lib/format';
import { Icon } from './ui';

function timeOf(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const META = {
  income: { cls: '', icon: 'plus', sign: '+', label: 'Profit' },
  expense: { cls: 'exp', icon: 'minus', sign: '−', label: 'Loss' },
  withdraw: { cls: 'wd', icon: 'arrowUp', sign: '−', label: 'Withdrawal' },
  deposit: { cls: 'dep', icon: 'arrowDown', sign: '+', label: 'Deposit' },
};

export default function EntryList({ entries, currency, onRemove, emptyText = 'No entries yet' }) {
  if (!entries.length) return <div className="empty">{emptyText}</div>;
  return (
    <div className="entries">
      {entries.map((e) => {
        const meta = META[e.type] || META.income;
        return (
          <div className={`entry ${meta.cls}`} key={e.id}>
            <span className={`entry-ico ${meta.cls}`}>
              <Icon name={meta.icon} size={14} strokeWidth={2.4} />
            </span>
            <div className="entry-main">
              <div className="entry-note">{e.note || meta.label}</div>
              <div className="entry-time">{timeOf(e.createdAt)}</div>
            </div>
            <span className={`entry-amt ${meta.cls}`}>
              {meta.sign}
              {formatMoney(e.amount, currency)}
            </span>
            <button type="button" className="entry-del" aria-label="Delete entry" onClick={() => onRemove(e.id)}>
              <Icon name="x" size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
