import { useRef, useState } from 'react';
import { formatDateShort, weekdayName } from '../lib/dates';
import { currencyOf, formatMoney } from '../lib/format';
import { Icon } from './ui';
import EntryList from './EntryList';

export default function AddEntry({ goal, today, selectedDate, onSelectDate, entries, onAdd, onRemove, innerRef }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState('income');
  const [error, setError] = useState('');
  const amountRef = useRef(null);
  const c = currencyOf(goal.currency);
  const isExpense = type === 'expense';

  const isToday = selectedDate === today;
  const dayEntries = entries
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const dayIncome = dayEntries.filter((e) => e.type !== 'expense').reduce((s, e) => s + e.amount, 0);
  const dayExpense = dayEntries.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const dayNet = dayIncome - dayExpense;

  const changeDate = (value) => {
    if (!value) return;
    if (value < goal.startDate) onSelectDate(goal.startDate);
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
      setError(isExpense ? 'သုံးလိုက်တဲ့ ပမာဏကို အရင်ထည့်ပါ' : 'ရှာလို့ရတဲ့ ပမာဏကို အရင်ထည့်ပါ');
      amountRef.current?.focus();
      return;
    }
    onAdd({ date: selectedDate, amount: Math.round(num), note, type });
    setAmount('');
    setNote('');
    setError('');
    amountRef.current?.focus();
  };

  const dayLabel = isToday ? 'ဒီနေ့' : `${formatDateShort(selectedDate)} (${weekdayName(selectedDate)})`;

  return (
    <section className="card add-card" ref={innerRef}>
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="wallet" size={17} className="title-ico" /> ဝင်ငွေ / ထွက်ငွေ ထည့်မယ်
        </h2>
        <div className="date-pick">
          <Icon name="calendar" size={14} />
          <input
            type="date"
            value={selectedDate}
            min={goal.startDate}
            max={today}
            onChange={(e) => changeDate(e.target.value)}
            aria-label="ရက်စွဲ"
          />
          {!isToday && (
            <button type="button" className="link-btn" onClick={() => onSelectDate(today)}>
              ယနေ့သို့
            </button>
          )}
        </div>
      </div>

      <form className="add-form" onSubmit={submit}>
        <div className="type-toggle" role="group" aria-label="ငွေအမျိုးအစား">
          <button
            type="button"
            className={!isExpense ? 'active' : ''}
            aria-pressed={!isExpense}
            onClick={() => pickType('income')}
          >
            <Icon name="plus" size={15} strokeWidth={2.4} /> ဝင်ငွေ
          </button>
          <button
            type="button"
            className={`exp ${isExpense ? 'active' : ''}`}
            aria-pressed={isExpense}
            onClick={() => pickType('expense')}
          >
            <Icon name="minus" size={15} strokeWidth={2.4} /> ထွက်ငွေ
          </button>
        </div>

        <div className={`add-amount ${isExpense ? 'exp' : ''}`}>
          <div className="add-amount-label">
            {dayLabel} {isExpense ? 'သုံးလိုက်တဲ့ ပမာဏ' : 'ရှာလို့ရတဲ့ ပမာဏ'}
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
            placeholder={isExpense ? 'ဘာသုံးလဲ (မလိုအပ်ပါ)' : 'မှတ်ချက် (မလိုအပ်ပါ)'}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button className={`btn-primary btn-add ${isExpense ? 'exp' : ''}`} type="submit">
            <Icon name={isExpense ? 'minus' : 'plus'} size={18} strokeWidth={2.2} /> ထည့်မယ်
          </button>
        </div>
        {error && <div className="form-error">{error}</div>}
      </form>

      <div className="entry-list">
        <div className="entry-list-head">
          <span>{isToday ? 'ဒီနေ့ ထည့်ထားသမျှ' : `${formatDateShort(selectedDate)} ထည့်ထားသမျှ`}</span>
          {dayEntries.length > 0 && (
            <span className="entry-totals">
              {dayExpense > 0
                ? `ဝင် ${formatMoney(dayIncome, goal.currency)} · ထွက် −${formatMoney(dayExpense, goal.currency)} · အသားတင် ${formatMoney(dayNet, goal.currency)}`
                : `စုစုပေါင်း ${formatMoney(dayIncome, goal.currency)}`}
            </span>
          )}
        </div>
        <EntryList
          entries={dayEntries}
          currency={goal.currency}
          onRemove={onRemove}
          emptyText={isToday ? 'ဒီနေ့အတွက် ဝင်ငွေ/ထွက်ငွေ မထည့်ရသေးပါ' : 'ဒီရက်အတွက် ဝင်ငွေ/ထွက်ငွေ မထည့်ထားပါ'}
        />
      </div>
    </section>
  );
}
