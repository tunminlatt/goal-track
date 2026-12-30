import { useState } from 'react';
import { currencyOf, formatCompact, formatNum, formatRate, formatSmartMoney } from '../lib/format';
import { cleanDec } from '../lib/input';
import { DEFAULT_RISK, riskPlan, riskSettings } from '../lib/plan';
import { Icon } from './ui';

const FIELDS = [
  { key: 'riskPct', label: 'Risk / trade', max: 10, dot: '#ff9f0a', ring: 'rgba(255, 159, 10, 0.24)' },
  { key: 'stopPct', label: 'Cut-loss', max: 50, dot: '#ff453a', ring: 'rgba(255, 69, 58, 0.24)' },
  { key: 'dailyLossPct', label: 'Daily stop', max: 50, dot: '#af52de', ring: 'rgba(175, 82, 222, 0.24)' },
];

const round1 = (v) => Math.round(v * 10) / 10;

function bigMoney(v, currency) {
  const c = currencyOf(currency);
  const abs = Math.abs(v);
  const num = abs >= 1_000_000 ? formatCompact(abs) : formatNum(abs);
  return c.suffix ? { pre: '', num, post: c.symbol } : { pre: c.symbol, num, post: '' };
}

export default function RiskSizing({ ledger, plan, onRiskChange }) {
  const settings = riskSettings(plan);
  const [draft, setDraft] = useState(() => ({
    riskPct: String(settings.riskPct),
    stopPct: String(settings.stopPct),
    dailyLossPct: String(settings.dailyLossPct),
  }));

  const rk = riskPlan(ledger, plan);
  const {
    riskPct,
    stopPct,
    dailyLossPct,
    capital,
    hasCapital,
    position,
    maxLoss,
    actualRiskPct,
    dailyLimit,
    todayLoss,
    dailyRemaining,
    stoppedToday,
    stopOutsLeft,
    hourTarget,
    rMultiple,
    wipeOuts,
  } = rk;
  const money = (v) => formatSmartMoney(v, plan.currency);

  const handleChange = (field, max) => (e) => {
    const raw = cleanDec(e.target.value, 2, 2);
    setDraft((d) => ({ ...d, [field.key]: raw }));
    const n = Number(raw);
    if (raw !== '' && Number.isFinite(n) && n > 0) {
      onRiskChange({ [field.key]: Math.min(max, n) });
    }
  };

  const handleBlur = (field) => () => {
    setDraft((d) => ({ ...d, [field.key]: String(settings[field.key]) }));
  };

  const tone = !hasCapital ? 'calm' : stoppedToday ? 'stop' : 'live';
  const statusText = tone === 'calm' ? 'No capital' : tone === 'stop' ? 'Stopped for today' : 'Sizing active';
  const big = tone === 'live' ? bigMoney(position, plan.currency) : null;

  const allocPct = capital > 0 ? Math.max(0, Math.min(100, (position / capital) * 100)) : 0;
  const spare = Math.max(0, capital - position);
  const dayPct = dailyLimit > 0 ? Math.max(0, Math.min(100, (todayLoss / dailyLimit) * 100)) : 0;
  const rShown = round1(rMultiple);
  const rRating =
    rShown <= 2
      ? { label: 'Reachable', cls: 'ok' }
      : rShown <= 5
        ? { label: 'Aggressive', cls: 'warn' }
        : { label: 'Unrealistic', cls: 'bad' };
  const gaugeMax = Math.max(5, Math.ceil(rShown - 1e-9));
  const gaugePct = gaugeMax > 0 ? Math.max(0, Math.min(100, (rShown / gaugeMax) * 100)) : 0;

  return (
    <section className="card rk-card">
      <div className="rk-head">
        <h2 className="rk-title">
          <span className="rk-title-ico">
            <Icon name="target" size={16} strokeWidth={2.1} />
          </span>
          Risk &amp; cut-loss
        </h2>
        <span className={`rk-status ${tone}`}>
          <i /> {statusText}
        </span>
      </div>

      <div className="rk-controls">
        {FIELDS.map((f) => (
          <div className="rk-ctl" key={f.key} style={{ '--rk-dot': f.dot, '--rk-ring': f.ring }}>
            <label htmlFor={`rk-${f.key}`}>
              <i /> {f.label}
            </label>
            <div className="rk-ctl-box">
              <input
                id={`rk-${f.key}`}
                inputMode="decimal"
                autoComplete="off"
                value={draft[f.key]}
                placeholder={String(DEFAULT_RISK[f.key])}
                onChange={handleChange(f, f.max)}
                onFocus={(e) => e.target.select()}
                onBlur={handleBlur(f)}
              />
              <span>%</span>
            </div>
          </div>
        ))}
      </div>

      <div className={`rk-stage ${tone}`}>
        <span className="rk-orb rk-orb-a" aria-hidden="true" />
        <span className="rk-orb rk-orb-b" aria-hidden="true" />

        <div className="rk-stage-head">
          <span className="rk-eyebrow">
            {tone === 'stop' ? 'Daily stop hit' : tone === 'calm' ? 'Trading capital' : 'Position size · per trade'}
          </span>
          {tone === 'live' && <span className="rk-chip">1R = {money(maxLoss)}</span>}
          {tone === 'stop' && <span className="rk-chip">Daily {formatRate(dailyLossPct)}%</span>}
        </div>

        {tone === 'live' ? (
          <>
            <div className="rk-stage-val">
              {big.pre && <span className="rk-unit">{big.pre}</span>}
              {big.num}
              {big.post && <span className="rk-unit">{big.post}</span>}
            </div>
            <p className="rk-stage-desc">
              Risk <b>{money(maxLoss)}</b> ({formatRate(actualRiskPct)}% of capital) per trade · cut at{' '}
              <b>−{formatRate(stopPct)}%</b> from entry{rk.capped ? ' · capped at capital, no leverage' : ''}.
            </p>
            <div className="rk-alloc">
              <div className="rk-alloc-bar">
                <span className="rk-alloc-fill" style={{ width: `${allocPct}%` }} />
              </div>
              <div className="rk-alloc-legend">
                <span>
                  <i className="rk-dot-pos" /> In trade <b>{money(position)}</b>
                </span>
                <span>
                  <i className="rk-dot-free" /> Cash buffer <b>{money(spare)}</b>
                </span>
              </div>
            </div>
          </>
        ) : tone === 'stop' ? (
          <>
            <div className="rk-stage-val rk-stage-text">Stop for today</div>
            <p className="rk-stage-desc">
              Today's losses hit <b>{money(todayLoss)}</b> — your {formatRate(dailyLossPct)}% daily stop is{' '}
              <b>{money(dailyLimit)}</b>. Close the platform and start fresh tomorrow; don't try to win it back.
            </p>
          </>
        ) : (
          <>
            <div className="rk-stage-val rk-stage-text">No capital</div>
            <p className="rk-stage-desc">
              Nothing left in trading to size. Re-deposit from your withdrawn reserve to start again — sizing restarts
              with your new capital.
            </p>
          </>
        )}
      </div>

      {hasCapital && (
        <>
          <div className="rk-bento">
            <div className="rk-tile rk-tile-stop">
              <div className="rk-tile-lbl">
                <span className="rk-tile-ico">
                  <Icon name="arrowDown" size={11} strokeWidth={2.6} />
                </span>
                Cut-loss trigger
              </div>
              <div className="rk-tile-val">
                −{formatRate(stopPct)}
                <small>from entry</small>
              </div>
              <div className="rk-tile-sub">
                Exit the moment price falls {formatRate(stopPct)}% below your entry — or when the loss reaches{' '}
                {money(maxLoss)}. Never average down.
              </div>
            </div>

            <div className={`rk-tile rk-tile-risk ${actualRiskPct > 2.5 ? 'hot' : ''}`}>
              <div className="rk-tile-lbl">
                <span className="rk-tile-ico">
                  <Icon name="shield" size={11} strokeWidth={2.2} />
                </span>
                Risk per trade
              </div>
              <div className="rk-tile-val">{money(maxLoss)}</div>
              <div className="rk-tile-sub">
                {formatRate(riskPct)}% of your {money(capital)} capital. Keep it at 1–2% so a losing streak can't wipe
                you out.
              </div>
            </div>

            <div className={`rk-tile rk-tile-wide rk-tile-day ${stoppedToday ? 'hot' : ''}`}>
              <div className="rk-tile-lbl">
                <span className="rk-tile-ico">
                  <Icon name="calendar" size={11} strokeWidth={2.2} />
                </span>
                Daily loss limit
              </div>
              <div className="rk-day-row">
                <div className="rk-tile-val">
                  {money(todayLoss)}
                  <small>/ {money(dailyLimit)}</small>
                </div>
                <span className={`rk-pill ${stoppedToday ? 'bad' : todayLoss > 0.5 ? 'warn' : 'ok'}`}>
                  {stoppedToday
                    ? 'Limit hit'
                    : todayLoss > 0.5
                      ? `${money(dailyRemaining)} left`
                      : `${formatRate(dailyLossPct)}% of day's capital`}
                </span>
              </div>
              <div className="rk-progress">
                <span
                  className={`rk-progress-fill ${stoppedToday ? 'bad' : todayLoss > 0.5 ? 'warn' : ''}`}
                  style={{ width: `${dayPct}%` }}
                />
              </div>
              <div className="rk-tile-sub">
                {stoppedToday
                  ? `Limit reached — stop trading for today. It resets tomorrow at ${formatRate(dailyLossPct)}% of the day's starting capital.`
                  : stopOutsLeft > 0
                    ? `Room for about ${stopOutsLeft} more full stop-out${stopOutsLeft === 1 ? '' : 's'} in today's ${money(dailyRemaining)}. Once today's loss hits ${money(dailyLimit)}, stop until tomorrow.`
                    : `Only ${money(dailyRemaining)} of room left today. Once today's loss hits ${money(dailyLimit)}, stop until tomorrow.`}
              </div>
            </div>

            {rMultiple > 0 && (
              <div className="rk-tile rk-tile-wide rk-tile-r">
                <div className="rk-tile-lbl">
                  <span className="rk-tile-ico">
                    <Icon name="trend" size={11} strokeWidth={2.2} />
                  </span>
                  Hour target in risk
                </div>
                <div className="rk-day-row">
                  <div className="rk-tile-val">
                    {formatRate(rShown)}
                    <small>R</small>
                  </div>
                  <span className={`rk-pill ${rRating.cls}`}>{rRating.label}</span>
                </div>
                <div className="rk-gauge">
                  <span className="rk-gauge-marker" style={{ left: `clamp(6px, ${gaugePct}%, calc(100% - 6px))` }} />
                </div>
                <div className="rk-gauge-scale">
                  <span>1R</span>
                  <span>{gaugeMax}R</span>
                </div>
                <div className="rk-tile-sub">
                  To hit your {money(hourTarget)} hour target while risking {money(maxLoss)} per trade, a winner must
                  make {formatRate(rShown)}× your risk. Lower the hourly rate or the risk if that's a stretch.
                </div>
              </div>
            )}
          </div>

          <div className="rk-foot">
            <span className="rk-foot-ico">
              <Icon name="shield" size={13} />
            </span>
            <span>
              <b>{wipeOuts} stop-outs in a row</b> would empty your capital — the daily stop cuts you off long before
              that.
            </span>
          </div>
        </>
      )}

      <p className="grid-note">
        Nobody wins every trade. Set the cut-loss before you enter, size the position so a stop-out costs only{' '}
        {formatRate(riskPct)}% of capital, never add to a loser — and when the daily stop hits, close the platform until
        tomorrow.
      </p>
    </section>
  );
}
