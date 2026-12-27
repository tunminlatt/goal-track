import { useEffect, useState } from 'react';
import { CURRENCY_LIST, formatMoney, formatRate } from '../lib/format';
import { formatDateShort } from '../lib/dates';
import { cleanDec, cleanInt } from '../lib/input';
import { projectionFrom } from '../lib/plan';
import { Icon } from './ui';
import TargetGrid from './TargetGrid';

export default function SettingsModal({ plan, today, onClose, onSave, onRestart, onExport, onImport }) {
  const [capital, setCapital] = useState(String(plan.capital));
  const [currency, setCurrency] = useState(plan.currency);
  const [rate, setRate] = useState(String(plan.hourlyRate));
  const [hours, setHours] = useState(String(plan.hoursPerDay));
  const [confirming, setConfirming] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importMsg, setImportMsg] = useState(null);

  const handleExport = () => {
    onExport();
    setImportMsg('Backup downloaded');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFile(file);
    setImportMsg(null);
  };

  const handleImport = async () => {
    if (!importFile) return;
    setImporting(true);
    try {
      await onImport(importFile);
      setImportMsg('Backup restored — reload to apply');
      setImportFile(null);
    } catch (err) {
      setImportMsg(err.message || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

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

  const capitalNum = Number(capital);
  const rateNum = Number(rate);
  const hoursNum = Number(hours);
  const valid = capitalNum > 0 && rateNum > 1 && rateNum <= 1000 && hoursNum >= 1 && hoursNum <= 24;
  const next = { capital: capitalNum, hourlyRate: rateNum, hoursPerDay: hoursNum, currency };
  const targets = projectionFrom(capitalNum, next);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) return;
    onSave(next);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Edit plan">
        <div className="modal-head">
          <h2>Edit plan</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={submit}>
          <div className="field">
            <label htmlFor="set-capital">Starting capital</label>
            <div className="amount-field">
              <input
                id="set-capital"
                inputMode="numeric"
                autoComplete="off"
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
              <label htmlFor="set-rate">Hourly growth</label>
              <div className="text-field">
                <input
                  id="set-rate"
                  inputMode="decimal"
                  autoComplete="off"
                  value={rate}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setRate(cleanDec(e.target.value, 3, 2))}
                />
                <span className="affix">×</span>
              </div>
            </div>
            <div className="field">
              <label htmlFor="set-hours">Trading hours / day</label>
              <div className="text-field">
                <input
                  id="set-hours"
                  inputMode="decimal"
                  autoComplete="off"
                  value={hours}
                  onChange={(e) => setHours(cleanDec(e.target.value, 2, 1))}
                />
                <span className="affix">hrs</span>
              </div>
            </div>
          </div>

          {valid && (
            <div className="ob-preview">
              <div className="ob-preview-title">
                <Icon name="trend" size={14} /> {formatMoney(capitalNum, currency)} × {formatRate(rateNum)} per hour ·{' '}
                {hoursNum} hrs/day
              </div>
              <TargetGrid targets={targets} currency={currency} />
            </div>
          )}

          <p className="modal-note">
            All days since the start date ({formatDateShort(plan.startDate)}) are recalculated with the new plan.
          </p>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={!valid}>
              <Icon name="check" size={17} strokeWidth={2.2} /> Save
            </button>
          </div>
        </form>

        <div className="danger-zone">
          <div className="danger-title">Start over from today</div>
          {!confirming ? (
            <>
              <p className="danger-desc">
                Deletes all entries and skipped days, and restarts compounding from today. Your capital, rate and hours
                stay as they are.
              </p>
              <button type="button" className="btn-danger-ghost" onClick={() => setConfirming(true)}>
                <Icon name="restart" size={14} /> Restart from today
              </button>
            </>
          ) : (
            <div className="confirm-box">
              <p>
                This deletes all entries and skipped days, and restarts compounding from today ({formatDateShort(today)}).
                This can't be undone.
              </p>
              <div className="confirm-actions">
                <button type="button" className="btn-danger" onClick={onRestart}>
                  Yes, delete &amp; restart
                </button>
                <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="backup-zone">
          <div className="danger-title">Backup &amp; restore</div>
          <p className="danger-desc">
            Your data is stored locally in your browser. Export a JSON backup to keep a copy, or import a backup to
            restore it on this device.
          </p>
          <div className="confirm-actions" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn-secondary btn-sm" onClick={handleExport} disabled={importing}>
              <Icon name="arrowDown" size={14} strokeWidth={2} /> Export backup
            </button>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                style={{ display: 'none' }}
              />
              <button type="button" className="btn-secondary btn-sm" disabled={importing || !onImport}>
                <Icon name="arrowUp" size={14} strokeWidth={2} /> Import backup
              </button>
            </label>
            {importing && <span style={{ fontSize: 11, color: '#5d6270' }}>{importMsg || 'Importing…'}</span>}
            {!importing && importMsg && <span style={{ fontSize: 11, color: '#1a9c4b' }}>{importMsg}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
