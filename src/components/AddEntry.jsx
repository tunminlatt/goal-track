import { useRef, useState } from 'react';
import { formatDateShort, weekdayName } from '../lib/dates';
import { currencyOf, formatMoney } from '../lib/format';
import { Icon } from './ui';
import EntryList from './EntryList';

export default function AddEntry({
  plan,
  today,
  selectedDate,
  onSelectDate,
  entries,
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
  const isExpense = type === 'expense';

  const isToday = selectedDate === today;
  const isSkipped = skippedDates.includes(selectedDate);
  const dayEntries = entries
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const dayIncome = dayEntries.filter((e) => e.type !== 'expense').reduce((s, e) => s + e.amount, 0);
  const dayExpense = dayEntries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const dayNet = dayIncome - dayExpense;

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

  const submit = (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      setError(isExpense ? 'Enter the loss amount first' : 'Enter the profit amount first');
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
          <Icon name="wallet" size={17} className="title-ico" /> Log a trade result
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
          <form className="add-form" onSubmit={submit}>
            <div className="type-toggle" role="group" aria-label="Result type">
              <button
                type="button"
                className={!isExpense ? 'active' : ''}
                aria-pressed={!isExpense}
                onClick={() => pickType('income')}
              >
                <Icon name="plus" size={15} strokeWidth={2.4} /> Profit
              </button>
              <button
                type="button"
                className={`exp ${isExpense ? 'active' : ''}`}
                aria-pressed={isExpense}
                onClick={() => pickType('expense')}
              >
                <Icon name="minus" size={15} strokeWidth={2.4} /> Loss
              </button>
            </div>

            <div className={`add-amount ${isExpense ? 'exp' : ''}`}>
              <div className="add-amount-label">
                {dayLabel} {isExpense ? 'loss / withdrawal' : 'profit'}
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
                placeholder={isExpense ? 'What happened? (optional)' : 'Note (optional)'}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button className={`btn-primary btn-add ${isExpense ? 'exp' : ''}`} type="submit">
                <Icon name={isExpense ? 'minus' : 'plus'} size={18} strokeWidth={2.2} /> Add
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
              {dayEntries.length > 0 && (
                <span className="entry-totals">
                  {dayExpense > 0
                    ? `Profit ${formatMoney(dayIncome, plan.currency)} · Loss −${formatMoney(dayExpense, plan.currency)} · Net ${formatMoney(dayNet, plan.currency)}`
                    : `Total ${formatMoney(dayIncome, plan.currency)}`}
                </span>
              )}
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
