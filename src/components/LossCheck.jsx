import { formatRate, formatSmartMoney } from '../lib/format';
import { lossCheck } from '../lib/plan';
import { Icon } from './ui';

export default function LossCheck({ ledger, plan }) {
  const { base, capital, reserve, net, loss, afterLoss, cushion, hoursToBase, wipedInOne, streak, vsStartIfWiped } =
    lossCheck(ledger, plan);
  const money = (v) => formatSmartMoney(v, plan.currency);
  const hasCapital = capital > 0.5;
  const hasTarget = loss > 0.5;
  const rateText = `×${formatRate(ledger.mult)}/hr`;

  let heroLabel = 'One lost hour';
  let heroVal;
  let heroDesc;
  if (!hasCapital) {
    heroLabel = 'No capital at risk';
    heroVal = money(0);
    heroDesc =
      reserve > 0.5
        ? `Nothing left to lose in trading — your ${money(reserve)} withdrawn stays yours. Re-deposit to restart.`
        : 'Nothing left to lose in trading. Re-deposit to restart.';
  } else if (!hasTarget) {
    heroLabel = 'At risk on a loss';
    heroVal = money(capital);
    heroDesc = `At ${rateText} there's no hour target — whatever an hour loses comes straight out of your capital.`;
  } else if (wipedInOne) {
    heroVal = `${money(capital)} → 0`;
    heroDesc = `Losing the hour target (${money(loss)}) wipes your capital in one hour${
      reserve > 0.5 ? ` — you still keep ${money(reserve)} withdrawn` : ''
    }.`;
  } else if (afterLoss >= base - 0.5) {
    heroVal = `${money(capital)} → ${money(afterLoss)}`;
    heroDesc =
      afterLoss > base + 0.5
        ? `Losing the hour target (${money(loss)}) still leaves you above your ${money(base)} base — ${money(afterLoss - base)} stays safe to withdraw.`
        : `Losing the hour target (${money(loss)}) leaves you right at your ${money(base)} base — nothing to withdraw, but no hole to climb out of.`;
  } else if (Number.isFinite(hoursToBase)) {
    heroVal = `${money(capital)} → ${money(afterLoss)}`;
    heroDesc = `Losing the hour target (${money(loss)}) drops you below your ${money(base)} base — back to base in ${hoursToBase} winning ${
      hoursToBase === 1 ? 'hour' : 'hours'
    } at ${rateText}.`;
  } else {
    heroVal = `${money(capital)} → ${money(afterLoss)}`;
    heroDesc = `Losing the hour target (${money(loss)}) drops you below your ${money(base)} base.`;
  }

  const meta = !hasCapital ? 'No capital at risk' : hasTarget ? `If an hour loses ${money(loss)}` : `No hour target at ${rateText}`;

  const rows = [];
  if (hasCapital && hasTarget) {
    rows.push({
      key: 'streak',
      label: 'Losing streak',
      val: `${streak} ${streak === 1 ? 'hour' : 'hours'} in a row`,
      valCls: 'warn',
      sub: `Losing ${money(loss)} every hour in a row wipes your ${money(capital)} trading capital.`,
    });
  }
  rows.push({
    key: 'cushion',
    label: 'Loss cushion',
    val: money(cushion),
    valCls: cushion > 0.5 ? 'ok' : 'zero',
    sub:
      cushion > 0.5
        ? `Losses you can absorb and still be at your ${money(base)} starting capital.`
        : net < -0.5
          ? `You're ${money(-net)} below your starting capital — losses now put you further behind.`
          : 'No cushion yet — the next loss puts you below your starting capital.',
  });
  const wipeFlat = Math.abs(vsStartIfWiped) <= 0.5;
  rows.push({
    key: 'wipe',
    label: 'If wiped out now',
    val: wipeFlat ? money(0) : `${vsStartIfWiped > 0 ? '+' : '−'}${money(Math.abs(vsStartIfWiped))}`,
    valCls: wipeFlat ? 'zero' : vsStartIfWiped > 0 ? 'ok' : 'bad',
    sub:
      reserve > 0.5
        ? `Net vs your ${money(base)} start — you keep ${money(reserve)} withdrawn. Re-deposit any amount to restart.`
        : `Net vs your ${money(base)} start — nothing withdrawn yet, so the whole base goes.`,
  });

  return (
    <section className="card">
      <div className="card-head">
        <h2 className="card-title">
          <Icon name="alert" size={17} className="title-ico" /> Loss check
        </h2>
        <span className="card-meta">{meta}</span>
      </div>

      <div className={`lc-hero ${hasCapital ? '' : 'calm'}`}>
        <div className="lc-hero-label">
          <Icon name="arrowDown" size={12} strokeWidth={2.4} /> {heroLabel}
        </div>
        <div className="lc-hero-val">{heroVal}</div>
        <div className="lc-hero-desc">{heroDesc}</div>
      </div>

      <div className="lc-list">
        {rows.map((r) => (
          <div className="lc-item" key={r.key}>
            <div className="lc-row">
              <span className="lc-lbl">{r.label}</span>
              <span className={`lc-val ${r.valCls}`}>{r.val}</span>
            </div>
            <div className="lc-sub">{r.sub}</div>
          </div>
        ))}
      </div>

      <p className="grid-note">
        Losses come straight out of trading capital — one bad hour costs the hour target. Withdraw profit above your base
        after each hit hour so losses only hit the base, and if capital is wiped out, re-deposit from your withdrawn
        reserve to restart.
      </p>
    </section>
  );
}
