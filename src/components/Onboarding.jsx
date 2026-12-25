import { useState } from 'react';
import { CURRENCY_LIST, formatMoney, formatRate } from '../lib/format';
import { todayKey } from '../lib/dates';
import { cleanDec, cleanInt } from '../lib/input';
import { DEFAULT_PLAN, projectionFrom } from '../lib/plan';
import { BrandMark, Icon } from './ui';
import TargetGrid from './TargetGrid';

export default function Onboarding({ onCreate }) {
  const today = todayKey();
  const [capital, setCapital] = useState(String(DEFAULT_PLAN.capital));
  const [currency, setCurrency] = useState(DEFAULT_PLAN.currency);
  const [rate, setRate] = useState(String(DEFAULT_PLAN.hourlyRate));
  const [hours, setHours] = useState(String(DEFAULT_PLAN.hoursPerDay));
  const [startDate, setStartDate] = useState(today);

  const capitalNum = Number(capital);
  const rateNum = Number(rate);
  const hoursNum = Number(hours);
  const valid =
    capitalNum > 0 &&
    rateNum > 0 &&
    rateNum <= 100 &&
    hoursNum >= 1 &&
    hoursNum <= 24 &&
    !!startDate &&
    startDate <= today;
  const plan = { capital: capitalNum, hourlyRate: rateNum, hoursPerDay: hoursNum, currency };
  const targets = projectionFrom(capitalNum, plan);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onCreate({ ...plan, startDate });
  };

  return (
    <div className="onboarding">
      <div className="ob-top">
        <BrandMark withName />
      </div>

      <header className="ob-hero">
        <h1>
          Trade gold. Reinvest.
          <br />
          <span className="hl">Compound.</span>
        </h1>
        <p>
          Start with your capital and an hourly return target. Log each day's result — everything you earn rolls into
          tomorrow's capital, so every day's hourly target grows with it.
        </p>
      </header>

      <form className="card ob-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="ob-capital">Starting capital</label>
          <div className="amount-field">
            <input
              id="ob-capital"
              inputMode="numeric"
              autoComplete="off"
              placeholder="100,000"
              value={capital}
              onChange={(e) => setCapital(cleanInt(e.target.value))}
            />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="Currency">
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
            <label htmlFor="ob-rate">Hourly return</label>
            <div className="text-field">
              <input
                id="ob-rate"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={rate}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setRate(cleanDec(e.target.value, 3, 2))}
              />
              <span className="affix">%/hr</span>
            </div>
          </div>
          <div className="field">
            <label htmlFor="ob-hours">Trading hours / day</label>
            <div className="text-field">
              <input
                id="ob-hours"
                inputMode="decimal"
                autoComplete="off"
                value={hours}
                onChange={(e) => setHours(cleanDec(e.target.value, 2, 1))}
              />
              <span className="affix">hrs</span>
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="ob-start">Start date</label>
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

        {valid && (
          <div className="ob-preview">
            <div className="ob-preview-title">
              <Icon name="trend" size={14} /> {formatMoney(capitalNum, currency)} at {formatRate(rateNum)}%/hr ·{' '}
              {hoursNum} hrs/day
            </div>
            <TargetGrid targets={targets} currency={currency} />
          </div>
        )}

        <button className="btn-primary ob-cta" type="submit" disabled={!valid}>
          Start compounding <Icon name="arrowRight" size={18} />
        </button>
      </form>

      <div className="ob-steps">
        <div className="step">
          <span className="step-num">1</span>
          <p>Set capital &amp; hourly return</p>
        </div>
        <div className="step">
          <span className="step-num">2</span>
          <p>Log each day's profit or loss</p>
        </div>
        <div className="step">
          <span className="step-num">3</span>
          <p>Profit rolls into tomorrow's capital</p>
        </div>
      </div>
    </div>
  );
}
