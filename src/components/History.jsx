import { useState } from 'react';
import { formatDateShort, weekdayShort } from '../lib/dates';
import { formatMoney, formatNum } from '../lib/format';
import { overallStats } from '../lib/plan';
import { Icon } from './ui';
import EntryList from './EntryList';

export default function History({ ledger, plan, entries, onPickDate, onRemove, onToggleSkip }) {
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
          <Icon name="clock" size={17} className="title-ico" /> History
        </h2>
        <span className="card-meta">
          Since {formatDateShort(plan.startDate)} · {stats.growthPct >= 0 ? '+' : ''}
          {Math.round(stats.growthPct)}%
        </span>
      </div>

      <div className="hist-summary">
        <div className="hist-stat">
          <div className="lbl">Total profit</div>
          <div className="v">{formatMoney(stats.income, plan.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">Total loss</div>
          <div className="v">{formatMoney(stats.expense, plan.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">Net profit</div>
          <div className="v">{formatMoney(stats.net, plan.currency)}</div>
        </div>
        <div className="hist-stat">
          <div className="lbl">Current capital</div>
          <div className="v">{formatMoney(stats.capital, plan.currency)}</div>
        </div>
      </div>

      {!past.length ? (
        <div className="empty">Past days will show up here starting tomorrow.</div>
      ) : (
        <div className="hist-list">
          {visible.map((d) => {
            const open = openDate === d.date;
            return (
              <div className={`hist-row ${open ? 'open' : ''}`} key={d.date}>
                <button
                  type="button"
                  className="hist-main"
                  onClick={() => setOpenDate(open ? null : d.date)}
                  aria-expanded={open}
                >
                  <span className={`hist-dot ${d.skipped ? 'skip' : d.met ? 'ok' : 'miss'}`}>
                    <Icon name={d.skipped ? 'skip' : d.met ? 'check' : 'clock'} size={14} strokeWidth={2.2} />
                  </span>
                  <span className="hist-info">
                    <span className="hist-date">
                      {formatDateShort(d.date)} · {weekdayShort(d.date)}
                    </span>
                    <span className="hist-sub">
                      {d.skipped
                        ? 'Rest day — capital carried over'
                        : d.expense > 0.5
                          ? `Profit ${formatNum(d.income)} − Loss ${formatNum(d.expense)}`
                          : `Net ${formatNum(d.earned)} / ${formatNum(d.target)}`}
                    </span>
                  </span>
                  <span className={`hist-pill ${d.skipped ? 'skip' : d.met ? 'ok' : 'miss'}`}>
                    {d.skipped
                      ? 'Skipped'
                      : d.met
                        ? d.surplus >= 0.5
                          ? `Hit +${formatMoney(d.surplus, plan.currency)}`
                          : 'Hit'
                        : `Short ${formatMoney(d.shortfall, plan.currency)}`}
                  </span>
                  <Icon name="chevronDown" size={16} className="hist-chev" />
                </button>

                {open && (
                  <div className="hist-detail">
                    <div className="hist-flow">
                      <Icon name={d.skipped ? 'skip' : 'trend'} size={13} />
                      <span>
                        {d.skipped ? (
                          <>Skipped — capital {formatMoney(d.capital, plan.currency)} carried over</>
                        ) : (
                          <>
                            Capital {formatMoney(d.capital, plan.currency)} → {formatMoney(d.capitalAfter, plan.currency)} (
                            {d.growthPct >= 0 ? '+' : ''}
                            {Number(d.growthPct.toFixed(1))}%)
                          </>
                        )}
                      </span>
                    </div>
                    <EntryList
                      entries={entriesOn(d.date)}
                      currency={plan.currency}
                      onRemove={onRemove}
                      emptyText={d.skipped ? 'No saved entries — rest day' : 'No entries for this day'}
                    />
                    {d.skipped ? (
                      <button type="button" className="btn-ghost" onClick={() => onToggleSkip(d.date)}>
                        <Icon name="skip" size={13} strokeWidth={2} /> Unskip this day
                      </button>
                    ) : (
                      <button type="button" className="btn-ghost" onClick={() => onPickDate(d.date)}>
                        <Icon name="plus" size={13} strokeWidth={2.2} /> Add entry for this day
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {past.length > 7 && (
            <button type="button" className="btn-more" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Show less' : `Show all (${past.length} days)`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
