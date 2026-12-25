import { formatMoney } from '../lib/format';
import { Icon } from './ui';

function timeOf(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function EntryList({ entries, currency, onRemove, emptyText = 'မထည့်ရသေးပါ' }) {
  if (!entries.length) return <div className="empty">{emptyText}</div>;
  return (
    <div className="entries">
      {entries.map((e) => (
        <div className="entry" key={e.id}>
          <span className="entry-ico">
            <Icon name="plus" size={14} strokeWidth={2.4} />
          </span>
          <div className="entry-main">
            <div className="entry-note">{e.note || 'ဝင်ငွေ'}</div>
            <div className="entry-time">{timeOf(e.createdAt)}</div>
          </div>
          <span className="entry-amt">+{formatMoney(e.amount, currency)}</span>
          <button type="button" className="entry-del" aria-label="ဖျက်မယ်" onClick={() => onRemove(e.id)}>
            <Icon name="x" size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
