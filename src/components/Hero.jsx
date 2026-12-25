import { currencyOf, formatMoney, formatNum } from '../lib/format';
import { formatDateLong, weekdayName } from '../lib/dates';
import { Icon, ProgressRing } from './ui';

export default function Hero({ ledger, goal, today }) {
  const t = ledger.today;
  const pct = t.required > 0 ? (t.earned / t.required) * 100 : 0;
  const carry = t.carriedIn;
  const met = t.met;
  const c = currencyOf(goal.currency);

  return (
    <section className={`hero ${met ? 'hero-done' : ''}`}>
      <div className="hero-date">
        <span className="dot" />
        <span>ဒီနေ့ · {weekdayName(today)}၊ {formatDateLong(today)}</span>
      </div>

      <div className="hero-main">
        <div className="hero-info">
          <div className="hero-label">{met ? 'ဒီနေ့ ပြည့်ပါပြီ' : 'ဒီနေ့ ရှာရမယ်'}</div>
          <div className="hero-amount">
            {!c.suffix && <span className="hero-amount-unit pre">{c.symbol}</span>}
            <span className="hero-amount-num">{formatNum(t.required)}</span>
            {c.suffix && <span className="hero-amount-unit">{c.symbol}</span>}
          </div>
          <div className="hero-chips">
            <span className="hero-chip">ပုံမှန် {formatMoney(ledger.base, goal.currency)}</span>
            {carry > 0.5 && <span className="hero-chip chip-warn">+ လိုနေမှု {formatMoney(carry, goal.currency)}</span>}
          </div>
        </div>
        <ProgressRing pct={pct}>
          {met ? (
            <>
              <span className="ring-check">
                <Icon name="check" size={24} strokeWidth={2.6} />
              </span>
              <span className="ring-sub">ပြည့်ပြီ</span>
            </>
          ) : (
            <>
              <span className="ring-pct">{Math.round(Math.max(0, Math.min(100, pct)))}%</span>
              <span className="ring-sub">ပြည့်မှု</span>
            </>
          )}
        </ProgressRing>
      </div>

      <div className="hero-bar">
        <div className="hero-bar-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="stat-label">ရှာပြီး</span>
          <span className="stat-val">{formatMoney(t.income, goal.currency)}</span>
        </div>
        <span className="v-divider" />
        <div className="hero-stat">
          <span className="stat-label">သုံးပြီး</span>
          <span className={`stat-val ${t.expense > 0.5 ? 'amber' : ''}`}>{formatMoney(t.expense, goal.currency)}</span>
        </div>
      </div>

      <div className="hero-stats">
        <div className="hero-stat">
          <span className="stat-label">အသားတင်</span>
          <span className="stat-val">{formatMoney(t.earned, goal.currency)}</span>
        </div>
        <span className="v-divider" />
        {met ? (
          <div className="hero-stat">
            <span className="stat-label">ပိုရှာထားတာ</span>
            <span className="stat-val lime">{t.surplus >= 0.5 ? formatMoney(t.surplus, goal.currency) : 'မရှိပါ'}</span>
          </div>
        ) : (
          <div className="hero-stat">
            <span className="stat-label">လိုသေးတယ်</span>
            <span className="stat-val amber">{formatMoney(t.remaining, goal.currency)}</span>
          </div>
        )}
      </div>

      {met ? (
        <div className="hero-note">
          <Icon name="check" size={13} strokeWidth={2.4} />
          <span>မနက်ဖြန် ပန်းတိုင်က ပုံမှန် {formatMoney(ledger.base, goal.currency)} ပြန်ဖြစ်ပါမယ်</span>
        </div>
      ) : carry > 0.5 ? (
        <div className="hero-note warn">
          <Icon name="info" size={13} />
          <span>မပြည့်ခဲ့တဲ့ {ledger.missedStreak} ရက်ရဲ့ လိုနေမှုကို ဒီနေ့ပန်းတိုင်မှာ ထည့်တွက်ထားပါတယ်</span>
        </div>
      ) : null}
    </section>
  );
}
