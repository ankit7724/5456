import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock } from 'lucide-react';
import {
  AppDatabase,
  AttendanceStatus,
  Batch,
  CoachingSettings,
  Language,
  RouteState,
  ScreenName,
  Student,
} from './types';
import {
  createEmptyDatabase,
  createSeedDatabase,
  loadDatabase,
  saveDatabase,
} from './utils/storage';
import {
  nextDueOf,
  paidOf,
  pendingOf,
  todayStr,
  ymLabel,
} from './utils/dateAndFee';
import { tr } from './i18n';
import { CurvedNotchBottomNav } from './components/NeumorphicUI';
import { DashboardScreen } from './components/DashboardScreen';
import {
  StudentDetailScreen,
  StudentFormScreen,
  StudentsListScreen,
} from './components/StudentsScreen';
import {
  FeeCollectScreen,
  FeeReportScreen,
  FeesChooseStudentScreen,
  PendingFeesScreen,
} from './components/FeesScreen';
import {
  AttendanceReportScreen,
  AttendanceScreen,
  StudentAttendanceHistoryScreen,
} from './components/AttendanceScreen';
import {
  BatchesScreen,
  BatchViewScreen,
  CalendarScreen,
  MonthlyIncomeScreen,
  ReportsScreen,
  TimetableScreen,
} from './components/AcademicExtras';
import { BackupScreen, MoreSettingsScreen } from './components/SettingsScreen';
import {
  ReceiptModalPayload,
  ReceiptReminderModal,
} from './components/ReceiptReminderModal';

const ROOT_TABS: ScreenName[] = ['HOME', 'STUDENTS', 'PENDING', 'ATTENDANCE', 'MORE'];

export default function App() {
  const [db, setDb] = useState<AppDatabase>(() => loadDatabase());
  const [stack, setStack] = useState<RouteState[]>([{ screen: 'HOME', param: 0 }]);
  const [toast, setToast] = useState<string | null>(null);
  const [modalPayload, setModalPayload] = useState<ReceiptModalPayload | null>(null);
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [locked, setLocked] = useState<boolean>(() => Boolean(loadDatabase().settings.pin));
  const [pinAttempt, setPinAttempt] = useState('');

  const current = stack[stack.length - 1] || { screen: 'HOME', param: 0 };
  const lang = db.settings.lang;

  useEffect(() => {
    saveDatabase(db);
    document.documentElement.classList.toggle('dark', db.settings.dark);
  }, [db]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const navigate = (screen: ScreenName, param = 0) => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (ROOT_TABS.includes(screen)) {
      setStack([{ screen, param }]);
    } else {
      setStack((prev) => [...prev, { screen, param }]);
    }
  };

  const goBack = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ screen: 'HOME', param: 0 }]));
  };

  const updateSettings = (patch: Partial<CoachingSettings>) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const toggleDark = () => {
    updateSettings({ dark: !db.settings.dark });
  };

  const changeLang = (newLang: Language) => {
    updateSettings({ lang: newLang });
  };

  const handleSaveStudent = (data: Omit<Student, 'id'> & { id?: number }) => {
    setDb((prev) => {
      if (data.id) {
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.id === data.id ? { ...s, ...data, id: data.id } : s
          ),
        };
      }
      const id = prev.nextId;
      return {
        ...prev,
        nextId: id + 1,
        students: [...prev.students, { ...data, id }],
      };
    });
    showToast(tr(lang, 'विद्यार्थी सेव हो गया ✅', 'Student saved ✅'));
    goBack();
  };

  const handleToggleStudentActive = (studentId: number, makeActive: boolean) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? {
              ...s,
              active: makeActive,
              leavingDate: makeActive ? undefined : todayStr(),
            }
          : s
      ),
    }));
    showToast(
      makeActive
        ? tr(lang, 'विद्यार्थी सक्रिय हो गया', 'Student reactivated')
        : tr(lang, 'विद्यार्थी को निष्क्रिय किया गया', 'Student marked inactive')
    );
  };

  const handleDeleteStudent = (studentId: number) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
      fees: prev.fees.filter((f) => f.studentId !== studentId),
      discounts: prev.discounts.filter((d) => d.studentId !== studentId),
      attendance: prev.attendance.filter((a) => a.studentId !== studentId),
    }));
    showToast(tr(lang, 'विद्यार्थी हटा दिया गया', 'Student deleted'));
    navigate('STUDENTS');
  };

  const openReceiptForFee = (feeId: number, sourceDb: AppDatabase = db) => {
    const f = sourceDb.fees.find((x) => x.id === feeId);
    if (!f) return;
    const st = sourceDb.students.find((s) => s.id === f.studentId);
    if (!st) return;
    const disc = sourceDb.discounts
      .filter((d) => d.studentId === st.id && d.appliedDate === f.paidDate)
      .reduce((sum, d) => sum + d.amount, 0);

    setModalPayload({
      type: 'receipt',
      studentName: st.name,
      studentClass: st.studentClass,
      mobile: st.mobile,
      parentMobile: st.parentMobile,
      receiptNo: f.id,
      paidDate: f.paidDate,
      periodLabel:
        f.fromDate && f.toDate
          ? `${f.fromDate} → ${f.toDate}`
          : ymLabel(sourceDb.settings.lang, `${f.year}-${String(f.month).padStart(2, '0')}`),
      amountPaid: f.amountPaid,
      waivedAmount: disc,
      pendingAmount: pendingOf(sourceDb, st),
      nextDueDate: nextDueOf(st),
    });
  };

  const openReminderForStudent = (student: Student) => {
    const lastFee = [...db.fees]
      .filter((f) => f.studentId === student.id)
      .sort((a, b) => b.paidDate.localeCompare(a.paidDate))[0];

    setModalPayload({
      type: 'reminder',
      studentName: student.name,
      studentClass: student.studentClass,
      mobile: student.mobile,
      parentMobile: student.parentMobile,
      pendingAmount: pendingOf(db, student),
      nextDueDate: nextDueOf(student),
      totalPaid: paidOf(db, student.id),
      lastPaidDate: lastFee?.paidDate,
    });
  };

  const handleSubmitFee = (data: {
    studentId: number;
    amountPaid: number;
    discount: number;
    discountRemark: string;
    fromDate: string;
    toDate: string;
    paidDate: string;
  }) => {
    const yr = parseInt(data.fromDate.substring(0, 4), 10) || new Date().getFullYear();
    const mo = parseInt(data.fromDate.substring(5, 7), 10) || new Date().getMonth() + 1;
    const newFeeId = db.nextId;

    const updated: AppDatabase = {
      ...db,
      nextId: db.nextId + (data.discount > 0 ? 2 : 1),
      fees: [
        ...db.fees,
        {
          id: newFeeId,
          studentId: data.studentId,
          month: mo,
          year: yr,
          amountPaid: data.amountPaid,
          paidDate: data.paidDate,
          fromDate: data.fromDate,
          toDate: data.toDate,
        },
      ],
      discounts:
        data.discount > 0
          ? [
              ...db.discounts,
              {
                id: db.nextId + 1,
                studentId: data.studentId,
                amount: data.discount,
                appliedDate: data.paidDate,
                fromDate: data.fromDate,
                toDate: data.toDate,
                remark: data.discountRemark,
              },
            ]
          : db.discounts,
    };

    setDb(updated);
    showToast(tr(lang, 'फीस जमा हो गई ✅', 'Fee collected ✅'));
    goBack();
    openReceiptForFee(newFeeId, updated);
  };

  const handleMarkAttendance = (studentId: number, date: string, status: AttendanceStatus) => {
    setDb((prev) => {
      const rest = prev.attendance.filter(
        (a) => !(a.studentId === studentId && a.date === date)
      );
      return {
        ...prev,
        attendance: [...rest, { studentId, date, status }],
      };
    });
  };

  const handleMarkAllPresent = (studentIds: number[], date: string) => {
    setDb((prev) => {
      const idSet = new Set(studentIds);
      const rest = prev.attendance.filter(
        (a) => !(a.date === date && idSet.has(a.studentId))
      );
      const added = studentIds.map((studentId) => ({
        studentId,
        date,
        status: 'Present' as AttendanceStatus,
      }));
      return {
        ...prev,
        attendance: [...rest, ...added],
      };
    });
  };

  const handleSaveBatch = (batch: Omit<Batch, 'id'> & { id?: number }) => {
    setDb((prev) => {
      if (batch.id) {
        return {
          ...prev,
          batches: prev.batches.map((b) =>
            b.id === batch.id ? { ...b, ...batch, id: batch.id } : b
          ),
        };
      }
      const id = prev.nextId;
      return {
        ...prev,
        nextId: id + 1,
        batches: [...prev.batches, { ...batch, id }],
      };
    });
    showToast(tr(lang, 'बैच सेव हो गया ✅', 'Batch saved ✅'));
  };

  const handleDeleteBatch = (batchId: number) => {
    setDb((prev) => ({
      ...prev,
      batches: prev.batches.filter((b) => b.id !== batchId),
      students: prev.students.map((s) => (s.batchId === batchId ? { ...s, batchId: 0 } : s)),
    }));
    showToast(tr(lang, 'बैच हटा दिया गया', 'Batch deleted'));
  };

  const handleToggleWeeklyOff = (day: number) => {
    setDb((prev) => {
      const exists = prev.settings.weeklyOffDays.includes(day);
      const next = exists
        ? prev.settings.weeklyOffDays.filter((d) => d !== day)
        : [...prev.settings.weeklyOffDays, day];
      return {
        ...prev,
        settings: { ...prev.settings, weeklyOffDays: next },
      };
    });
  };

  const handleAddHoliday = (date: string, name: string) => {
    setDb((prev) => {
      const filtered = prev.holidays.filter((h) => h.date !== date);
      const id = prev.nextId;
      return {
        ...prev,
        nextId: id + 1,
        holidays: [...filtered, { id, date, name, active: true }].sort((a, b) =>
          a.date.localeCompare(b.date)
        ),
      };
    });
    showToast(tr(lang, 'छुट्टी जोड़ी गई ✓', 'Holiday added ✓'));
  };

  const handleExportBackup = () => {
    const payload = { ...db, settings: { ...db.settings, lastBackupAt: Date.now() } };
    setDb(payload);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CoachingBackup_${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(tr(lang, 'बैकअप फाइल डाउनलोड हो गई ✅', 'Backup exported ✅'));
  };

  const handlePinKey = (digit: string) => {
    if (pinAttempt.length >= 4) return;
    const next = pinAttempt + digit;
    setPinAttempt(next);
    if (next.length === 4) {
      if (next === db.settings.pin) {
        setLocked(false);
        setPinAttempt('');
      } else {
        showToast(tr(lang, 'गलत पिन', 'Wrong PIN'));
        window.setTimeout(() => setPinAttempt(''), 250);
      }
    }
  };

  if (locked && db.settings.pin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--neu-bg)]">
        <div className="neu-card rounded-[30px] max-w-xs w-full p-6 text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-[18px] bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold">{db.settings.coachingName}</h1>
            <p className="text-xs text-[var(--neu-muted)] mt-1">
              {tr(lang, 'अनलॉक करने के लिए 4-अंक पिन डालें', 'Enter 4-digit PIN to unlock')}
            </p>
          </div>
          <div className="flex justify-center gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-4 h-4 rounded-full transition-all ${
                  i < pinAttempt.length
                    ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] scale-110'
                    : 'neu-inset'
                }`}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, idx) =>
              k === '' ? (
                <div key={idx} />
              ) : (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    k === '⌫'
                      ? setPinAttempt((p) => p.slice(0, -1))
                      : handlePinKey(k)
                  }
                  className="neu-card-sm neu-press h-12 rounded-[16px] font-bold text-base cursor-pointer"
                >
                  {k}
                </button>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--neu-bg)] text-[var(--neu-text)] transition-colors duration-200">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${current.screen}-${current.param || 0}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {current.screen === 'HOME' && (
            <DashboardScreen
              db={db}
              onNavigate={navigate}
              onToggleDark={toggleDark}
              onUploadLogo={(logo) => {
                updateSettings({ logo });
                showToast(tr(lang, 'लोगो अपडेट हो गया ✅', 'Logo updated ✅'));
              }}
              onEditCoachingName={() => {
                setNameDraft(db.settings.coachingName);
                setEditNameOpen(true);
              }}
              onOpenReminder={openReminderForStudent}
              onOpenReceipt={(fid) => openReceiptForFee(fid)}
            />
          )}

      {current.screen === 'STUDENTS' && (
        <StudentsListScreen db={db} onNavigate={navigate} />
      )}

      {current.screen === 'STUDENT_FORM' && (
        <StudentFormScreen
          db={db}
          studentId={current.param || 0}
          onBack={goBack}
          onSave={handleSaveStudent}
          onToast={showToast}
        />
      )}

      {current.screen === 'STUDENT_DETAIL' && (
        <StudentDetailScreen
          db={db}
          studentId={current.param || 0}
          onBack={goBack}
          onNavigate={navigate}
          onToggleActive={handleToggleStudentActive}
          onDelete={handleDeleteStudent}
          onOpenReceipt={(fid) => openReceiptForFee(fid)}
          onOpenReminder={openReminderForStudent}
        />
      )}

      {current.screen === 'PENDING' && (
        <PendingFeesScreen
          db={db}
          onNavigate={navigate}
          onOpenReminder={openReminderForStudent}
        />
      )}

      {current.screen === 'FEES' && (
        <FeesChooseStudentScreen db={db} onBack={goBack} onNavigate={navigate} />
      )}

      {current.screen === 'FEE_COLLECT' && (
        <FeeCollectScreen
          db={db}
          studentId={current.param || 0}
          onBack={goBack}
          onSubmitFee={handleSubmitFee}
          onToast={showToast}
        />
      )}

      {current.screen === 'FEE_REPORT' && (
        <FeeReportScreen
          db={db}
          onBack={goBack}
          onNavigate={navigate}
          onOpenReceipt={(fid) => openReceiptForFee(fid)}
        />
      )}

      {current.screen === 'ATTENDANCE' && (
        <AttendanceScreen
          db={db}
          onNavigate={navigate}
          onMarkStudent={handleMarkAttendance}
          onMarkAllPresent={handleMarkAllPresent}
          onToast={showToast}
        />
      )}

      {current.screen === 'ATT_REPORT' && (
        <AttendanceReportScreen db={db} onBack={goBack} onNavigate={navigate} />
      )}

      {current.screen === 'STUDENT_ATT' && (
        <StudentAttendanceHistoryScreen
          db={db}
          studentId={current.param || 0}
          onBack={goBack}
        />
      )}

      {current.screen === 'BATCHES' && (
        <BatchesScreen
          db={db}
          onBack={goBack}
          onNavigate={navigate}
          onSaveBatch={handleSaveBatch}
          onDeleteBatch={handleDeleteBatch}
          onToast={showToast}
        />
      )}

      {current.screen === 'BATCH_VIEW' && (
        <BatchViewScreen
          db={db}
          batchId={current.param || 0}
          onBack={goBack}
          onNavigate={navigate}
        />
      )}

      {current.screen === 'CALENDAR' && (
        <CalendarScreen
          db={db}
          onBack={goBack}
          onToggleWeeklyOff={handleToggleWeeklyOff}
          onAddHoliday={handleAddHoliday}
          onToggleHoliday={(id) =>
            setDb((prev) => ({
              ...prev,
              holidays: prev.holidays.map((h) =>
                h.id === id ? { ...h, active: !h.active } : h
              ),
            }))
          }
          onToggleAllHolidays={(active) =>
            setDb((prev) => ({
              ...prev,
              holidays: prev.holidays.map((h) => ({ ...h, active })),
            }))
          }
          onDeleteHoliday={(id) =>
            setDb((prev) => ({
              ...prev,
              holidays: prev.holidays.filter((h) => h.id !== id),
            }))
          }
          onToast={showToast}
        />
      )}

      {current.screen === 'REPORTS' && (
        <ReportsScreen
          db={db}
          onBack={goBack}
          onNavigate={(s) => navigate(s)}
          onToast={showToast}
        />
      )}

      {current.screen === 'MONTHLY' && (
        <MonthlyIncomeScreen db={db} onBack={goBack} />
      )}

      {current.screen === 'TIMETABLE' && (
        <TimetableScreen
          db={db}
          onBack={goBack}
          onToggleBell={(bellEnabled) => updateSettings({ bellEnabled })}
          onNavigate={(s) => navigate(s)}
        />
      )}

      {current.screen === 'MORE' && (
        <MoreSettingsScreen
          db={db}
          onNavigate={(s) => navigate(s)}
          onToggleDark={toggleDark}
          onChangeLang={changeLang}
          onUpdateProfile={updateSettings}
          onUploadLogo={(logo) => updateSettings({ logo })}
          onSetPin={(pin) => updateSettings({ pin })}
          onToast={showToast}
        />
      )}

      {current.screen === 'BACKUP' && (
        <BackupScreen
          db={db}
          onBack={goBack}
          onExportBackup={handleExportBackup}
          onImportBackup={(imported) => {
            setDb(imported);
            navigate('HOME');
          }}
          onResetDemo={() => {
            setDb(createSeedDatabase());
            showToast(tr(lang, 'डेमो डेटा रीसेट हो गया ✓', 'Demo data restored ✓'));
          }}
          onClearAll={() => {
            setDb(createEmptyDatabase());
            showToast(tr(lang, 'नया खाली डेटाबेस तैयार है', 'All data cleared'));
          }}
          onUpdateSettings={updateSettings}
          onToast={showToast}
        />
      )}
        </motion.div>
      </AnimatePresence>

      {/* Curved Notch Bottom Navigation Bar */}
      <CurvedNotchBottomNav
        currentScreen={current.screen}
        lang={lang}
        onNavigate={(s) => navigate(s)}
      />

      {/* Quick Edit Coaching Name Dialog */}
      {editNameOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditNameOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (nameDraft.trim()) {
                updateSettings({ coachingName: nameDraft.trim() });
                showToast(tr(lang, 'नाम अपडेट हो गया ✓', 'Name updated ✓'));
              }
              setEditNameOpen(false);
            }}
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-sm w-full p-5 space-y-4"
          >
            <h3 className="text-base font-bold">
              {tr(lang, 'कोचिंग का नाम बदलें', 'Edit Coaching Name')}
            </h3>
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="neu-inset w-full px-4 py-3 rounded-[14px] text-sm focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditNameOpen(false)}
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

      {/* Receipt / WhatsApp Reminder Modal */}
      {modalPayload && (
        <ReceiptReminderModal
          payload={modalPayload}
          settings={db.settings}
          lang={lang}
          onClose={() => setModalPayload(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
