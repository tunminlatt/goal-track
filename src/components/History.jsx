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
            const status = d.skipped
              ? 'skip'
              : d.idle
                ? 'idle'
                : d.wiped
                  ? 'wipe'
                  : d.funded
                    ? 'funded'
                    : d.met
                      ? 'ok'
                      : 'miss';
            const dotCls = status === 'idle' ? 'skip' : status === 'funded' ? 'funded' : status;
            const dotIcon =
              status === 'wipe'
                ? 'x'
                : status === 'funded'
                  ? 'arrowDown'
                  : status === 'ok'
                    ? 'check'
                    : status === 'miss'
                      ? 'clock'
                      : status === 'idle'
                        ? 'wallet'
                        : 'skip';
            const pillCls = status === 'ok' ? 'ok' : status === 'miss' ? 'miss' : status === 'wipe' ? 'wipe' : status === 'funded' ? 'funded' : 'skip';
            const pillText = d.skipped
              ? 'Skipped'
              : d.idle
                ? 'No capital'
                : d.wiped
                  ? 'Wiped out'
                  : d.funded
                    ? 'Funded'
                    : d.met
                      ? d.surplus >= 0.5
                        ? `Hit +${formatMoney(d.surplus, plan.currency)}`
                        : 'Hit'
                      : `Short ${formatMoney(d.shortfall, plan.currency)}`;
            let sub;
            if (d.skipped) sub = 'Rest day — capital carried over';
            else if (d.idle) sub = 'No capital — deposit to restart';
            else if (d.wiped) sub = 'Capital wiped out — deposit to restart';
            else if (d.funded) {
              sub =
                d.withdrawn > 0.5
                  ? `Deposited ${formatNum(d.deposited)} · Withdrew ${formatNum(d.withdrawn)}`
                  : `Deposited ${formatNum(d.deposited)} — trading restarts`;
            } else {
              const parts = [
                d.expense > 0.5
                  ? `Profit ${formatNum(d.income)} − Loss ${formatNum(d.expense)}`
                  : `Net ${formatNum(d.earned)} / ${formatNum(d.target)}`,
              ];
              if (d.withdrawn > 0.5) parts.push(`Withdrew ${formatNum(d.withdrawn)}`);
              if (d.deposited > 0.5) parts.push(`Deposited ${formatNum(d.deposited)}`);
              sub = parts.join(' · ');
            }
            const hasTransfers = d.withdrawn > 0.5 || d.deposited > 0.5;
            return (
              <div className={`hist-row ${open ? 'open' : ''}`} key={d.date}>
                <button
                  type="button"
                  className="hist-main"
                  onClick={() => setOpenDate(open ? null : d.date)}
                  aria-expanded={open}
                >
                  <span className={`hist-dot ${dotCls}`}>
                    <Icon name={dotIcon} size={14} strokeWidth={2.2} />
                  </span>
                  <span className="hist-info">
                    <span className="hist-date">
                      {formatDateShort(d.date)} · {weekdayShort(d.date)}
                    </span>
                    <span className="hist-sub">{sub}</span>
                  </span>
                  <span className={`hist-pill ${pillCls}`}>{pillText}</span>
                  <Icon name="chevronDown" size={16} className="hist-chev" />
                </button>

                {open && (
                  <div className="hist-detail">
                    <div className="hist-flow">
                      <Icon name={d.skipped ? 'skip' : d.wiped ? 'restart' : 'trend'} size={13} />
                      <span>
                        {d.skipped ? (
                          <>Skipped — capital {formatMoney(d.capital, plan.currency)} carried over</>
                        ) : d.wiped ? (
                          <>
                            Capital {formatMoney(d.capital, plan.currency)} → 0 — wiped out
                          </>
                        ) : (
                          <>
                            Capital {formatMoney(d.capital, plan.currency)} → {formatMoney(d.capitalAfter, plan.currency)}
                            {d.capital > 0 && (
                              <>
                                {' '}
                                ({d.growthPct >= 0 ? '+' : ''}
                                {Number(d.growthPct.toFixed(1))}%)
                              </>
                            )}
                          </>
                        )}
                      </span>
                    </div>
                    {hasTransfers && !d.skipped && (
                      <div
                        className={`hist-flow transfer ${
                          d.withdrawn > 0.5 && d.deposited > 0.5 ? 'both' : d.withdrawn > 0.5 ? 'wd' : 'dep'
                        }`}
                      >
                        <Icon name="swap" size={13} />
                        <span>
                          {d.withdrawn > 0.5 && `Withdrew ${formatMoney(d.withdrawn, plan.currency)}`}
                          {d.withdrawn > 0.5 && d.deposited > 0.5 && ' · '}
                          {d.deposited > 0.5 && `Deposited ${formatMoney(d.deposited, plan.currency)}`}
                        </span>
                      </div>
                    )}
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
