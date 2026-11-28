import { AppDatabase, Language, Student } from '../types';
import { MONTHS_EN, MONTHS_HI, WEEKDAYS_EN, WEEKDAYS_HI, tr } from '../i18n';

export function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  if (!dateStr || dateStr.length < 10) return todayStr();
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

export function anniversary(adm: string, monthsToAdd: number): Date {
  const base = parseDate(adm);
  const origDay = base.getDate();
  const target = new Date(base.getFullYear(), base.getMonth() + monthsToAdd, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(origDay, maxDay));
  return target;
}

export function cyclesDue(adm: string, refDateStr?: string): number {
  if (!adm || adm.length < 10) return 0;
  const today = parseDate(refDateStr || todayStr());
  const admY = parseInt(adm.substring(0, 4), 10);
  const admM = parseInt(adm.substring(5, 7), 10);
  let months = (today.getFullYear() - admY) * 12 + (today.getMonth() + 1) - admM;
  if (months < 1) return 0;
  while (months > 0 && anniversary(adm, months).getTime() > today.getTime()) {
    months--;
  }
  return Math.max(0, months);
}

export function cyclesDueFor(student: Student): number {
  const today = todayStr();
  if (student.leavingDate && student.leavingDate.length === 10 && student.leavingDate < today) {
    return cyclesDue(student.admissionDate, student.leavingDate);
  }
  return cyclesDue(student.admissionDate, today);
}

export function paidOf(db: AppDatabase, studentId: number): number {
  return db.fees
    .filter((f) => f.studentId === studentId)
    .reduce((sum, f) => sum + f.amountPaid, 0);
}

export function waivedOf(db: AppDatabase, studentId: number): number {
  return db.discounts
    .filter((d) => d.studentId === studentId)
    .reduce((sum, d) => sum + d.amount, 0);
}

export function pendingOf(db: AppDatabase, student: Student): number {
  const due = student.monthlyFee * cyclesDueFor(student);
  return Math.max(0, due - paidOf(db, student.id) - waivedOf(db, student.id));
}

export function totalPending(db: AppDatabase): number {
  return db.students.reduce((sum, s) => sum + pendingOf(db, s), 0);
}

export function nextDueOf(student: Student): string {
  if (student.monthlyFee <= 0 || !student.admissionDate || student.admissionDate.length < 10) {
    return '—';
  }
  const due = anniversary(student.admissionDate, cyclesDueFor(student) + 1);
  return formatDate(due);
}

export function coverText(lang: Language, adm: string, mf: number, paid: number): string {
  if (mf <= 0 || paid <= 0) return tr(lang, 'अभी कोई नहीं', 'None yet');
  const months = Math.floor(paid / mf + 0.0001);
  if (months <= 0) return tr(lang, 'आंशिक जमा', 'Partial paid');
  const end = anniversary(adm, months);
  end.setDate(end.getDate() - 1);
  return lang === 'en'
    ? `From ${adm} to ${formatDate(end)}`
    : `${adm} से ${formatDate(end)} तक`;
}

export function periodTo(from: string, amt: number, mf: number): string {
  if (mf <= 0) return from;
  const months = Math.max(1, Math.ceil(amt / mf - 0.000001));
  const c = anniversary(from, months);
  c.setDate(c.getDate() - 1);
  return formatDate(c);
}

export function fmtNum(v: number): string {
  return Math.abs(v - Math.round(v)) < 0.001 ? String(Math.round(v)) : v.toFixed(2);
}

export function money(v: number): string {
  return '₹' + fmtNum(v);
}

export function shortMoney(v: number): string {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  return money(v);
}

export function monthName(lang: Language, month1to12: number): string {
  const idx = Math.max(0, Math.min(11, month1to12 - 1));
  return (lang === 'en' ? MONTHS_EN : MONTHS_HI)[idx];
}

export function ymLabel(lang: Language, ym: string): string {
  if (!ym || ym.length < 7) return ym;
  const m = parseInt(ym.substring(5, 7), 10);
  return `${monthName(lang, m)} ${ym.substring(0, 4)}`;
}

export function prettyDate(lang: Language, dateStr: string): string {
  try {
    const d = parseDate(dateStr);
    const wd = (lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_HI)[d.getDay()];
    const isToday = dateStr === todayStr();
    return `${wd}, ${d.getDate()} ${monthName(lang, d.getMonth() + 1)} ${d.getFullYear()}${
      isToday ? ` · ${tr(lang, 'आज', 'Today')}` : ''
    }`;
  } catch {
    return dateStr;
  }
}

export function isHoliday(db: AppDatabase, dateStr: string): boolean {
  try {
    const d = parseDate(dateStr);
    if (db.settings.weeklyOffDays.includes(d.getDay())) return true;
  } catch {
    // ignore
  }
  return db.holidays.some((h) => h.active && h.date === dateStr);
}

export function holidayName(db: AppDatabase, dateStr: string): string {
  const found = db.holidays.find((h) => h.active && h.date === dateStr);
  if (found) return found.name;
  try {
    const d = parseDate(dateStr);
    if (db.settings.weeklyOffDays.includes(d.getDay())) {
      return tr(db.settings.lang, 'साप्ताहिक छुट्टी', 'Weekly Holiday');
    }
  } catch {
    // ignore
  }
  return tr(db.settings.lang, 'छुट्टी', 'Holiday');
}

export function studentAttStats(db: AppDatabase, studentId: number) {
  const recs = db.attendance.filter((a) => a.studentId === studentId);
  const total = recs.length;
  const present = recs.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const absent = recs.filter((a) => a.status === 'Absent').length;
  const late = recs.filter((a) => a.status === 'Late').length;
  const leave = recs.filter((a) => a.status === 'Leave').length;
  const pct = total === 0 ? null : Math.round((present * 100) / total);
  return { total, present, absent, late, leave, pct };
}
