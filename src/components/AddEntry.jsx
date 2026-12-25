import { useRef, useState } from 'react';
import { formatDateShort, weekdayName } from '../lib/dates';
import { currencyOf, formatMoney, formatSmartMoney } from '../lib/format';
import { Icon } from './ui';
import EntryList from './EntryList';

const TYPES = [
  { id: 'income', label: 'Profit', cls: '' },
  { id: 'expense', label: 'Loss', cls: 'exp' },
  { id: 'withdraw', label: 'Withdraw', cls: 'wd' },
  { id: 'deposit', label: 'Deposit', cls: 'dep' },
];

const TYPE_CLASS = { income: '', expense: 'exp', withdraw: 'wd', deposit: 'dep' };

const AMOUNT_LABEL = {
  income: 'profit',
  expense: 'loss',
  withdraw: 'withdrawal',
  deposit: 'deposit',
};

const NOTE_PLACEHOLDER = {
  income: 'Note (optional)',
  expense: 'What happened? (optional)',
  withdraw: 'Why withdraw? (optional)',
  deposit: 'Source of funds? (optional)',
};

const ERROR_TEXT = {
  income: 'Enter the profit amount first',
  expense: 'Enter the loss amount first',
  withdraw: 'Enter the withdrawal amount first',
  deposit: 'Enter the deposit amount first',
};

export default function AddEntry({
  plan,
  today,
  selectedDate,
  onSelectDate,
  entries,
  ledger,
  skippedDates = [],
  onAdd,
  onRemove,
  onToggleSkip,
  innerRef,
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState('income');
  const [error, setError] = useState('');
  const amountRef = useRef(null);
  const c = currencyOf(plan.currency);
  const typeCls = TYPE_CLASS[type] || '';
  const isTrade = type === 'income' || type === 'expense';
  const isWithdraw = type === 'withdraw';
  const isDeposit = type === 'deposit';

  const isToday = selectedDate === today;
  const isSkipped = skippedDates.includes(selectedDate);
  const dayRow = ledger ? ledger.days.find((d) => d.date === selectedDate) : null;
  const dayEntries = entries
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const sumOf = (t) => dayEntries.filter((e) => e.type === t).reduce((s, e) => s + e.amount, 0);
  const dayIncome = sumOf('income');
  const dayExpense = sumOf('expense');
  const dayWithdrawn = sumOf('withdraw');
  const dayDeposited = sumOf('deposit');
  const dayNet = dayIncome - dayExpense;

  const totalParts = [];
  if (dayIncome > 0.5) totalParts.push(`Profit ${formatMoney(dayIncome, plan.currency)}`);
  if (dayExpense > 0.5) totalParts.push(`Loss −${formatMoney(dayExpense, plan.currency)}`);
  if (dayIncome > 0.5 || dayExpense > 0.5) totalParts.push(`Net ${formatMoney(dayNet, plan.currency)}`);
  if (dayWithdrawn > 0.5) totalParts.push(`Withdrew ${formatMoney(dayWithdrawn, plan.currency)}`);
  if (dayDeposited > 0.5) totalParts.push(`Deposited ${formatMoney(dayDeposited, plan.currency)}`);

  const balance = dayRow ? dayRow.capitalAfter : 0;
  const available = ledger ? Math.max(0, ledger.withdrawn - ledger.deposited) : 0;
  const base = Number(plan.capital) || 0;
  const safeNow = Math.max(0, balance - base);
  const zeroCapital = isToday && dayRow && dayRow.capitalAfter <= 0 && !isSkipped;
  const wipeTitle = dayRow?.wiped
    ? 'Capital wiped out'
    : dayRow?.capitalBefore > 0
      ? 'Capital fully withdrawn'
      : 'No trading capital';

  const changeDate = (value) => {
    if (!value) return;
    if (value < plan.startDate) onSelectDate(plan.startDate);
    else if (value > today) onSelectDate(today);
    else onSelectDate(value);
  };

  const pickType = (t) => {
    setType(t);
    if (error) setError('');
  };

  const fillAmount = (value) => {
    setAmount(String(Math.round(value)));
    if (error) setError('');
    amountRef.current?.focus();
  };

  const quickRedeposit = () => {
    pickType('deposit');
    fillAmount(available);
  };

  const quickFills = [];
  if (isWithdraw) {
    if (safeNow > 0.5) quickFills.push({ label: 'Profit above base', value: safeNow });
    if (balance > 0.5) quickFills.push({ label: 'All capital', value: balance });
  } else if (type === 'expense') {
    if (balance > 0.5) quickFills.push({ label: 'All in', value: balance });
  } else if (isDeposit && available > 0.5) {
    quickFills.push({ label: 'Re-deposit withdrawn', value: available });
  }

  const submit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError(ERROR_TEXT[type] || ERROR_TEXT.income);
      amountRef.current?.focus();
      return;
    }
    onAdd({ date: selectedDate, amount: Math.round(num), note, type });
    setAmount('');
    setNote('');
    setError('');
    amountRef.current?.focus();
  };

  const dayLabel = isToday ? 'Today' : `${formatDateShort(selectedDate)} (${weekdayName(selectedDate)})`;

  return (
    <section className="card add-card" ref={innerRef}>
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="wallet" size={17} className="title-ico" /> Log a trade or transfer
        </h2>
        <div className="date-pick">
          <Icon name="calendar" size={14} />
          <input
            type="date"
            value={selectedDate}
            min={plan.startDate}
            max={today}
            onChange={(e) => changeDate(e.target.value)}
            aria-label="Entry date"
          />
          {!isToday && (
            <button type="button" className="link-btn" onClick={() => onSelectDate(today)}>
              Today
            </button>
          )}
        </div>
      </div>

      {isSkipped ? (
        <div className="skip-note">
          <span className="skip-ico">
            <Icon name="skip" size={16} strokeWidth={2} />
          </span>
          <div className="skip-info">
            <div className="skip-title">{isToday ? 'Today is skipped' : `${formatDateShort(selectedDate)} is skipped`}</div>
            <div className="skip-desc">
              No trade target for this day — your capital carries over to the next trading day.
              {dayEntries.length > 0 &&
                ` ${dayEntries.length} saved ${dayEntries.length === 1 ? 'entry is' : 'entries are'} on hold until you unskip.`}
            </div>
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={() => onToggleSkip(selectedDate)}>
            Unskip
          </button>
        </div>
      ) : (
        <>
          {zeroCapital && (
            <div className="skip-note wipe-note">
              <span className="skip-ico wipe-ico">
                <Icon name="restart" size={16} strokeWidth={2} />
              </span>
              <div className="skip-info">
                <div className="skip-title">{wipeTitle}</div>
                <div className="skip-desc">
                  Trading capital is 0 — add a deposit to restart compounding.
                  {available > 0.5
                    ? ` ${formatMoney(available, plan.currency)} withdrawn is available to re-deposit.`
                    : ' Withdraw profit along the way to build a reserve for restarts.'}
                </div>
              </div>
              {available > 0.5 && (
                <button type="button" className="btn-secondary btn-sm" onClick={quickRedeposit}>
                  Re-deposit
                </button>
              )}
            </div>
          )}

          <form className="add-form" onSubmit={submit}>
            <div className="type-toggle four" role="group" aria-label="Entry type">
              {TYPES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  className={`${t.cls} ${type === t.id ? 'active' : ''}`}
                  aria-pressed={type === t.id}
                  onClick={() => pickType(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {dayRow &&
              (isTrade ? (
                <div className="hour-line">
                  <span className="hour-badge">Hour {dayRow.hoursLogged + 1}</span>
                  <span className="hour-text">
                    Target <b>{formatMoney(dayRow.hourly, plan.currency)}</b> · goal capital{' '}
                    <b>{formatMoney(dayRow.hourlyGoal, plan.currency)}</b>
                    {safeNow > 0.5 && (
                      <>
                        {' '}
                        · safe to withdraw <b className="safe-num">{formatSmartMoney(safeNow, plan.currency)}</b>
                      </>
                    )}
                  </span>
                </div>
              ) : (
                <div className="hour-line">
                  <span className={`hour-badge ${typeCls}`}>{isWithdraw ? 'Withdrawal' : 'Deposit'}</span>
                  <span className="hour-text">
                    {isWithdraw ? 'Moves money out of trading capital' : 'Adds money into trading capital'} — doesn't use
                    an hour
                  </span>
                </div>
              ))}

            {quickFills.length > 0 && (
              <div className="quick-fills">
                {quickFills.map((q) => (
                  <button
                    type="button"
                    key={q.label}
                    className={`quick-chip ${typeCls}`}
                    onClick={() => fillAmount(q.value)}
                  >
                    <Icon name={isDeposit ? 'arrowDown' : isWithdraw ? 'arrowUp' : 'minus'} size={12} strokeWidth={2.4} />
                    {q.label} · {formatSmartMoney(q.value, plan.currency)}
                  </button>
                ))}
              </div>
            )}

            <div className={`add-amount ${typeCls}`}>
              <div className="add-amount-label">
                {dayLabel} {AMOUNT_LABEL[type] || AMOUNT_LABEL.income}
              </div>
              <div className="add-amount-row">
                {!c.suffix && <span className="add-amount-unit">{c.symbol}</span>}
                <input
                  ref={amountRef}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value.replace(/[^\d]/g, '').slice(0, 12));
                    if (error) setError('');
                  }}
                />
                {c.suffix && <span className="add-amount-unit">{c.symbol}</span>}
              </div>
            </div>
            <div className="add-row">
              <input
                className="add-note"
                type="text"
                maxLength={60}
                placeholder={NOTE_PLACEHOLDER[type] || NOTE_PLACEHOLDER.income}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button className={`btn-primary btn-add ${typeCls}`} type="submit">
                <Icon name={isWithdraw ? 'arrowUp' : isDeposit ? 'arrowDown' : type === 'expense' ? 'minus' : 'plus'} size={18} strokeWidth={2.2} /> Add
              </button>
            </div>
            {error && <div className="form-error">{error}</div>}
          </form>

          <button type="button" className="skip-toggle" onClick={() => onToggleSkip(selectedDate)}>
            <Icon name="skip" size={13} strokeWidth={2} /> Skip this day — no trade, capital carries over
          </button>

          <div className="entry-list">
            <div className="entry-list-head">
              <span>{isToday ? "Today's entries" : `Entries for ${formatDateShort(selectedDate)}`}</span>
              {totalParts.length > 0 && <span className="entry-totals">{totalParts.join(' · ')}</span>}
            </div>
            <EntryList
              entries={dayEntries}
              currency={plan.currency}
              onRemove={onRemove}
              emptyText={isToday ? 'No trade results logged today yet' : 'No entries for this day'}
            />
          </div>
        </>
      )}
    </section>
  );
}
