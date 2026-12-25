import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { todayKey } from './lib/dates';
import { formatMoney } from './lib/format';
import { PERIOD_LABEL, computeLedger } from './lib/goal';
import { loadState, saveState } from './lib/storage';
import { BrandMark, Icon } from './components/ui';
import Onboarding from './components/Onboarding';
import Hero from './components/Hero';
import AddEntry from './components/AddEntry';
import PeriodCards from './components/PeriodCards';
import WeekChart from './components/WeekChart';
import TargetGrid from './components/TargetGrid';
import History from './components/History';
import SettingsModal from './components/SettingsModal';

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [data, setData] = useState(() => {
    const loaded = loadState();
    return loaded && loaded.goal ? loaded : { goal: null, entries: [] };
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

  const goal = data.goal;
  const entries = data.entries;

  const ledger = useMemo(() => (goal ? computeLedger(goal, entries, today) : null), [goal, entries, today]);

  const handleCreate = (g) => {
    setData({ goal: g, entries: [] });
    setSelectedDate(today);
    showToast('ပန်းတိုင်သတ်မှတ်ပြီးပါပြီ — ယနေ့မှ စတင်ပါပြီ');
  };

  const handleAdd = ({ date, amount, note, type }) => {
    const exp = type === 'expense';
    setData((d) => ({
      ...d,
      entries: [
        ...d.entries,
        { id: uid(), date, amount, note: (note || '').trim(), type: exp ? 'expense' : 'income', createdAt: new Date().toISOString() },
      ],
    }));
    showToast(`${exp ? '−' : '+'}${formatMoney(amount, goal.currency)} ထည့်ပြီးပါပြီ`);
  };

  const handleRemove = (id) => {
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
    showToast('ဖျက်ပြီးပါပြီ');
  };

  const handlePickDate = (date) => {
    setSelectedDate(date);
    addCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveGoal = (g) => {
    setData((d) => ({ ...d, goal: { ...d.goal, ...g } }));
    setSettingsOpen(false);
    showToast('ပန်းတိုင် ပြင်ဆင်ပြီးပါပြီ');
  };

  const handleRestart = () => {
    setData((d) => ({ ...d, goal: { ...d.goal, startDate: today }, entries: [] }));
    setSelectedDate(today);
    setSettingsOpen(false);
    showToast('ဒီနေ့ကနေ အသစ်ပြန်စပါပြီ');
  };

  if (!goal) return <Onboarding onCreate={handleCreate} />;

  return (
    <div className="app">
      <header className="topbar">
        <BrandMark withName />
        <button type="button" className="icon-btn" onClick={() => setSettingsOpen(true)} aria-label="ဆက်တင်">
          <Icon name="gear" size={18} />
        </button>
      </header>

      <main className="stack">
        <Hero ledger={ledger} goal={goal} today={today} />
        <AddEntry
          innerRef={addCardRef}
          goal={goal}
          today={today}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          entries={entries}
          onAdd={handleAdd}
          onRemove={handleRemove}
        />
        <PeriodCards ledger={ledger} goal={goal} today={today} />
        <WeekChart ledger={ledger} goal={goal} today={today} onPickDate={handlePickDate} />
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">
              <Icon name="target" size={17} className="title-ico" /> ပန်းတိုင် အသေးစိတ်
            </h2>
            <span className="card-meta">
              {PERIOD_LABEL[goal.period]} {formatMoney(goal.amount, goal.currency)}
            </span>
          </div>
          <TargetGrid targets={ledger.targets} currency={goal.currency} hoursPerDay={goal.hoursPerDay} />
          <p className="grid-note">
            တစ်နေ့ {goal.hoursPerDay} နာရီ အလုပ်လုပ်မယ်လို့ ယူဆပြီး တစ်နာရီပန်းတိုင်ကို တွက်ထားပါတယ်။
          </p>
        </section>
        <History
          ledger={ledger}
          goal={goal}
          entries={entries}
          onPickDate={handlePickDate}
          onRemove={handleRemove}
        />
      </main>

      {settingsOpen && (
        <SettingsModal
          goal={goal}
          today={today}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSaveGoal}
          onRestart={handleRestart}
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
