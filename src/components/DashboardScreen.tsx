import React, { useRef } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CloudUpload,
  GraduationCap,
  IndianRupee,
  Layers,
  MessageCircle,
  Moon,
  ReceiptText,
  Sun,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { AppDatabase, ScreenName, Student } from '../types';
import {
  money,
  nextDueOf,
  pendingOf,
  shortMoney,
  todayStr,
  totalPending,
  ymLabel,
} from '../utils/dateAndFee';
import { tr } from '../i18n';
import { SquircleIcon, SquircleTone, StudentAvatar } from './NeumorphicUI';

export function DashboardScreen({
  db,
  onNavigate,
  onToggleDark,
  onUploadLogo,
  onEditCoachingName,
  onOpenReminder,
  onOpenReceipt,
}: {
  db: AppDatabase;
  onNavigate: (screen: ScreenName, param?: number) => void;
  onToggleDark: () => void;
  onUploadLogo: (dataUrl: string) => void;
  onEditCoachingName: () => void;
  onOpenReminder: (student: Student) => void;
  onOpenReceipt: (feeId: number) => void;
}) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const lang = db.settings.lang;
  const today = todayStr();
  const ym = today.substring(0, 7);

  const activeStudents = db.students.filter((s) => s.active);
  const totalStudents = activeStudents.length;
  const presentToday = db.attendance.filter(
    (a) => a.date === today && (a.status === 'Present' || a.status === 'Late')
  ).length;
  const attPct = totalStudents === 0 ? 0 : Math.round((presentToday * 100) / totalStudents);

  const monthCollected = db.fees
    .filter((f) => f.paidDate.startsWith(ym))
    .reduce((sum, f) => sum + f.amountPaid, 0);

  const pendTotal = totalPending(db);
  const pendingStudents = db.students
    .map((s) => ({ student: s, pending: pendingOf(db, s) }))
    .filter((x) => x.pending > 0)
    .sort((a, b) => b.pending - a.pending);

  const recentFees = [...db.fees]
    .sort((a, b) => b.paidDate.localeCompare(a.paidDate) || b.id - a.id)
    .slice(0, 3);

  const name = db.settings.coachingName || 'Ankit Coaching Classes';
  const spaceIdx = name.indexOf(' ');
  const firstWord = spaceIdx > 0 ? name.slice(0, spaceIdx) : '';
  const restWords = spaceIdx > 0 ? name.slice(spaceIdx) : name;

  const handleLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const quickActions: Array<{
    key: string;
    label: string;
    tone: SquircleTone;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      key: 'timetable',
      label: tr(lang, 'टाइमटेबल', 'Timetable'),
      tone: 'cyan',
      icon: <CalendarClock className="w-6 h-6" />,
      onClick: () => onNavigate('TIMETABLE'),
    },
    {
      key: 'admission',
      label: tr(lang, 'एडमिशन', 'Admission'),
      tone: 'purple',
      icon: <UserPlus className="w-6 h-6" />,
      onClick: () => onNavigate('STUDENT_FORM', 0),
    },
    {
      key: 'collect',
      label: tr(lang, 'फीस जमा', 'Collect Fee'),
      tone: 'emerald',
      icon: <IndianRupee className="w-6 h-6" />,
      onClick: () => onNavigate('FEES'),
    },
    {
      key: 'attendance',
      label: tr(lang, 'उपस्थिति', 'Attendance'),
      tone: 'blue',
      icon: <CalendarCheck2 className="w-6 h-6" />,
      onClick: () => onNavigate('ATTENDANCE'),
    },
    {
      key: 'batches',
      label: tr(lang, 'बैच', 'Batches'),
      tone: 'amber',
      icon: <Layers className="w-6 h-6" />,
      onClick: () => onNavigate('BATCHES'),
    },
    {
      key: 'reports',
      label: tr(lang, 'रिपोर्ट्स', 'Reports'),
      tone: 'coral',
      icon: <BarChart3 className="w-6 h-6" />,
      onClick: () => onNavigate('REPORTS'),
    },
    {
      key: 'backup',
      label: tr(lang, 'बैकअप', 'Backup'),
      tone: 'sky',
      icon: <CloudUpload className="w-6 h-6" />,
      onClick: () => onNavigate('BACKUP'),
    },
    {
      key: 'holidays',
      label: tr(lang, 'छुट्टियाँ', 'Holidays'),
      tone: 'lime',
      icon: <CalendarDays className="w-6 h-6" />,
      onClick: () => onNavigate('CALENDAR'),
    },
    {
      key: 'theme',
      label: db.settings.dark
        ? tr(lang, 'लाइट मोड', 'Light Mode')
        : tr(lang, 'नाइट मोड', 'Night Mode'),
      tone: db.settings.dark ? 'gold' : 'slate',
      icon: db.settings.dark ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />,
      onClick: onToggleDark,
    },
  ];

  return (
    <div className="pb-28">
      {/* Subtle Curved Midnight Navy Hero Header */}
      <div className="relative bg-gradient-to-br from-[#171B3B] via-[#1E2552] to-[#28336D] dark:from-[#0C0F21] dark:via-[#131833] dark:to-[#1A2147] text-white pt-6 pb-16 px-4 sm:px-6 overflow-hidden">
        <input
          ref={logoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleLogoPick}
        />

        <div className="max-w-3xl mx-auto relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => logoInputRef.current?.click()}
                className="w-15 h-15 rounded-[20px] bg-white/95 dark:bg-[#1E2447] border-2 border-amber-300/80 shadow-lg flex items-center justify-center shrink-0 overflow-hidden cursor-pointer"
                title={tr(lang, 'लोगो बदलें', 'Change Logo')}
              >
                {db.settings.logo ? (
                  <img
                    src={db.settings.logo}
                    alt="Coaching Logo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <GraduationCap className="w-8 h-8 text-[#1C2042] dark:text-amber-300" />
                )}
              </motion.button>

              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-indigo-100/85 font-medium">
                  {tr(lang, 'नमस्ते 👋', 'Hello 👋')}
                </p>
                <button
                  type="button"
                  onClick={onEditCoachingName}
                  className="text-left group cursor-pointer focus-visible:outline-none"
                >
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
                    {firstWord && <span className="text-white">{firstWord}</span>}
                    <span className="text-amber-300">{restWords}</span>
                  </h1>
                </button>
                <div className="flex flex-wrap items-center gap-2.5 mt-1">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-white/90 cursor-pointer transition-colors"
                  >
                    {db.settings.logo
                      ? tr(lang, '✎ लोगो बदलें', '✎ Change Logo')
                      : '+ Upload Logo'}
                  </button>
                  <span className="text-xs text-amber-200/90 font-medium">
                    {db.settings.tagline || 'Learn · Practice · Grow'}
                  </span>
                </div>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onNavigate('PENDING')}
              className="relative w-12 h-12 rounded-[16px] bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label={tr(lang, 'बकाया फीस सूचना', 'Pending Fees Notification')}
            >
              <Bell className="w-5 h-5 text-white" />
              {pendingStudents.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 border-2 border-[#1E2552] text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                  {pendingStudents.length}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Gentle shallow curve transition */}
        <svg
          viewBox="0 0 1440 42"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-5 sm:h-6 pointer-events-none"
        >
          <path
            d="M0,14 Q720,42 1440,14 L1440,42 L0,42 Z"
            className="fill-[var(--neu-bg)]"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-10 relative z-20 space-y-6">
        {/* Floating Neumorphic 4-Metric KPI Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="neu-card rounded-[26px] p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-2"
        >
          <button
            type="button"
            onClick={() => onNavigate('FEE_REPORT')}
            className="text-left p-2 rounded-[16px] hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 dark:text-sky-400">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {tr(lang, 'इस महीने की फीस प्राप्त', 'Fees received')}
              </span>
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {money(monthCollected)}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('STUDENTS')}
            className="text-left sm:text-center p-2 rounded-[16px] sm:border-l border-slate-300/50 dark:border-slate-700/50 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center sm:justify-center gap-1.5 text-[11px] font-semibold text-[var(--neu-muted)]">
              <Users className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>{tr(lang, 'विद्यार्थी', 'Students')}</span>
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums">
              {totalStudents}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ATTENDANCE')}
            className="text-left sm:text-center p-2 rounded-[16px] sm:border-l border-slate-300/50 dark:border-slate-700/50 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center sm:justify-center gap-1.5 text-[11px] font-semibold text-[var(--neu-muted)]">
              <CalendarCheck2 className="w-3.5 h-3.5 text-teal-500 shrink-0" />
              <span>{tr(lang, 'उपस्थिति', 'Attendance')}</span>
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums">
              {attPct}%
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('PENDING')}
            className="text-left sm:text-center p-2 rounded-[16px] sm:border-l border-slate-300/50 dark:border-slate-700/50 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center sm:justify-center gap-1.5 text-[11px] font-semibold text-[var(--neu-muted)]">
              <Wallet className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>{tr(lang, 'बकाया', 'Pending')}</span>
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-rose-500 dark:text-rose-400">
              {shortMoney(pendTotal)}
            </p>
          </button>
        </motion.div>

        {/* 3x3 Neumorphic Squircle Quick Actions Grid */}
        <section>
          <div className="flex items-center justify-between mb-3.5 px-1">
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {tr(lang, 'फ़ीचर्स', 'Features')}
            </h2>
            <span className="text-xs font-medium text-blue-600 dark:text-sky-400">
              {tr(lang, 'अपनी कोचिंग आसानी से चलाएं', 'Manage Your Coaching Easily')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {quickActions.map((item, idx) => (
              <motion.button
                key={item.key}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(idx * 0.03, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={item.onClick}
                className="neu-card rounded-[22px] p-3.5 sm:p-4 flex flex-col items-center justify-center gap-2.5 cursor-pointer text-center"
              >
                <SquircleIcon icon={item.icon} tone={item.tone} size="md" />
                <span className="text-xs sm:text-[13px] font-semibold leading-tight">
                  {item.label}
                </span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Pending Fees Student List */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {tr(lang, 'बकाया फीस वाले विद्यार्थी', 'Students with Pending Fees')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('PENDING')}
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {tr(lang, 'सभी देखें →', 'View All →')}
            </button>
          </div>

          <div className="space-y-3">
            {pendingStudents.length === 0 ? (
              <div className="neu-card rounded-[22px] p-5 text-center text-sm text-[var(--neu-muted)]">
                {tr(lang, 'अभी किसी का बकाया नहीं 🎉', 'No one has dues right now 🎉')}
              </div>
            ) : (
              pendingStudents.slice(0, 5).map(({ student, pending }) => (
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
                      size={44}
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm sm:text-base truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-[var(--neu-muted)] truncate mt-0.5">
                        {tr(lang, 'फीस देय तारीख', 'Due date')}: {nextDueOf(student)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-sm sm:text-base font-bold text-rose-500 dark:text-rose-400 tabular-nums">
                      {money(pending)}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onOpenReminder(student)}
                      className="w-9 h-9 rounded-[12px] bg-gradient-to-br from-emerald-400 to-green-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 cursor-pointer"
                      title={tr(lang, 'WhatsApp रिमाइंडर', 'WhatsApp Reminder')}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Payments (matching original home() section) */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {tr(lang, 'हाल ही में जमा फीस', 'Recently Paid Fees')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('FEE_REPORT')}
              className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {tr(lang, 'फीस रिपोर्ट →', 'Fee Report →')}
            </button>
          </div>

          <div className="space-y-2.5">
            {recentFees.length === 0 ? (
              <div className="neu-card rounded-[20px] p-4 text-center text-xs text-[var(--neu-muted)]">
                {tr(lang, 'अभी कोई फीस जमा नहीं हुई', 'No fee has been paid yet')}
              </div>
            ) : (
              recentFees.map((f) => {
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
                          · {tr(lang, 'जमा', 'Paid')}: {f.paidDate}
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
        </section>
      </div>
    </div>
  );
}
