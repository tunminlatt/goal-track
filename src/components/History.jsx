import { useState } from 'react';
import { formatDateShort, weekdayShort } from '../lib/dates';
import { formatMoney, formatNum } from '../lib/format';
import { overallStats } from '../lib/goal';
import { Icon } from './ui';
import EntryList from './EntryList';

export default function History({ ledger, goal, entries, onPickDate, onRemove }) {
  const [showAll, setShowAll] = useState(false);
  const [openDate, setOpenDate] = useState(null);
  const past = ledger.days.filter((d) => !d.isToday).reverse();
  const visible = showAll ? past : past.slice(0, 7);
  const stats = overallStats(ledger);
  const entriesOn = (date) => entries.filter((e) => e.date === date).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="clock" size={17} className="title-ico" /> မှတ်တမ်း
        </h2>
        <span className="card-meta">စတင်သည့်ရက်မှ ယနေ့အထိ</span>
      </div>

      <div className="hist-summary">
        <div className="hist-stat">
          <div className="lbl">စုစုပေါင်း ရှာပြီး</div>
          <div className="v">{formatMoney(stats.income, goal.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">စုစုပေါင်း သုံးပြီး</div>
          <div className="v">{formatMoney(stats.expense, goal.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">စုစုပေါင်း အသားတင်</div>
          <div className="v">{formatMoney(stats.net, goal.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">ပျမ်းမျှ / ရက်</div>
          <div className="v">{formatMoney(stats.avg, goal.currency)}</div>
        </div>
      </div>

      {!past.length ? (
        <div className="empty">မနက်ဖြန်ကစပြီး ရှာမှုမှတ်တမ်းတွေကို ဒီနေရာမှာ ကြည့်နိုင်ပါမယ်</div>
      ) : (
        <div className="hist-list">
          {visible.map((d) => {
            const open = openDate === d.date;
            const surplus = Math.max(0, d.earned - d.required);
            return (
              <div className={`hist-row ${open ? 'open' : ''}`} key={d.date}>
                <button
                  type="button"
                  className="hist-main"
                  onClick={() => setOpenDate(open ? null : d.date)}
                  aria-expanded={open}
                >
                  <span className={`hist-dot ${d.met ? 'ok' : 'miss'}`}>
                    <Icon name={d.met ? 'check' : 'clock'} size={14} strokeWidth={2.2} />
                  </span>
                  <span className="hist-info">
                    <span className="hist-date">
                      {formatDateShort(d.date)} · {weekdayShort(d.date)}
                    </span>
                    <span className="hist-sub">
                      ရှာပြီး {formatNum(d.income)}
                      {d.expense > 0.5 ? ` · သုံးပြီး ${formatNum(d.expense)}` : ` / ${formatNum(d.required)}`}
                    </span>
                  </span>
                  <span className={`hist-pill ${d.met ? 'ok' : 'miss'}`}>
                    {d.met
                      ? surplus >= 0.5
                        ? `ပို +${formatMoney(surplus, goal.currency)}`
                        : 'ပြည့်'
                      : `လို ${formatMoney(d.shortfall, goal.currency)}`}
                  </span>
                  <Icon name="chevronDown" size={16} className="hist-chev" />
                </button>

                {open && (
                  <div className="hist-detail">
                    {d.shortfall > 0.5 && (
                      <div className="hist-carry">
                        <Icon name="info" size={13} />
                        <span>
                          ဒီရက်ရဲ့ လိုနေမှု {formatMoney(d.shortfall, goal.currency)} က နောက်ရက်ပန်းတိုင်ထဲ
                          ကူးသွားပြီး ဆက်ဖြည့်ရပါမယ်။
                        </span>
                      </div>
                    )}
                    <EntryList
                      entries={entriesOn(d.date)}
                      currency={goal.currency}
                      onRemove={onRemove}
                      emptyText="ဒီရက်အတွက် ဝင်ငွေ/ထွက်ငွေ မထည့်ထားပါ"
                    />
                    <button type="button" className="btn-ghost" onClick={() => onPickDate(d.date)}>
                      <Icon name="plus" size={13} strokeWidth={2.2} /> ဒီရက်အတွက် ဝင်ငွေ/ထွက်ငွေ ထည့်မယ်
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {past.length > 7 && (
            <button type="button" className="btn-more" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'ခေါက်ထားမယ်' : `အားလုံး ကြည့်မယ် (${past.length} ရက်)`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
