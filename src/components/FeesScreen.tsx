import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  IndianRupee,
  MessageCircle,
  ReceiptText,
} from 'lucide-react';
import { AppDatabase, ScreenName, Student } from '../types';
import {
  addDays,
  coverText,
  fmtNum,
  money,
  nextDueOf,
  paidOf,
  pendingOf,
  periodTo,
  todayStr,
  waivedOf,
  ymLabel,
} from '../utils/dateAndFee';
import { tr } from '../i18n';
import { StudentAvatar, WaveSubHeader } from './NeumorphicUI';

export function PendingFeesScreen({
  db,
  onNavigate,
  onOpenReminder,
}: {
  db: AppDatabase;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onOpenReminder: (student: Student) => void;
}) {
  const lang = db.settings.lang;

  const pendingList = useMemo(() => {
    return db.students
      .map((s) => ({ student: s, pending: pendingOf(db, s) }))
      .filter((x) => x.pending > 0)
      .sort((a, b) => a.student.name.localeCompare(b.student.name));
  }, [db]);

  const totalDue = pendingList.reduce((sum, x) => sum + x.pending, 0);

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'बकाया फीस', 'Pending Fees')}
        rightAction={
          <button
            type="button"
            onClick={() => onNavigate('FEES')}
            className="px-3.5 py-2 rounded-[14px] bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-semibold cursor-pointer"
          >
            {tr(lang, '+ फीस जमा', '+ Collect')}
          </button>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        {/* Hero Outstanding Summary Card */}
        <div className="neu-card rounded-[26px] p-5 text-center border border-rose-500/20">
          <p className="text-xs font-semibold text-[var(--neu-muted)]">
            {tr(
              lang,
              `कुल बकाया · ${pendingList.length} विद्यार्थी`,
              `Total Pending · ${pendingList.length} Students`
            )}
          </p>
          <p className="mt-1.5 text-3xl sm:text-4xl font-bold text-rose-500 dark:text-rose-400 tabular-nums">
            {money(totalDue)}
          </p>
          {pendingList.length > 0 && (
            <p className="mt-2 text-xs text-[var(--neu-muted)]">
              {tr(
                lang,
                'WhatsApp बटन दबाकर रिमाइंडर कार्ड भेजें या नाम पर टैप कर फीस जमा करें',
                'Tap WhatsApp icon for reminder card or tap name to collect fee'
              )}
            </p>
          )}
        </div>

        {/* Pending Student Rows */}
        <div className="space-y-3">
          {pendingList.length === 0 ? (
            <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'किसी का बकाया नहीं 🎉', 'No one has pending dues 🎉')}
            </div>
          ) : (
            pendingList.map(({ student, pending }) => (
              <div
                key={student.id}
                className="neu-card rounded-[22px] p-3.5 sm:p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('FEE_COLLECT', student.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <StudentAvatar
                    id={student.id}
                    name={student.name}
                    photo={student.photo}
                    size={46}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base truncate">
                      {student.name}
                    </p>
                    <p className="text-xs text-[var(--neu-muted)] truncate mt-0.5">
                      {tr(lang, 'कक्षा', 'Class')} {student.studentClass || '—'} ·{' '}
                      {tr(lang, 'देय', 'Due')}: {nextDueOf(student)}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-sm sm:text-base text-rose-500 dark:text-rose-400 tabular-nums">
                    {money(pending)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenReminder(student)}
                    className="neu-press w-10 h-10 rounded-[13px] bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/30 cursor-pointer"
                    title={tr(lang, 'WhatsApp रिमाइंडर', 'WhatsApp Reminder')}
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function FeesChooseStudentScreen({
  db,
  onBack,
  onNavigate,
}: {
  db: AppDatabase;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
}) {
  const lang = db.settings.lang;
  const activeStudents = useMemo(
    () =>
      db.students
        .filter((s) => s.active)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [db.students]
  );

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'फीस प्रबंधन', 'Fee Management')}
        subtitle={tr(lang, 'फीस जमा करने के लिए विद्यार्थी चुनें', 'Choose student to collect fee')}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={() => onNavigate('FEE_REPORT')}
            className="px-3.5 py-2 rounded-[14px] bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-semibold cursor-pointer"
          >
            {tr(lang, 'रिपोर्ट', 'Report')}
          </button>
        }
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-3">
        {activeStudents.length === 0 ? (
          <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
            {tr(lang, 'पहले विद्यार्थी जोड़ें', 'Add students first')}
          </div>
        ) : (
          activeStudents.map((s) => {
            const pend = pendingOf(db, s);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('FEE_COLLECT', s.id)}
                className="w-full neu-card neu-press rounded-[22px] p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <StudentAvatar id={s.id} name={s.name} photo={s.photo} size={46} />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm sm:text-base truncate">{s.name}</p>
                    <p className="text-xs text-[var(--neu-muted)] truncate mt-0.5">
                      {tr(lang, 'कक्षा', 'Class')} {s.studentClass || '—'} ·{' '}
                      {tr(lang, 'अगली देय', 'Next due')}: {nextDueOf(s)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs sm:text-sm font-bold tabular-nums ${
                      pend > 0
                        ? 'text-rose-500 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {pend > 0
                      ? `${tr(lang, 'बाकी', 'Due')} ${money(pend)}`
                      : tr(lang, 'पूरा जमा ✓', 'Paid ✓')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--neu-muted)]" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export function FeeCollectScreen({
  db,
  studentId,
  onBack,
  onSubmitFee,
  onToast,
}: {
  db: AppDatabase;
  studentId: number;
  onBack: () => void;
  onSubmitFee: (data: {
    studentId: number;
    amountPaid: number;
    discount: number;
    discountRemark: string;
    fromDate: string;
    toDate: string;
    paidDate: string;
  }) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const student = db.students.find((s) => s.id === studentId);

  const paid = student ? paidOf(db, student.id) : 0;
  const waived = student ? waivedOf(db, student.id) : 0;
  const pend = student ? pendingOf(db, student) : 0;
  const mf = student?.monthlyFee || 0;
  const adm = student?.admissionDate || todayStr();

  const coveredDays = mf > 0 ? Math.round((30 * (paid + waived)) / mf) : 0;
  const initialFrom = mf > 0 ? addDays(adm, coveredDays) : todayStr();
  const initialDef = pend > 0 ? Math.min(pend, mf > 0 ? mf : pend) : mf;

  const [amountStr, setAmountStr] = useState(fmtNum(initialDef));
  const [discountStr, setDiscountStr] = useState('0');
  const [discountRemark, setDiscountRemark] = useState('');
  const [fromDate, setFromDate] = useState(initialFrom);
  const [toDate, setToDate] = useState(periodTo(initialFrom, initialDef, mf));
  const [paidDate, setPaidDate] = useState(todayStr());

  if (!student) return null;

  const handleAmountChange = (val: string) => {
    setAmountStr(val);
    const num = parseFloat(val) || 0;
    setToDate(periodTo(fromDate, num, mf));
  };

  const handleFromChange = (val: string) => {
    setFromDate(val);
    const num = parseFloat(amountStr) || 0;
    setToDate(periodTo(val, num, mf));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaid = parseFloat(amountStr);
    if (amountStr.trim() === '' || isNaN(amountPaid) || amountPaid < 0) {
      onToast(tr(lang, 'सही राशि लिखें', 'Enter a valid amount'));
      return;
    }
    const discount = parseFloat(discountStr) || 0;
    if (discount < 0 || (pend > 0 && amountPaid + discount > pend + 0.01 && discount > 0)) {
      onToast(
        tr(
          lang,
          'जमा राशि और छूट कुल बकाया से अधिक नहीं हो सकती',
          'Payment plus discount cannot exceed pending fees'
        )
      );
      return;
    }
    if (toDate < fromDate) {
      onToast(
        tr(
          lang,
          "'तक' तारीख 'से' तारीख से पहले नहीं हो सकती",
          "'To' date cannot be before 'From' date"
        )
      );
      return;
    }
    const dup = db.fees.some(
      (f) =>
        f.studentId === student.id &&
        f.fromDate === fromDate &&
        Math.abs(f.amountPaid - amountPaid) < 0.001
    );
    if (dup) {
      onToast(
        tr(
          lang,
          'यह फीस एंट्री पहले से मौजूद है',
          'This fee entry already exists'
        )
      );
      return;
    }

    onSubmitFee({
      studentId: student.id,
      amountPaid,
      discount,
      discountRemark: discountRemark.trim(),
      fromDate,
      toDate,
      paidDate,
    });
  };

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'फीस जमा करें', 'Collect Fee')}
        subtitle={student.name}
        onBack={onBack}
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto px-4 sm:px-6 -mt-2 space-y-5"
      >
        {/* Student Fee Status Card */}
        <div className="neu-card rounded-[24px] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <StudentAvatar
              id={student.id}
              name={student.name}
              photo={student.photo}
              size={50}
            />
            <div>
              <h2 className="font-bold text-base">{student.name}</h2>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'कक्षा', 'Class')} {student.studentClass || '—'} ·{' '}
                {tr(lang, 'मासिक', 'Monthly')}: {money(mf)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="neu-inset rounded-[16px] p-3 text-center">
              <p className="text-[11px] font-semibold text-[var(--neu-muted)]">
                {tr(lang, 'कुल जमा', 'Total Paid')}
              </p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {money(paid)}
              </p>
            </div>
            <div className="neu-inset rounded-[16px] p-3 text-center">
              <p className="text-[11px] font-semibold text-[var(--neu-muted)]">
                {tr(lang, 'कुल बकाया', 'Pending')}
              </p>
              <p className="text-lg font-bold text-rose-500 dark:text-rose-400 tabular-nums">
                {money(pend)}
              </p>
            </div>
          </div>

          <div className="text-xs text-[var(--neu-muted)] flex justify-between pt-1">
            <span>{tr(lang, 'फीस कवर:', 'Covered till:')}</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {coverText(lang, adm, mf, paid + waived)}
            </span>
          </div>
        </div>

        {/* Payment Inputs */}
        <div className="neu-card rounded-[24px] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'जमा राशि (₹)', 'Amount Paid (₹)')}
              </label>
              <input
                type="number"
                step="0.01"
                value={amountStr}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-base font-bold tabular-nums focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'Discount / फीस माफी (₹)', 'Discount / Waiver (₹)')}
              </label>
              <input
                type="number"
                step="0.01"
                value={discountStr}
                onChange={(e) => setDiscountStr(e.target.value)}
                className="neu-inset w-full px-4 py-3 rounded-[14px] text-base font-bold tabular-nums focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
              {tr(lang, 'छूट का कारण (वैकल्पिक)', 'Discount Reason (Optional)')}
            </label>
            <input
              type="text"
              value={discountRemark}
              onChange={(e) => setDiscountRemark(e.target.value)}
              placeholder={tr(lang, 'जैसे: भाई-बहन छूट', 'e.g. Sibling waiver')}
              className="neu-inset w-full px-4 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'अवधि से (From)', 'Period From')}
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => handleFromChange(e.target.value)}
                className="neu-inset w-full px-3 py-2.5 rounded-[14px] text-xs sm:text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
                {tr(lang, 'अवधि तक (To)', 'Period To')}
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="neu-inset w-full px-3 py-2.5 rounded-[14px] text-xs sm:text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--neu-muted)] mb-1.5">
              {tr(lang, 'जमा करने की तारीख', 'Payment Date')}
            </label>
            <input
              type="date"
              value={paidDate}
              onChange={(e) => setPaidDate(e.target.value)}
              className="neu-inset w-full px-4 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="neu-press w-full py-3.5 rounded-[18px] bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
        >
          <IndianRupee className="w-4 h-4" />
          <span>{tr(lang, 'फीस जमा करें और रसीद बनाएं', 'Collect Fee & Generate Receipt')}</span>
        </button>
      </form>
    </div>
  );
}

export function FeeReportScreen({
  db,
  onBack,
  onNavigate,
  onOpenReceipt,
}: {
  db: AppDatabase;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onOpenReceipt: (feeId: number) => void;
}) {
  const lang = db.settings.lang;
  const totalReceived = db.fees.reduce((sum, f) => sum + f.amountPaid, 0);
  const totalWaived = db.discounts.reduce((sum, d) => sum + d.amount, 0);

  const sortedFees = useMemo(
    () => [...db.fees].sort((a, b) => b.paidDate.localeCompare(a.paidDate) || b.id - a.id),
    [db.fees]
  );

  const inactiveDues = useMemo(
    () =>
      db.students
        .filter((s) => !s.active)
        .map((s) => ({ student: s, due: pendingOf(db, s) }))
        .filter((x) => x.due > 0),
    [db]
  );

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'फीस रिपोर्ट', 'Fee Report')} onBack={onBack} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="neu-card rounded-[22px] p-4 text-center">
            <p className="text-xs font-semibold text-[var(--neu-muted)]">
              {tr(lang, 'कुल प्राप्त फीस', 'Total Received')}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {money(totalReceived)}
            </p>
          </div>
          <div className="neu-card rounded-[22px] p-4 text-center">
            <p className="text-xs font-semibold text-[var(--neu-muted)]">
              {tr(lang, 'कुल फीस माफी', 'Total Waived')}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-amber-500 tabular-nums">
              {money(totalWaived)}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold px-1">
            {tr(lang, 'जमा रसीदें (रसीद के लिए टैप करें)', 'Payment Ledger (Tap for Receipt)')}
          </h2>
          {sortedFees.length === 0 ? (
            <div className="neu-card rounded-[22px] p-5 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'कोई रिकॉर्ड नहीं', 'No records yet')}
            </div>
          ) : (
            sortedFees.map((f) => {
              const st = db.students.find((s) => s.id === f.studentId);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onOpenReceipt(f.id)}
                  className="w-full neu-card neu-press rounded-[20px] p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <StudentAvatar
                      id={st?.id || f.studentId}
                      name={st?.name || '?'}
                      photo={st?.photo}
                      size={42}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {st?.name || tr(lang, 'विद्यार्थी', 'Student')}
                      </p>
                      <p className="text-xs text-[var(--neu-muted)] truncate">
                        {f.fromDate && f.toDate
                          ? `${f.fromDate} → ${f.toDate}`
                          : ymLabel(lang, `${f.year}-${String(f.month).padStart(2, '0')}`)}{' '}
                        · {f.paidDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {money(f.amountPaid)}
                    </span>
                    <ReceiptText className="w-4 h-4 text-[var(--neu-muted)]" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {inactiveDues.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold px-1">
              {tr(lang, 'छोड़ चुके विद्यार्थियों का बकाया', 'Left Students Pending Dues')}
            </h2>
            {inactiveDues.map(({ student, due }) => (
              <button
                key={student.id}
                type="button"
                onClick={() => onNavigate('FEE_COLLECT', student.id)}
                className="w-full neu-card neu-press rounded-[20px] p-3.5 flex items-center justify-between text-left cursor-pointer"
              >
                <div>
                  <p className="font-semibold text-sm">{student.name}</p>
                  <p className="text-xs text-[var(--neu-muted)]">
                    {tr(lang, 'छोड़ा', 'Left')}: {student.leavingDate || '—'}
                  </p>
                </div>
                <span className="font-bold text-rose-500 tabular-nums">{money(due)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
