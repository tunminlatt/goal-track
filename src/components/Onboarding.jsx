import { useMemo, useState } from 'react';
import { PERIODS, PERIOD_LABEL, deriveTargets } from '../lib/goal';
import { CURRENCY_LIST, formatMoney } from '../lib/format';
import { todayKey } from '../lib/dates';
import { BrandMark, Icon } from './ui';
import TargetGrid from './TargetGrid';

const cleanInt = (v) => v.replace(/[^\d]/g, '').slice(0, 12);
const cleanNum = (v) => {
  const s = v.replace(/[^\d.]/g, '');
  const i = s.indexOf('.');
  return i === -1 ? s.slice(0, 2) : s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '').slice(0, 1);
};

export default function Onboarding({ onCreate }) {
  const today = todayKey();
  const [period, setPeriod] = useState('day');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('MMK');
  const [hours, setHours] = useState('8');
  const [startDate, setStartDate] = useState(today);

  const amountNum = Number(amount);
  const hoursNum = Number(hours);
  const valid = amountNum > 0 && hoursNum >= 1 && hoursNum <= 24 && !!startDate && startDate <= today;
  const targets = useMemo(
    () => deriveTargets({ period, amount: amountNum, hoursPerDay: hoursNum }),
    [period, amountNum, hoursNum]
  );

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onCreate({ period, amount: amountNum, hoursPerDay: hoursNum, currency, startDate });
  };

  return (
    <div className="onboarding">
      <div className="ob-top">
        <BrandMark withName />
      </div>

      <header className="ob-hero">
        <h1>
          ဒီနေ့ ဘယ်လောက်
          <br />
          <span className="hl">ရှာမလဲ?</span>
        </h1>
        <p>နေ့စဉ် ဝင်ငွေ ပန်းတိုင်ချပြီး လိုက်မှတ်ပါ။ ဒီနေ့ မပြည့်ခဲ့ရင် နောက်ရက်မှာ လိုနေတာပါ ထပ်ဆောင်းရှာရမယ်။</p>
      </header>

      <form className="card ob-form" onSubmit={submit}>
        <div className="field">
          <label>ပန်းတိုင် ကာလ</label>
          <div className="segmented">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" className={period === p.id ? 'active' : ''} onClick={() => setPeriod(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="ob-amount">{PERIOD_LABEL[period]} ရှာရမယ့် ပမာဏ</label>
          <div className="amount-field">
            <input
              id="ob-amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder="10,000"
              value={amount}
              onChange={(e) => setAmount(cleanInt(e.target.value))}
            />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="ငွေကြေး">
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="ob-hours">တစ်နေ့ အလုပ်ချိန်</label>
            <div className="text-field">
              <input id="ob-hours" inputMode="decimal" value={hours} onChange={(e) => setHours(cleanNum(e.target.value))} />
              <span className="affix">နာရီ</span>
            </div>
          </div>
          <div className="field">
            <label htmlFor="ob-start">စတင်မယ့်ရက်</label>
            <div className="text-field">
              <input
                id="ob-start"
                type="date"
                max={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value || today)}
              />
            </div>
          </div>
        </div>

        {valid && (
          <div className="ob-preview">
            <div className="ob-preview-title">
              <Icon name="target" size={14} /> {PERIOD_LABEL[period]} {formatMoney(amountNum, currency)} ဆိုရင် ဒီလိုခွဲပါမယ်
            </div>
            <TargetGrid targets={targets} currency={currency} hoursPerDay={hoursNum} />
          </div>
        )}

        <button className="btn-primary ob-cta" type="submit" disabled={!valid}>
          ပန်းတိုင်သတ်မှတ်ပြီး စတင်မယ် <Icon name="arrowRight" size={18} />
        </button>
      </form>

      <div className="ob-steps">
        <div className="step">
          <span className="step-num">1</span>
          <p>ပန်းတိုင်သတ်မှတ်ပါ</p>
        </div>
        <div className="step">
          <span className="step-num">2</span>
          <p>ရှာလို့ရတာ ထည့်ပါ</p>
        </div>
        <div className="step">
          <span className="step-num">3</span>
          <p>မပြည့်ရင် နောက်ရက်ဆက်ဖြည့်ပါ</p>
        </div>
      </div>
    </div>
  );
}
