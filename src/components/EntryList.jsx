import { formatMoney } from '../lib/format';
import { Icon } from './ui';

function timeOf(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function EntryList({ entries, currency, onRemove, emptyText = 'No entries yet' }) {
  if (!entries.length) return <div className="empty">{emptyText}</div>;
  return (
    <div className="entries">
      {entries.map((e) => {
        const exp = e.type === 'expense';
        return (
          <div className={`entry ${exp ? 'exp' : ''}`} key={e.id}>
            <span className={`entry-ico ${exp ? 'exp' : ''}`}>
              <Icon name={exp ? 'minus' : 'plus'} size={14} strokeWidth={2.4} />
            </span>
            <div className="entry-main">
              <div className="entry-note">{e.note || (exp ? 'Loss' : 'Profit')}</div>
              <div className="entry-time">{timeOf(e.createdAt)}</div>
            </div>
            <span className={`entry-amt ${exp ? 'exp' : ''}`}>
              {exp ? '−' : '+'}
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
