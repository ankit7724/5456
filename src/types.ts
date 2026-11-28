export type Language = 'hi' | 'en';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Leave';

export type ScreenName =
  | 'HOME'
  | 'STUDENTS'
  | 'STUDENT_FORM'
  | 'STUDENT_DETAIL'
  | 'FEES'
  | 'FEE_COLLECT'
  | 'FEE_REPORT'
  | 'ATTENDANCE'
  | 'ATT_REPORT'
  | 'STUDENT_ATT'
  | 'BATCHES'
  | 'BATCH_VIEW'
  | 'REPORTS'
  | 'MONTHLY'
  | 'PENDING'
  | 'CALENDAR'
  | 'TIMETABLE'
  | 'BACKUP'
  | 'MORE';

export interface RouteState {
  screen: ScreenName;
  param?: number;
}

export interface Student {
  id: number;
  name: string;
  mobile: string;
  parentMobile: string;
  studentClass: string;
  address: string;
  admissionDate: string; // YYYY-MM-DD
  monthlyFee: number;
  batchId: number;
  photo?: string; // base64 data URL
  active: boolean;
  leavingDate?: string;
  inactiveReason?: string;
}

export interface Batch {
  id: number;
  name: string;
  timing: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

export interface FeeRecord {
  id: number;
  studentId: number;
  month: number;
  year: number;
  amountPaid: number;
  paidDate: string; // YYYY-MM-DD
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  remark?: string;
}

export interface FeeDiscount {
  id: number;
  studentId: number;
  amount: number;
  appliedDate: string;
  fromDate: string;
  toDate: string;
  remark?: string;
}

export interface AttendanceRecord {
  studentId: number;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export interface Holiday {
  id: number;
  date: string; // YYYY-MM-DD
  name: string;
  active: boolean;
}

export interface CoachingSettings {
  coachingName: string;
  tagline: string;
  phone: string;
  address: string;
  logo?: string; // base64 data URL
  dark: boolean;
  lang: Language;
  pin?: string;
  weeklyOffDays: number[]; // 0=Sun..6=Sat
  bellEnabled: boolean;
  bellStartTone?: 'chime' | 'bell' | 'soft';
  bellEndTone?: 'chime' | 'bell' | 'soft';
  autoBackupEnabled: boolean;
  autoBackupFreq: 'daily' | 'weekly';
  lastBackupAt?: number;
}

export interface AppDatabase {
  students: Student[];
  batches: Batch[];
  fees: FeeRecord[];
  discounts: FeeDiscount[];
  attendance: AttendanceRecord[];
  holidays: Holiday[];
  settings: CoachingSettings;
  nextId: number;
}
