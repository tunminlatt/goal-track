import { useEffect, useMemo, useState } from 'react';
import { PERIODS, PERIOD_LABEL, deriveTargets } from '../lib/goal';
import { CURRENCY_LIST } from '../lib/format';
import { formatDateShort } from '../lib/dates';
import { Icon } from './ui';
import TargetGrid from './TargetGrid';

const cleanInt = (v) => v.replace(/[^\d]/g, '').slice(0, 12);
const cleanNum = (v) => {
  const s = v.replace(/[^\d.]/g, '');
  const i = s.indexOf('.');
  return i === -1 ? s.slice(0, 2) : s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '').slice(0, 1);
};

export default function SettingsModal({ goal, today, onClose, onSave, onRestart }) {
  const [period, setPeriod] = useState(goal.period);
  const [amount, setAmount] = useState(String(goal.amount));
  const [currency, setCurrency] = useState(goal.currency);
  const [hours, setHours] = useState(String(goal.hoursPerDay));
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const amountNum = Number(amount);
  const hoursNum = Number(hours);
  const valid = amountNum > 0 && hoursNum >= 1 && hoursNum <= 24;
  const targets = useMemo(
    () => deriveTargets({ period, amount: amountNum, hoursPerDay: hoursNum }),
    [period, amountNum, hoursNum]
  );

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave({ period, amount: amountNum, currency, hoursPerDay: hoursNum });
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="ပန်းတိုင် ပြင်ဆင်မယ်">
        <div className="modal-head">
          <h2>ပန်းတိုင် ပြင်ဆင်မယ်</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="ပိတ်မယ်">
            <Icon name="x" size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={submit}>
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
            <label htmlFor="set-amount">{PERIOD_LABEL[period]} ရှာရမယ့် ပမာဏ</label>
            <div className="amount-field">
              <input
                id="set-amount"
                inputMode="numeric"
                autoComplete="off"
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

          <div className="field">
            <label htmlFor="set-hours">တစ်နေ့ အလုပ်ချိန်</label>
            <div className="text-field">
              <input id="set-hours" inputMode="decimal" value={hours} onChange={(e) => setHours(cleanNum(e.target.value))} />
              <span className="affix">နာရီ</span>
            </div>
          </div>

          {valid && (
            <div className="ob-preview">
              <div className="ob-preview-title">
                <Icon name="target" size={14} /> ပြောင်းလိုက်ရင် ဒီလိုဖြစ်ပါမယ်
              </div>
              <TargetGrid targets={targets} currency={currency} hoursPerDay={hoursNum} />
            </div>
          )}

          <p className="modal-note">
            စတင်ရက် ({formatDateShort(goal.startDate)}) ကတည်းက မှတ်တမ်းအားလုံးကို ပန်းတိုင်အသစ်နဲ့ ပြန်တွက်ပါမယ်။
          </p>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              မလုပ်တော့ပါ
            </button>
            <button type="submit" className="btn-primary" disabled={!valid}>
              <Icon name="check" size={17} strokeWidth={2.2} /> သိမ်းမယ်
            </button>
          </div>
        </form>

        <div className="danger-zone">
          <div className="danger-title">အသစ် ပြန်စမယ်</div>
          {!confirming ? (
            <>
              <p className="danger-desc">
                မှတ်တမ်းအားလုံး ဖျက်ပြီး ဒီနေ့ကနေ ပန်းတိုင်ကို အသစ်ပြန်စနိုင်ပါတယ်။ (ပန်းတိုင်ပမာဏတော့ အတိုင်းပဲ ထားပါမယ်)
              </p>
              <button type="button" className="btn-danger-ghost" onClick={() => setConfirming(true)}>
                <Icon name="restart" size={14} /> ဒီနေ့ကနေ အသစ်ပြန်စမယ်
              </button>
            </>
          ) : (
            <div className="confirm-box">
              <p>
                မှတ်တမ်းအားလုံး ဖျက်ပြီး ဒီနေ့ ({formatDateShort(today)}) ကနေ အသစ်ပြန်စမှာ သေချာပါသလား?
                နောက်ပြန်လုပ်လို့ မရပါဘူး။
              </p>
              <div className="confirm-actions">
                <button type="button" className="btn-danger" onClick={onRestart}>
                  ဟုတ်ကဲ့၊ ဖျက်ပြီးပြန်စမယ်
                </button>
                <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirming(false)}>
                  မလုပ်တော့ပါ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
