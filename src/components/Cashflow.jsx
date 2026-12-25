import { formatDateShort } from '../lib/dates';
import { formatSmartMoney } from '../lib/format';
import { overallStats } from '../lib/plan';
import { Icon } from './ui';

export default function Cashflow({ ledger, plan }) {
  const stats = overallStats(ledger);
  const { withdrawn, deposited, available, net, capital } = stats;

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="swap" size={17} className="title-ico" /> Cash flow
        </h2>
        <span className="card-meta">Since {formatDateShort(plan.startDate)}</span>
      </div>

      <div className="cf-list">
        <div className="cf-row wd">
          <span className="cf-lbl">
            <Icon name="arrowUp" size={13} strokeWidth={2.2} /> Withdrawn
          </span>
          <span className={`cf-val ${withdrawn > 0.5 ? 'wd' : 'zero'}`}>
            {formatSmartMoney(withdrawn, plan.currency)}
          </span>
        </div>
        <div className="cf-row dep">
          <span className="cf-lbl">
            <Icon name="arrowDown" size={13} strokeWidth={2.2} /> Re-deposited
          </span>
          <span className={`cf-val ${deposited > 0.5 ? 'dep' : 'zero'}`}>
            {formatSmartMoney(deposited, plan.currency)}
          </span>
        </div>
        <div className="cf-row avail">
          <span className="cf-lbl">
            <Icon name="wallet" size={13} strokeWidth={2} /> Withdrawn reserve
          </span>
          <span className="cf-val">{formatSmartMoney(available, plan.currency)}</span>
        </div>
        <div className="cf-row profit">
          <span className="cf-lbl">
            <Icon name="trend" size={13} strokeWidth={2} /> Net profit
          </span>
          <span className={`cf-val ${net < -0.5 ? 'neg' : 'pos'}`}>
            {net > 0.5 ? '+' : ''}
            {formatSmartMoney(net, plan.currency)}
          </span>
        </div>
      </div>

      <div className="cf-foot">
        <span className="cf-chip">
          Trading capital <b>{formatSmartMoney(capital, plan.currency)}</b>
        </span>
      </div>

      <p className="grid-note">
        Withdrawn money sits outside trading capital, so hour targets shrink by what you take out. If capital gets
        wiped out, re-deposit from your withdrawn reserve and compounding restarts from the new balance.
      </p>
    </section>
  );
}
