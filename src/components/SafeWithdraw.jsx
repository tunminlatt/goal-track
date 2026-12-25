import { formatSmartMoney } from '../lib/format';
import { safeWithdrawAdvice } from '../lib/plan';
import { Icon } from './ui';

export default function SafeWithdraw({ ledger, plan }) {
  const { base, capital, safe, recovered, fullyRecovered, recoveryPct, toRecover, nextTarget } = safeWithdrawAdvice(
    ledger,
    plan,
  );
  const hasCapital = capital > 0.5;
  const canLock = safe > 0.5;
  const baseText = formatSmartMoney(base, plan.currency);

  let desc;
  if (!hasCapital) {
    desc = 'No trading capital to withdraw — re-deposit from your withdrawn reserve to restart.';
  } else if (canLock) {
    desc = `Profit above your ${baseText} base — take it out after each hour that hits target so trading capital drops back to ${baseText}.`;
  } else if (nextTarget > 0.5) {
    desc = `Capital is at or below your ${baseText} base — nothing to lock in yet. When the next hour target (${formatSmartMoney(nextTarget, plan.currency)}) hits, anything above ${baseText} is safe to withdraw.`;
  } else {
    desc = `Capital is at or below your ${baseText} base — nothing to lock in yet. Once capital rises above ${baseText}, the extra is safe to withdraw.`;
  }

  let recoverDesc;
  if (fullyRecovered) {
    recoverDesc = 'Base is back — even a full wipeout leaves you ahead.';
  } else if (!hasCapital) {
    recoverDesc =
      recovered > 0.5
        ? `${formatSmartMoney(recovered, plan.currency)} of your ${baseText} base is already withdrawn — re-deposit to restart.`
        : `Re-deposit to restart, then withdraw profit above ${baseText} until your base is back.`;
  } else {
    recoverDesc = `Withdraw ${formatSmartMoney(toRecover, plan.currency)} more to get your original capital back — after that, even a full wipeout leaves you ahead.`;
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="shield" size={17} className="title-ico" /> Safe withdrawal
        </h2>
        <span className="card-meta">Base {baseText}</span>
      </div>

      <div className={`sw-now ${!hasCapital ? 'wipe' : canLock ? 'live' : 'idle'}`}>
        <div className="sw-now-label">
          <Icon name="arrowUp" size={12} strokeWidth={2.4} /> Safe to withdraw now
        </div>
        <div className="sw-now-val">{formatSmartMoney(safe, plan.currency)}</div>
        <div className="sw-now-desc">{desc}</div>
      </div>

      <div className={`sw-recover ${fullyRecovered ? 'done' : ''}`}>
        <div className="sw-recover-head">
          <span className="sw-recover-lbl">
            <Icon name={fullyRecovered ? 'check' : 'wallet'} size={13} strokeWidth={fullyRecovered ? 2.6 : 2} />
            Base recovered
          </span>
          <span className="sw-recover-val">
            {formatSmartMoney(recovered, plan.currency)} / {baseText}
          </span>
        </div>
        <div className="sw-bar">
          <div className="sw-bar-fill" style={{ width: `${recoveryPct}%` }} />
        </div>
        <div className="sw-recover-desc">{recoverDesc}</div>
      </div>

      <p className="grid-note">
        Withdrawn money leaves trading capital, so a loss can't touch it. Withdraw everything above your {baseText} base
        after each hour that hits target — once {baseText} is withdrawn in total, even a full wipeout leaves you ahead.
      </p>
    </section>
  );
}
