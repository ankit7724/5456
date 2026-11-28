import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronRight,
  Edit3,
  IndianRupee,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { AppDatabase, ScreenName, Student } from '../types';
import {
  coverText,
  money,
  nextDueOf,
  paidOf,
  pendingOf,
  studentAttStats,
  todayStr,
  waivedOf,
  ymLabel,
} from '../utils/dateAndFee';
import { tr } from '../i18n';
import { StudentAvatar, WaveSubHeader } from './NeumorphicUI';

export function StudentsListScreen({
  db,
  onNavigate,
}: {
  db: AppDatabase;
  onNavigate: (screen: ScreenName, param?: number) => void;
}) {
  const lang = db.settings.lang;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'active' | 'inactive' | 'all'>('active');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.students
      .filter((s) => {
        if (filter === 'active' && !s.active) return false;
        if (filter === 'inactive' && s.active) return false;
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.studentClass.toLowerCase().includes(q) ||
          s.mobile.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [db.students, filter, query]);

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'विद्यार्थी प्रबंधन', 'Students')}>
        <div className="relative">
          <Search className="w-4 h-4 text-indigo-200/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr(lang, 'नाम, कक्षा या मोबाइल से खोजें...', 'Search by name, class, or phone...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-[16px] bg-white/12 border border-white/15 text-sm text-white placeholder:text-indigo-200/70 focus:outline-none focus:bg-white/18 transition-colors"
          />
        </div>
      </WaveSubHeader>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        {/* Neumorphic Filter Tabs */}
        <div className="neu-inset rounded-[18px] p-1.5 grid grid-cols-3 gap-1.5">
          {(
            [
              { key: 'active', label: tr(lang, 'सक्रिय', 'Active') },
              { key: 'inactive', label: tr(lang, 'निष्क्रिय', 'Inactive') },
              { key: 'all', label: tr(lang, 'सभी', 'All') },
            ] as const
          ).map((tab) => {
            const isSel = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`py-2 rounded-[14px] text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isSel
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                    : 'text-[var(--neu-muted)] hover:text-[var(--neu-text)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Student Cards */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'कोई विद्यार्थी नहीं मिला', 'No students found')}
            </div>
          ) : (
            filtered.map((s) => {
              const pend = pendingOf(db, s);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onNavigate('STUDENT_DETAIL', s.id)}
                  className="w-full neu-card neu-press rounded-[22px] p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <StudentAvatar id={s.id} name={s.name} photo={s.photo} size={48} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm sm:text-base truncate">
                          {s.name}
                        </p>
                        {!s.active && (
                          <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            · {tr(lang, 'निष्क्रिय', 'Left')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--neu-muted)] truncate mt-0.5">
                        {tr(lang, 'कक्षा', 'Class')} {s.studentClass || '—'}
                        {s.mobile ? ` · ${s.mobile}` : ''}
                      </p>
                      <p className="text-xs text-[var(--neu-muted)] truncate">
                        {s.address || tr(lang, 'पता उपलब्ध नहीं', 'No address')}
                        {pend > 0 ? ` · ${tr(lang, 'बकाया', 'Due')} ${money(pend)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="neu-card-sm w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[var(--neu-muted)]">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Floating Add Admission Button */}
      <button
        type="button"
        onClick={() => onNavigate('STUDENT_FORM', 0)}
        className="neu-press fixed bottom-24 right-4 sm:right-8 z-30 inline-flex items-center gap-2 px-5 py-3.5 rounded-[18px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-sm shadow-[0_8px_24px_rgba(16,185,129,0.45)] cursor-pointer"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>{tr(lang, 'नया एडमिशन', 'New Admission')}</span>
      </button>
    </div>
  );
}

export function StudentFormScreen({
  db,
  studentId,
  onBack,
  onSave,
  onToast,
}: {
  db: AppDatabase;
  studentId: number;
  onBack: () => void;
  onSave: (student: Omit<Student, 'id'> & { id?: number }) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const existing = studentId > 0 ? db.students.find((s) => s.id === studentId) : undefined;
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(existing?.name || '');
  const [mobile, setMobile] = useState(existing?.mobile || '');
  const [parentMobile, setParentMobile] = useState(existing?.parentMobile || '');
  const [studentClass, setStudentClass] = useState(existing?.studentClass || '');
  const [address, setAddress] = useState(existing?.address || '');
  const [admissionDate, setAdmissionDate] = useState(existing?.admissionDate || todayStr());
  const [monthlyFee, setMonthlyFee] = useState(
    existing ? String(existing.monthlyFee) : ''
  );
  const [batchId, setBatchId] = useState<number>(existing?.batchId || 0);
  const [photo, setPhoto] = useState<string | undefined>(existing?.photo);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast(tr(lang, 'विद्यार्थी का नाम लिखें', 'Please enter student name'));
      return;
    }
    onSave({
      id: existing?.id,
      name: name.trim(),
      mobile: mobile.trim(),
      parentMobile: parentMobile.trim(),
      studentClass: studentClass.trim(),
      address: address.trim(),
      admissionDate,
      monthlyFee: Math.max(0, parseFloat(monthlyFee) || 0),
      batchId,
      photo,
      active: existing ? existing.active : true,
      leavingDate: existing?.leavingDate,
      inactiveReason: existing?.inactiveReason,
    });
  };

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={
          existing
            ? tr(lang, 'विद्यार्थी संपादित करें', 'Edit Student')
            : tr(lang, 'नया एडमिशन', 'New Admission')
        }
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto px-4 sm:px-6 -mt-2 space-y-4"
      >
        {/* Photo Upload Cushion */}
        <div className="neu-card rounded-[24px] p-5 flex items-center gap-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
          <StudentAvatar id={existing?.id || 1} name={name || 'S'} photo={photo} size={64} />
          <div className="flex-1">
            <p className="font-semibold text-sm">
              {tr(lang, 'विद्यार्थी की फोटो', 'Student Photo')}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="neu-card-sm inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{tr(lang, 'फोटो चुनें', 'Upload Photo')}</span>
              </button>
              {photo && (
                <button
                  type="button"
                  onClick={() => setPhoto(undefined)}
                  className="text-xs font-medium text-rose-500 cursor-pointer"
                >
                  {tr(lang, 'हटाएं', 'Remove')}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="neu-card rounded-[24px] p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
              {tr(lang, 'पूरा नाम *', 'Full Name *')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr(lang, 'जैसे: अम्बिका शर्मा', 'e.g. Ambika Sharma')}
              className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'कक्षा / कोर्स', 'Class / Course')}
              </label>
              <input
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder={tr(lang, 'जैसे: 5, 10th, Maths', 'e.g. 5, 10th')}
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'मासिक फीस (₹)', 'Monthly Fee (₹)')}
              </label>
              <input
                type="number"
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                placeholder="200"
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'विद्यार्थी मोबाइल', 'Student Mobile')}
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98..."
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'अभिभावक WhatsApp नंबर', 'Parent WhatsApp')}
              </label>
              <input
                type="tel"
                value={parentMobile}
                onChange={(e) => setParentMobile(e.target.value)}
                placeholder="+91 98..."
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'एडमिशन तारीख', 'Admission Date')}
              </label>
              <input
                type="date"
                value={admissionDate}
                onChange={(e) => setAdmissionDate(e.target.value)}
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'बैच चुनें', 'Batch')}
              </label>
              <select
                value={batchId}
                onChange={(e) => setBatchId(Number(e.target.value))}
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
              >
                <option value={0}>{tr(lang, 'कोई बैच नहीं', 'No Batch')}</option>
                {db.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
              {tr(lang, 'पता', 'Address')}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={tr(lang, 'गाँव / मोहल्ला / शहर', 'Village / Area / City')}
              className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="neu-press w-full py-3.5 rounded-[18px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 cursor-pointer"
        >
          {existing
            ? tr(lang, 'बदलाव सेव करें', 'Save Changes')
            : tr(lang, 'एडमिशन सेव करें', 'Save Admission')}
        </button>
      </form>
    </div>
  );
}

export function StudentDetailScreen({
  db,
  studentId,
  onBack,
  onNavigate,
  onToggleActive,
  onDelete,
  onOpenReceipt,
  onOpenReminder,
}: {
  db: AppDatabase;
  studentId: number;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onToggleActive: (studentId: number, makeActive: boolean, reason?: string) => void;
  onDelete: (studentId: number) => void;
  onOpenReceipt: (feeId: number) => void;
  onOpenReminder: (student: Student) => void;
}) {
  const lang = db.settings.lang;
  const student = db.students.find((s) => s.id === studentId);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!student) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-[var(--neu-muted)]">
          {tr(lang, 'विद्यार्थी नहीं मिला', 'Student not found')}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm"
        >
          {tr(lang, 'वापस', 'Back')}
        </button>
      </div>
    );
  }

  const batch = db.batches.find((b) => b.id === student.batchId);
  const paid = paidOf(db, student.id);
  const waived = waivedOf(db, student.id);
  const pend = pendingOf(db, student);
  const att = studentAttStats(db, student.id);
  const feeHistory = db.fees
    .filter((f) => f.studentId === student.id)
    .sort((a, b) => b.paidDate.localeCompare(a.paidDate));

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={student.name}
        subtitle={`${tr(lang, 'कक्षा', 'Class')} ${student.studentClass || '—'}${
          batch ? ` · ${batch.name}` : ''
        }`}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={() => onNavigate('STUDENT_FORM', student.id)}
            className="w-10 h-10 rounded-[14px] bg-white/12 border border-white/15 flex items-center justify-center cursor-pointer"
            title={tr(lang, 'संपादित करें', 'Edit')}
          >
            <Edit3 className="w-4 h-4" />
          </button>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        {/* Profile Header Card */}
        <div className="neu-card rounded-[24px] p-5 flex items-center gap-4">
          <StudentAvatar
            id={student.id}
            name={student.name}
            photo={student.photo}
            size={64}
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold">{student.name}</h2>
              <span
                className={`text-xs font-semibold ${
                  student.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
                }`}
              >
                · {student.active ? tr(lang, 'सक्रिय', 'Active') : tr(lang, 'निष्क्रिय', 'Left')}
              </span>
            </div>
            {(student.mobile || student.parentMobile) && (
              <p className="text-xs text-[var(--neu-muted)] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>{student.mobile || student.parentMobile}</span>
              </p>
            )}
            <p className="text-xs text-[var(--neu-muted)]">
              {student.address || '—'} · {tr(lang, 'एडमिशन', 'Joined')}: {student.admissionDate}
            </p>
          </div>
        </div>

        {/* Fee & Attendance Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="neu-card rounded-[20px] p-3.5 text-center">
            <p className="text-[11px] font-semibold text-[var(--neu-muted)]">
              {tr(lang, 'जमा', 'Paid')}
            </p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {money(paid)}
            </p>
          </div>
          <div className="neu-card rounded-[20px] p-3.5 text-center">
            <p className="text-[11px] font-semibold text-[var(--neu-muted)]">
              {tr(lang, 'बकाया', 'Pending')}
            </p>
            <p
              className={`text-lg font-bold tabular-nums mt-0.5 ${
                pend > 0 ? 'text-rose-500' : 'text-emerald-500'
              }`}
            >
              {money(pend)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('STUDENT_ATT', student.id)}
            className="neu-card neu-press rounded-[20px] p-3.5 text-center cursor-pointer"
          >
            <p className="text-[11px] font-semibold text-[var(--neu-muted)]">
              {tr(lang, 'उपस्थिति', 'Attendance')}
            </p>
            <p className="text-lg font-bold text-blue-600 dark:text-sky-400 tabular-nums mt-0.5">
              {att.pct === null ? '—' : `${att.pct}%`}
            </p>
          </button>
        </div>

        {/* Details Card */}
        <div className="neu-card rounded-[22px] p-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--neu-muted)]">{tr(lang, 'मासिक फीस', 'Monthly Fee')}</span>
            <span className="font-semibold tabular-nums">{money(student.monthlyFee)}</span>
          </div>
          {waived > 0 && (
            <div className="flex justify-between">
              <span className="text-[var(--neu-muted)]">{tr(lang, 'कुल छूट', 'Total Waived')}</span>
              <span className="font-semibold text-amber-500 tabular-nums">{money(waived)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[var(--neu-muted)]">{tr(lang, 'फीस कवर', 'Covered Till')}</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {coverText(lang, student.admissionDate, student.monthlyFee, paid + waived)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--neu-muted)]">{tr(lang, 'अगली देय तारीख', 'Next Due Date')}</span>
            <span className={`font-semibold ${pend > 0 ? 'text-rose-500' : ''}`}>
              {nextDueOf(student)}
            </span>
          </div>
        </div>

        {/* Primary Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('FEE_COLLECT', student.id)}
            className="neu-press py-3.5 px-4 rounded-[18px] bg-gradient-to-r from-emerald-500 to-green-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
          >
            <IndianRupee className="w-4 h-4" />
            <span>{tr(lang, 'फीस जमा करें', 'Collect Fee')}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenReminder(student)}
            className="neu-press py-3.5 px-4 rounded-[18px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{tr(lang, 'WhatsApp रिमाइंडर', 'Fee Reminder')}</span>
          </button>
        </div>

        {/* Fee Payment History */}
        <div>
          <h3 className="text-sm font-bold mb-2.5 px-1">
            {tr(lang, 'फीस जमा इतिहास (रसीद देखने के लिए टैप करें)', 'Fee History (Tap for Receipt)')}
          </h3>
          <div className="space-y-2.5">
            {feeHistory.length === 0 ? (
              <div className="neu-card rounded-[20px] p-4 text-center text-xs text-[var(--neu-muted)]">
                {tr(lang, 'अभी कोई फीस जमा नहीं हुई', 'No payments recorded yet')}
              </div>
            ) : (
              feeHistory.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onOpenReceipt(f.id)}
                  className="w-full neu-card neu-press rounded-[18px] p-3.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {f.fromDate && f.toDate
                        ? `${f.fromDate} → ${f.toDate}`
                        : ymLabel(lang, `${f.year}-${String(f.month).padStart(2, '0')}`)}
                    </p>
                    <p className="text-xs text-[var(--neu-muted)] mt-0.5">
                      {tr(lang, 'तारीख', 'Paid on')}: {f.paidDate}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {money(f.amountPaid)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Status & Danger Actions */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => onToggleActive(student.id, !student.active)}
            className="neu-card neu-press py-3 px-4 rounded-[16px] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {student.active ? (
              <>
                <UserX className="w-4 h-4 text-amber-500" />
                <span>{tr(lang, 'निष्क्रिय करें', 'Mark Left')}</span>
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span>{tr(lang, 'सक्रिय करें', 'Reactivate')}</span>
              </>
            )}
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="neu-card neu-press py-3 px-4 rounded-[16px] text-xs sm:text-sm font-semibold text-rose-500 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{tr(lang, 'हटाएं', 'Delete')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onDelete(student.id)}
              className="neu-press py-3 px-4 rounded-[16px] bg-rose-600 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{tr(lang, 'पक्का हटाएं?', 'Confirm Delete')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
