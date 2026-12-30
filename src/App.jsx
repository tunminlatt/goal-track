import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { todayKey } from './lib/dates';
import { formatMoney } from './lib/format';
import { computeLedger } from './lib/plan';
import { loadState, saveState, exportState, importState } from './lib/storage';
import { BrandMark, Icon } from './components/ui';
import Onboarding from './components/Onboarding';
import Hero from './components/Hero';
import AddEntry from './components/AddEntry';
import SafeWithdraw from './components/SafeWithdraw';
import LossCheck from './components/LossCheck';
import RiskSizing from './components/RiskSizing';
import Cashflow from './components/Cashflow';
import Projection from './components/Projection';
import PeriodCards from './components/PeriodCards';
import WeekChart from './components/WeekChart';
import History from './components/History';
import SettingsModal from './components/SettingsModal';

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [data, setData] = useState(() => {
    const loaded = loadState();
    return loaded && loaded.plan
      ? {
          plan: loaded.plan,
          entries: loaded.entries,
          skips: Array.isArray(loaded.skips) ? loaded.skips : [],
        }
      : { plan: null, entries: [], skips: [] };
  });
  const [today, setToday] = useState(() => todayKey());
  const [selectedDate, setSelectedDate] = useState(() => todayKey());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const addCardRef = useRef(null);

  useEffect(() => {
    saveState(data);
  }, [data]);

  useEffect(() => {
    const tick = () => {
      const k = todayKey();
      setToday((prev) => (prev === k ? prev : k));
    };
    const id = setInterval(tick, 30000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  useEffect(() => {
    setSelectedDate(today);
  }, [today]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const plan = data.plan;
  const entries = data.entries;
  const skips = data.skips || [];

  const ledger = useMemo(() => (plan ? computeLedger(plan, entries, today, skips) : null), [plan, entries, today, skips]);

  const handleCreate = (p) => {
    setData({ plan: p, entries: [], skips: [] });
    setSelectedDate(today);
    showToast('Plan set — compounding starts today');
  };

  const handleAdd = ({ date, amount, note, type }) => {
    const valid = ['income', 'expense', 'withdraw', 'deposit'].includes(type) ? type : 'income';
    setData((d) => ({
      ...d,
      entries: [
        ...d.entries,
        { id: uid(), date, amount, note: (note || '').trim(), type: valid, createdAt: new Date().toISOString() },
      ],
    }));
    const money = formatMoney(amount, plan.currency);
    const msg =
      valid === 'withdraw'
        ? `${money} withdrawn`
        : valid === 'deposit'
          ? `${money} deposited`
          : `${valid === 'expense' ? '−' : '+'}${money} added`;
    showToast(msg);
  };

  const handleRemove = (id) => {
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
    showToast('Entry removed');
  };

  const handleToggleSkip = (date) => {
    const skipping = !skips.includes(date);
    setData((d) => {
      const list = d.skips || [];
      return {
        ...d,
        skips: list.includes(date) ? list.filter((x) => x !== date) : [...list, date],
      };
    });
    showToast(skipping ? 'Day skipped — capital carries over' : 'Day unskipped');
  };

  const handlePickDate = (date) => {
    setSelectedDate(date);
    addCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSavePlan = (p) => {
    setData((d) => ({ ...d, plan: { ...d.plan, ...p } }));
    setSettingsOpen(false);
    showToast('Plan updated');
  };

  const handleRiskChange = (patch) => {
    setData((d) => ({ ...d, plan: { ...d.plan, ...patch } }));
  };

  const handleRestart = () => {
    setData((d) => ({ ...d, plan: { ...d.plan, startDate: today }, entries: [], skips: [] }));
    setSelectedDate(today);
    setSettingsOpen(false);
    showToast('Restarted from today');
  };

  const handleExport = () => {
    const ok = exportState();
    if (ok) showToast('Backup downloaded');
    else showToast('Nothing to back up yet');
  };

  const handleImport = async (file) => {
    try {
      await importState(file);
      const reloaded = loadState();
      setData({
        plan: reloaded?.plan ?? null,
        entries: reloaded?.entries ?? [],
        skips: Array.isArray(reloaded?.skips) ? reloaded.skips : [],
      });
      showToast('Backup restored — data reloaded');
    } catch {
      showToast('Import failed — invalid backup file');
    }
  };

  if (!plan) return <Onboarding onCreate={handleCreate} />;

  return (
    <div className="app">
      <header className="topbar">
        <BrandMark withName />
        <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label="Settings">
          <Icon name="gear" size={18} />
        </button>
      </header>

      <main className="stack">
        <Hero ledger={ledger} plan={plan} today={today} />
        <AddEntry
          innerRef={addCardRef}
          plan={plan}
          today={today}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          entries={entries}
          ledger={ledger}
          skippedDates={skips}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onToggleSkip={handleToggleSkip}
        />
        <SafeWithdraw ledger={ledger} plan={plan} />
        <LossCheck ledger={ledger} plan={plan} />
        <RiskSizing ledger={ledger} plan={plan} onRiskChange={handleRiskChange} />
        <Cashflow ledger={ledger} plan={plan} />
        <Projection ledger={ledger} plan={plan} today={today} />
        <PeriodCards ledger={ledger} plan={plan} today={today} />
        <WeekChart ledger={ledger} plan={plan} today={today} onPickDate={handlePickDate} />
        <History
          ledger={ledger}
          plan={plan}
          entries={entries}
          onPickDate={handlePickDate}
          onRemove={handleRemove}
          onToggleSkip={handleToggleSkip}
        />
      </main>

      {settingsOpen && (
        <SettingsModal
          plan={plan}
          today={today}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSavePlan}
          onRestart={handleRestart}
          onExport={handleExport}
          onImport={handleImport}
        />
      )}

      {toast && (
        <div className="toast" key={toast.id} role="status">
          <span className="t-ico">
            <Icon name="check" size={12} strokeWidth={3} />
          </span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
