import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  IndianRupee,
  Layers,
  Plus,
  Share2,
  Trash2,
  TrendingUp,
  Users,
  Volume2,
} from 'lucide-react';
import { AppDatabase, Batch, ScreenName } from '../types';
import {
  formatDate,
  isHoliday,
  money,
  monthName,
  pendingOf,
  todayStr,
  totalPending,
  ymLabel,
} from '../utils/dateAndFee';
import { WEEKDAYS_SHORT_EN, WEEKDAYS_SHORT_HI, tr } from '../i18n';
import { playBellChime } from '../utils/sound';
import {
  NeuToggle,
  SquircleIcon,
  StudentAvatar,
  WaveSubHeader,
} from './NeumorphicUI';

export function BatchesScreen({
  db,
  onBack,
  onNavigate,
  onSaveBatch,
  onDeleteBatch,
  onToast,
}: {
  db: AppDatabase;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onSaveBatch: (batch: Omit<Batch, 'id'> & { id?: number }) => void;
  onDeleteBatch: (batchId: number) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const [editing, setEditing] = useState<(Partial<Batch> & { open: boolean }) | null>(null);

  const openNew = () =>
    setEditing({ open: true, name: '', timing: '', startTime: '08:00', endTime: '09:30' });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.name?.trim()) {
      onToast(tr(lang, 'बैच का नाम लिखें', 'Enter batch name'));
      return;
    }
    onSaveBatch({
      id: editing.id,
      name: editing.name.trim(),
      timing: editing.timing?.trim() || `${editing.startTime || ''} - ${editing.endTime || ''}`,
      startTime: editing.startTime || '',
      endTime: editing.endTime || '',
    });
    setEditing(null);
  };

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'बैच प्रबंधन', 'Batch Management')}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={openNew}
            className="w-10 h-10 rounded-[14px] bg-white/15 border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-4">
        <button
          type="button"
          onClick={openNew}
          className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center gap-3.5 text-left cursor-pointer"
        >
          <SquircleIcon icon={<Layers className="w-5 h-5" />} tone="amber" size="sm" />
          <div>
            <p className="font-bold text-sm">{tr(lang, 'नया बैच बनाएं', 'Create New Batch')}</p>
            <p className="text-xs text-[var(--neu-muted)]">
              {tr(lang, 'बैच का नाम, समय और विद्यार्थी जोड़ें', 'Add batch name, timing & students')}
            </p>
          </div>
        </button>

        <div className="space-y-3">
          {db.batches.length === 0 ? (
            <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'अभी कोई बैच नहीं बना है', 'No batches yet')}
            </div>
          ) : (
            db.batches.map((b) => {
              const count = db.students.filter((s) => s.batchId === b.id && s.active).length;
              return (
                <div
                  key={b.id}
                  className="neu-card rounded-[22px] p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate('BATCH_VIEW', b.id)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <p className="font-bold text-sm sm:text-base truncate">{b.name}</p>
                    <p className="text-xs text-[var(--neu-muted)] mt-0.5">
                      {tr(lang, 'समय', 'Timing')}: {b.timing || '—'} ·{' '}
                      {tr(lang, 'विद्यार्थी', 'Students')}: {count}
                    </p>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...b, open: true })}
                      className="neu-card-sm w-9 h-9 rounded-[12px] flex items-center justify-center text-blue-600 dark:text-sky-400 cursor-pointer"
                      aria-label="Edit batch"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBatch(b.id)}
                      className="neu-card-sm w-9 h-9 rounded-[12px] flex items-center justify-center text-rose-500 cursor-pointer"
                      aria-label="Delete batch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {editing?.open && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-md w-full p-5 space-y-4"
          >
            <h3 className="text-base font-bold">
              {editing.id
                ? tr(lang, 'बैच संपादित करें', 'Edit Batch')
                : tr(lang, 'नया बैच', 'New Batch')}
            </h3>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1">
                {tr(lang, 'बैच का नाम *', 'Batch Name *')}
              </label>
              <input
                type="text"
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder={tr(lang, 'जैसे: Morning Batch', 'e.g. Morning Batch')}
                className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1">
                {tr(lang, 'समय विवरण', 'Timing Label')}
              </label>
              <input
                type="text"
                value={editing.timing || ''}
                onChange={(e) => setEditing({ ...editing, timing: e.target.value })}
                placeholder="4:00 PM - 5:30 PM"
                className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1">
                  {tr(lang, 'शुरू समय', 'Start Time')}
                </label>
                <input
                  type="time"
                  value={editing.startTime || ''}
                  onChange={(e) => setEditing({ ...editing, startTime: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-[14px] text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1">
                  {tr(lang, 'अंत समय', 'End Time')}
                </label>
                <input
                  type="time"
                  value={editing.endTime || ''}
                  onChange={(e) => setEditing({ ...editing, endTime: e.target.value })}
                  className="neu-inset w-full px-3 py-2 rounded-[14px] text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="neu-card-sm px-4 py-2 rounded-[12px] text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'रद्द करें', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-[12px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'सेव करें', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function BatchViewScreen({
  db,
  batchId,
  onBack,
  onNavigate,
}: {
  db: AppDatabase;
  batchId: number;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
}) {
  const lang = db.settings.lang;
  const batch = db.batches.find((b) => b.id === batchId);
  const students = db.students.filter((s) => s.batchId === batchId && s.active);

  if (!batch) return null;

  return (
    <div className="pb-28">
      <WaveSubHeader title={batch.name} subtitle={batch.timing} onBack={onBack} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-3">
        {students.length === 0 ? (
          <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
            {tr(lang, 'इस बैच में अभी कोई विद्यार्थी नहीं है', 'No students in this batch yet')}
          </div>
        ) : (
          students.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNavigate('STUDENT_DETAIL', s.id)}
              className="w-full neu-card neu-press rounded-[20px] p-3.5 flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <StudentAvatar id={s.id} name={s.name} photo={s.photo} size={42} />
                <div>
                  <p className="font-semibold text-sm">{s.name}</p>
                  <p className="text-xs text-[var(--neu-muted)]">
                    {tr(lang, 'कक्षा', 'Class')} {s.studentClass || '—'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-rose-500 tabular-nums">
                {pendingOf(db, s) > 0 ? money(pendingOf(db, s)) : ''}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export function CalendarScreen({
  db,
  onBack,
  onToggleWeeklyOff,
  onAddHoliday,
  onToggleHoliday,
  onToggleAllHolidays,
  onDeleteHoliday,
  onToast,
}: {
  db: AppDatabase;
  onBack: () => void;
  onToggleWeeklyOff: (day0to6: number) => void;
  onAddHoliday: (date: string, name: string) => void;
  onToggleHoliday: (id: number) => void;
  onToggleAllHolidays: (active: boolean) => void;
  onDeleteHoliday: (id: number) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth()); // 0..11
  const [year, setYear] = useState(now.getFullYear());
  const [addModal, setAddModal] = useState<{ date: string; name: string } | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const today = todayStr();

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const short7 = lang === 'en' ? WEEKDAYS_SHORT_EN : WEEKDAYS_SHORT_HI;
  const allOn = db.holidays.length > 0 && db.holidays.every((h) => h.active);

  const saveNewHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModal?.name.trim()) {
      onToast(tr(lang, 'छुट्टी का नाम लिखें', 'Enter holiday name'));
      return;
    }
    onAddHoliday(addModal.date, addModal.name.trim());
    setAddModal(null);
  };

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'कैलेंडर और छुट्टियाँ', 'Calendar & Holidays')}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={() => setAddModal({ date: today, name: '' })}
            className="w-10 h-10 rounded-[14px] bg-white/15 border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        {/* Monthly Grid */}
        <div className="neu-card rounded-[24px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="neu-card-sm w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-bold text-base">
              {monthName(lang, month + 1)} {year}
            </h2>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="neu-card-sm w-9 h-9 rounded-[12px] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--neu-muted)]">
            {short7.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = formatDate(new Date(year, month, dayNum));
              const hol = isHoliday(db, dateStr);
              const isToday = dateStr === today;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setAddModal({ date: dateStr, name: '' })}
                  className={`h-10 rounded-[12px] text-xs font-bold tabular-nums transition-all cursor-pointer ${
                    isToday
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md'
                      : hol
                        ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                        : 'neu-card-sm hover:opacity-80'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weekly Off Days */}
        <div className="neu-card rounded-[24px] p-4 space-y-3">
          <h3 className="text-sm font-bold">
            {tr(lang, 'साप्ताहिक छुट्टी (टैप करके बदलें)', 'Weekly Holiday (Tap to toggle)')}
          </h3>
          <div className="grid grid-cols-7 gap-1.5">
            {short7.map((label, idx) => {
              const isOff = db.settings.weeklyOffDays.includes(idx);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => onToggleWeeklyOff(idx)}
                  className={`py-2.5 rounded-[13px] text-xs font-bold flex flex-col items-center gap-0.5 cursor-pointer transition-all ${
                    isOff
                      ? 'bg-rose-500/18 text-rose-500 border border-rose-500/30'
                      : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                  }`}
                >
                  <span>{label}</span>
                  <span>{isOff ? '✕' : '✓'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Special Holidays */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold">
              {tr(lang, 'विशेष छुट्टियाँ', 'Special Holidays')}
            </h3>
            {db.holidays.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--neu-muted)]">
                  {tr(lang, 'सभी चालू', 'All On')}
                </span>
                <NeuToggle checked={allOn} onChange={onToggleAllHolidays} />
              </div>
            )}
          </div>

          {db.holidays.length === 0 ? (
            <div className="neu-card rounded-[20px] p-5 text-center text-xs text-[var(--neu-muted)]">
              {tr(lang, 'कोई विशेष छुट्टी नहीं जोड़ी गई', 'No special holidays added')}
            </div>
          ) : (
            db.holidays.map((h) => (
              <div
                key={h.id}
                className="neu-card rounded-[20px] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SquircleIcon
                    icon={<CalendarDays className="w-4 h-4" />}
                    tone={h.active ? 'purple' : 'slate'}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{h.name}</p>
                    <p className="text-xs text-[var(--neu-muted)]">{h.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <NeuToggle checked={h.active} onChange={() => onToggleHoliday(h.id)} />
                  <button
                    type="button"
                    onClick={() => onDeleteHoliday(h.id)}
                    className="neu-card-sm w-9 h-9 rounded-[12px] flex items-center justify-center text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {addModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setAddModal(null)}
        >
          <form
            onSubmit={saveNewHoliday}
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-sm w-full p-5 space-y-4"
          >
            <h3 className="text-base font-bold">
              {tr(lang, 'विशेष छुट्टी जोड़ें', 'Add Special Holiday')}
            </h3>
            <input
              type="date"
              value={addModal.date}
              onChange={(e) => setAddModal({ ...addModal, date: e.target.value })}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <input
              type="text"
              value={addModal.name}
              onChange={(e) => setAddModal({ ...addModal, name: e.target.value })}
              placeholder={tr(lang, 'छुट्टी का नाम (जैसे: दीवाली)', 'Holiday name (e.g. Diwali)')}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModal(null)}
                className="neu-card-sm px-4 py-2 rounded-[12px] text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'रद्द करें', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-[12px] bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'जोड़ें', 'Add')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function ReportsScreen({
  db,
  onBack,
  onNavigate,
  onToast,
}: {
  db: AppDatabase;
  onBack: () => void;
  onNavigate: (screen: ScreenName) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const activeCount = db.students.filter((s) => s.active).length;
  const totalIncome = db.fees.reduce((sum, f) => sum + f.amountPaid, 0);
  const ym = todayStr().substring(0, 7);
  const monthIncome = db.fees
    .filter((f) => f.paidDate.startsWith(ym))
    .reduce((sum, f) => sum + f.amountPaid, 0);
  const pend = totalPending(db);
  const attTotal = db.attendance.length;
  const attPres = db.attendance.filter(
    (a) => a.status === 'Present' || a.status === 'Late'
  ).length;
  const attPct = attTotal === 0 ? '—' : `${Math.round((attPres * 100) / attTotal)}%`;

  const shareSummary = async () => {
    const text = `${db.settings.coachingName}\n${tr(lang, 'सक्रिय विद्यार्थी', 'Active Students')}: ${activeCount}\n${tr(lang, 'इस महीने की आय', 'This Month Income')}: ${money(monthIncome)}\n${tr(lang, 'कुल प्राप्त फीस', 'Total Income')}: ${money(totalIncome)}\n${tr(lang, 'कुल बकाया फीस', 'Total Pending')}: ${money(pend)}\n${tr(lang, 'औसत उपस्थिति', 'Avg Attendance')}: ${attPct}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(text);
    onToast(tr(lang, 'रिपोर्ट सारांश कॉपी हो गया ✓', 'Summary copied to clipboard ✓'));
  };

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'रिपोर्ट्स', 'Reports & Analytics')} onBack={onBack} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="neu-card rounded-[22px] p-4">
            <p className="text-xs text-[var(--neu-muted)]">
              {tr(lang, 'इस महीने की आय', 'This Month')}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {money(monthIncome)}
            </p>
          </div>
          <div className="neu-card rounded-[22px] p-4">
            <p className="text-xs text-[var(--neu-muted)]">
              {tr(lang, 'कुल बकाया फीस', 'Total Pending')}
            </p>
            <p className="mt-1 text-2xl font-bold text-rose-500 tabular-nums">
              {money(pend)}
            </p>
          </div>
          <div className="neu-card rounded-[22px] p-4">
            <p className="text-xs text-[var(--neu-muted)]">
              {tr(lang, 'सक्रिय विद्यार्थी', 'Active Students')}
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{activeCount}</p>
          </div>
          <div className="neu-card rounded-[22px] p-4">
            <p className="text-xs text-[var(--neu-muted)]">
              {tr(lang, 'औसत उपस्थिति', 'Avg Attendance')}
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-sky-400 tabular-nums">
              {attPct}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('FEE_REPORT')}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <SquircleIcon icon={<IndianRupee className="w-5 h-5" />} tone="emerald" size="sm" />
              <div className="text-left">
                <p className="font-bold text-sm">{tr(lang, 'फीस रिपोर्ट', 'Fee Report')}</p>
                <p className="text-xs text-[var(--neu-muted)]">
                  {tr(lang, 'रसीदें और छूट का पूरा विवरण', 'Receipts & waivers ledger')}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--neu-muted)]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('MONTHLY')}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <SquircleIcon icon={<TrendingUp className="w-5 h-5" />} tone="purple" size="sm" />
              <div className="text-left">
                <p className="font-bold text-sm">{tr(lang, 'मासिक आय', 'Monthly Income')}</p>
                <p className="text-xs text-[var(--neu-muted)]">
                  {tr(lang, 'महीने के अनुसार कुल कलेक्शन', 'Month-by-month fee totals')}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--neu-muted)]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ATT_REPORT')}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <SquircleIcon
                icon={<CalendarCheck2 className="w-5 h-5" />}
                tone="blue"
                size="sm"
              />
              <div className="text-left">
                <p className="font-bold text-sm">
                  {tr(lang, 'उपस्थिति रिपोर्ट', 'Attendance Report')}
                </p>
                <p className="text-xs text-[var(--neu-muted)]">
                  {tr(lang, 'हर विद्यार्थी की उपस्थिति प्रतिशत', 'Per-student attendance %')}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--neu-muted)]" />
          </button>
        </div>

        <button
          type="button"
          onClick={shareSummary}
          className="neu-press w-full py-3.5 rounded-[18px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>{tr(lang, 'सारांश शेयर / कॉपी करें', 'Share / Copy Summary')}</span>
        </button>
      </div>
    </div>
  );
}

export function MonthlyIncomeScreen({
  db,
  onBack,
}: {
  db: AppDatabase;
  onBack: () => void;
}) {
  const lang = db.settings.lang;
  const rows = useMemo(() => {
    const map = new Map<string, number>();
    db.fees.forEach((f) => {
      const ym = f.paidDate.substring(0, 7);
      map.set(ym, (map.get(ym) || 0) + f.amountPaid);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [db.fees]);

  const maxVal = Math.max(1, ...rows.map((r) => r[1]));

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'मासिक आय', 'Monthly Income')} onBack={onBack} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-3">
        {rows.length === 0 ? (
          <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
            {tr(lang, 'कोई रिकॉर्ड नहीं', 'No records yet')}
          </div>
        ) : (
          rows.map(([ym, amt]) => (
            <div key={ym} className="neu-card rounded-[20px] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{ymLabel(lang, ym)}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {money(amt)}
                </span>
              </div>
              <div className="neu-inset h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
                  style={{ width: `${Math.round((amt / maxVal) * 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function TimetableScreen({
  db,
  onBack,
  onToggleBell,
  onNavigate,
}: {
  db: AppDatabase;
  onBack: () => void;
  onToggleBell: (val: boolean) => void;
  onNavigate: (screen: ScreenName) => void;
}) {
  const lang = db.settings.lang;
  const sortedBatches = [...db.batches].sort((a, b) =>
    (a.startTime || '').localeCompare(b.startTime || '')
  );

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'टाइमटेबल और क्लास बेल', 'Timetable & Class Bell')}
        onBack={onBack}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        <div className="neu-card rounded-[22px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SquircleIcon icon={<Bell className="w-5 h-5" />} tone="cyan" size="sm" />
            <div>
              <p className="font-bold text-sm">{tr(lang, 'क्लास बेल अलर्ट', 'Class Bell Sound')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'शुरू और समाप्ति घंटी ध्वनि टेस्ट करें', 'Test start & end chime')}
              </p>
            </div>
          </div>
          <NeuToggle checked={db.settings.bellEnabled} onChange={onToggleBell} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => playBellChime('start')}
            className="neu-card neu-press rounded-[18px] p-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{tr(lang, 'शुरुआत घंटी सुनें', 'Test Start Bell')}</span>
          </button>
          <button
            type="button"
            onClick={() => playBellChime('end')}
            className="neu-card neu-press rounded-[18px] p-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{tr(lang, 'समाप्ति घंटी सुनें', 'Test End Bell')}</span>
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold">{tr(lang, 'दैनिक बैच समय', 'Daily Batch Schedule')}</h3>
            <button
              type="button"
              onClick={() => onNavigate('BATCHES')}
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
            >
              {tr(lang, 'बैच संपादित करें', 'Manage Batches')}
            </button>
          </div>

          {sortedBatches.length === 0 ? (
            <div className="neu-card rounded-[20px] p-5 text-center text-xs text-[var(--neu-muted)]">
              {tr(lang, 'कोई बैच समय सेट नहीं है', 'No batch timings added yet')}
            </div>
          ) : (
            sortedBatches.map((b) => {
              const count = db.students.filter((s) => s.batchId === b.id && s.active).length;
              return (
                <div
                  key={b.id}
                  className="neu-card rounded-[20px] p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SquircleIcon icon={<Clock className="w-4 h-4" />} tone="blue" size="sm" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{b.name}</p>
                      <p className="text-xs text-[var(--neu-muted)]">{b.timing || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-muted)] shrink-0">
                    <Users className="w-3.5 h-3.5" />
                    <span>{count}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
