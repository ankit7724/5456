import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Palmtree,
} from 'lucide-react';
import { AppDatabase, AttendanceStatus, ScreenName } from '../types';
import {
  addDays,
  holidayName,
  isHoliday,
  prettyDate,
  studentAttStats,
  todayStr,
} from '../utils/dateAndFee';
import { tr } from '../i18n';
import { StudentAvatar, WaveSubHeader } from './NeumorphicUI';

export function AttendanceScreen({
  db,
  onNavigate,
  onMarkStudent,
  onMarkAllPresent,
  onToast,
}: {
  db: AppDatabase;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onMarkStudent: (studentId: number, date: string, status: AttendanceStatus) => void;
  onMarkAllPresent: (studentIds: number[], date: string) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const [attDate, setAttDate] = useState<string>(todayStr());
  const [batchId, setBatchId] = useState<number>(0);

  const holiday = isHoliday(db, attDate);
  const hName = holiday ? holidayName(db, attDate) : '';

  const students = useMemo(() => {
    return db.students
      .filter((s) => s.active && (batchId === 0 || s.batchId === batchId))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [db.students, batchId]);

  const statusMap = useMemo(() => {
    const map = new Map<number, AttendanceStatus>();
    db.attendance
      .filter((a) => a.date === attDate)
      .forEach((a) => map.set(a.studentId, a.status));
    return map;
  }, [db.attendance, attDate]);

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    students.forEach((s) => {
      const st = statusMap.get(s.id);
      if (st === 'Present') present++;
      else if (st === 'Absent') absent++;
      else if (st === 'Late') late++;
    });
    return { present, absent, late };
  }, [students, statusMap]);

  const shiftDate = (delta: number) => {
    const next = addDays(attDate, delta);
    if (next > todayStr()) {
      onToast(tr(lang, 'भविष्य की तारीख नहीं चुन सकते', 'Cannot select a future date'));
      return;
    }
    setAttDate(next);
  };

  const handleMark = (sid: number, status: AttendanceStatus) => {
    if (holiday) {
      onToast(
        tr(
          lang,
          'आज छुट्टी है, उपस्थिति दर्ज नहीं हो सकती',
          "It's a holiday today, attendance cannot be marked"
        )
      );
      return;
    }
    onMarkStudent(sid, attDate, status);
  };

  const handleMarkAll = () => {
    if (holiday) {
      onToast(
        tr(
          lang,
          'आज छुट्टी है, उपस्थिति दर्ज नहीं हो सकती',
          "It's a holiday today, attendance cannot be marked"
        )
      );
      return;
    }
    if (students.length === 0) return;
    onMarkAllPresent(
      students.map((s) => s.id),
      attDate
    );
    onToast(tr(lang, 'सभी को उपस्थित किया गया ✓', 'All marked present ✓'));
  };

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={tr(lang, 'उपस्थिति पंजी', 'Attendance Register')}
        subtitle={tr(lang, 'रोज़ की उपस्थिति लगाएं', 'Daily student attendance')}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-4">
        {/* Date & Batch Controls */}
        <div className="neu-card rounded-[22px] p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="neu-card-sm w-10 h-10 rounded-[13px] flex items-center justify-center cursor-pointer"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs sm:text-sm font-bold text-center">
              {prettyDate(lang, attDate)}
            </span>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="neu-card-sm w-10 h-10 rounded-[13px] flex items-center justify-center cursor-pointer"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <select
            value={batchId}
            onChange={(e) => setBatchId(Number(e.target.value))}
            className="neu-inset w-full px-4 py-2.5 rounded-[14px] text-xs sm:text-sm font-medium focus:outline-none"
          >
            <option value={0}>{tr(lang, 'सभी विद्यार्थी', 'All Students / Batches')}</option>
            {db.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Holiday Banner */}
        {holiday && (
          <div className="neu-card rounded-[20px] p-4 flex items-center gap-3 border border-amber-400/30">
            <div className="w-10 h-10 rounded-[13px] bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0">
              <Palmtree className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">{hName}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'आज छुट्टी घोषित है', 'Marked as holiday')}
              </p>
            </div>
          </div>
        )}

        {/* 3 Stat Cushions */}
        <div className="grid grid-cols-3 gap-3">
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {tr(lang, 'उपस्थित', 'Present')}
            </p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {counts.present}
            </p>
          </div>
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-[11px] font-semibold text-rose-500 dark:text-rose-400">
              {tr(lang, 'अनुपस्थित', 'Absent')}
            </p>
            <p className="text-2xl font-bold text-rose-500 dark:text-rose-400 tabular-nums">
              {counts.absent}
            </p>
          </div>
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-[11px] font-semibold text-amber-500 dark:text-amber-400">
              {tr(lang, 'विलंब', 'Late')}
            </p>
            <p className="text-2xl font-bold text-amber-500 dark:text-amber-400 tabular-nums">
              {counts.late}
            </p>
          </div>
        </div>

        {/* Student Attendance List */}
        <div className="space-y-2.5">
          {students.length === 0 ? (
            <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'कोई सक्रिय विद्यार्थी नहीं', 'No active students')}
            </div>
          ) : (
            students.map((s) => {
              const st = statusMap.get(s.id);
              return (
                <div
                  key={s.id}
                  className="neu-card rounded-[20px] p-3.5 flex items-center justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate('STUDENT_ATT', s.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <StudentAvatar id={s.id} name={s.name} photo={s.photo} size={42} />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{s.name}</p>
                      <p className="text-[11px] text-[var(--neu-muted)] truncate">
                        {tr(lang, 'रोल नं', 'Roll')}: {s.id} · {tr(lang, 'कक्षा', 'Class')}{' '}
                        {s.studentClass || '—'}
                      </p>
                    </div>
                  </button>

                  {/* Tactile Inset A | P | L Switch */}
                  <div className="neu-inset rounded-[14px] p-1 flex items-center gap-1 shrink-0">
                    {(
                      [
                        {
                          val: 'Absent' as AttendanceStatus,
                          short: 'A',
                          activeClass:
                            'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/35',
                        },
                        {
                          val: 'Present' as AttendanceStatus,
                          short: 'P',
                          activeClass:
                            'bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-md shadow-emerald-500/35',
                        },
                        {
                          val: 'Late' as AttendanceStatus,
                          short: 'L',
                          activeClass:
                            'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/35',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = st === opt.val;
                      return (
                        <button
                          key={opt.short}
                          type="button"
                          onClick={() => handleMark(s.id, opt.val)}
                          className={`w-9 h-8 rounded-[10px] text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? opt.activeClass
                              : 'text-[var(--neu-muted)] hover:text-[var(--neu-text)]'
                          }`}
                        >
                          {opt.short}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Actions */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={handleMarkAll}
            className="neu-press py-3.5 px-4 rounded-[18px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>{tr(lang, 'सब उपस्थित', 'Mark All Present')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ATT_REPORT')}
            className="neu-press py-3.5 px-4 rounded-[18px] bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
            <span>{tr(lang, 'रिपोर्ट', 'Report')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function AttendanceReportScreen({
  db,
  onBack,
  onNavigate,
}: {
  db: AppDatabase;
  onBack: () => void;
  onNavigate: (screen: ScreenName, param?: number) => void;
}) {
  const lang = db.settings.lang;
  const students = [...db.students].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'उपस्थिति रिपोर्ट', 'Attendance Report')} onBack={onBack} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-3">
        {students.length === 0 ? (
          <div className="neu-card rounded-[22px] p-6 text-center text-sm text-[var(--neu-muted)]">
            {tr(lang, 'कोई विद्यार्थी नहीं', 'No students')}
          </div>
        ) : (
          students.map((s) => {
            const st = studentAttStats(db, s.id);
            const pctColor =
              st.pct === null
                ? 'text-[var(--neu-muted)]'
                : st.pct >= 75
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-500';
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate('STUDENT_ATT', s.id)}
                className="w-full neu-card neu-press rounded-[20px] p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StudentAvatar id={s.id} name={s.name} photo={s.photo} size={44} />
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{s.name}</p>
                    <p className="text-xs text-[var(--neu-muted)] truncate mt-0.5">
                      {tr(lang, 'उपस्थित', 'P')}: {st.present} ·{' '}
                      {tr(lang, 'अनुपस्थित', 'A')}: {st.absent} ·{' '}
                      {tr(lang, 'विलंब', 'L')}: {st.late}
                    </p>
                  </div>
                </div>
                <span className={`font-bold text-base tabular-nums ${pctColor}`}>
                  {st.pct === null ? '—' : `${st.pct}%`}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export function StudentAttendanceHistoryScreen({
  db,
  studentId,
  onBack,
}: {
  db: AppDatabase;
  studentId: number;
  onBack: () => void;
}) {
  const lang = db.settings.lang;
  const student = db.students.find((s) => s.id === studentId);
  const stats = studentAttStats(db, studentId);
  const records = db.attendance
    .filter((a) => a.studentId === studentId)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!student) return null;

  return (
    <div className="pb-28">
      <WaveSubHeader
        title={student.name}
        subtitle={tr(lang, 'उपस्थिति विवरण', 'Attendance History')}
        onBack={onBack}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-xs text-[var(--neu-muted)]">{tr(lang, 'उपस्थित', 'Present')}</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {stats.present}
            </p>
          </div>
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-xs text-[var(--neu-muted)]">{tr(lang, 'अनुपस्थित', 'Absent')}</p>
            <p className="text-xl font-bold text-rose-500 tabular-nums">{stats.absent}</p>
          </div>
          <div className="neu-card rounded-[20px] p-3 text-center">
            <p className="text-xs text-[var(--neu-muted)]">{tr(lang, 'प्रतिशत', 'Rate')}</p>
            <p className="text-xl font-bold text-blue-600 dark:text-sky-400 tabular-nums">
              {stats.pct === null ? '—' : `${stats.pct}%`}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {records.length === 0 ? (
            <div className="neu-card rounded-[22px] p-5 text-center text-sm text-[var(--neu-muted)]">
              {tr(lang, 'अभी कोई उपस्थिति रिकॉर्ड नहीं', 'No attendance records yet')}
            </div>
          ) : (
            records.map((r) => (
              <div
                key={r.date}
                className="neu-card rounded-[18px] p-3.5 flex items-center justify-between text-sm"
              >
                <span className="font-medium">{prettyDate(lang, r.date)}</span>
                <span
                  className={`font-bold ${
                    r.status === 'Present'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : r.status === 'Absent'
                        ? 'text-rose-500'
                        : 'text-amber-500'
                  }`}
                >
                  {r.status === 'Present'
                    ? tr(lang, 'उपस्थित', 'Present')
                    : r.status === 'Absent'
                      ? tr(lang, 'अनुपस्थित', 'Absent')
                      : tr(lang, 'विलंब', 'Late')}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
