import { AppDatabase } from '../types';
import { anniversary, formatDate, todayStr } from './dateAndFee';

const STORAGE_KEY = 'ankit_coaching_manager_db_v1';

export function createSeedDatabase(): AppDatabase {
  const today = todayStr();
  const oneMonthAgo = formatDate(anniversary(today, -1));
  const twoMonthsAgo = formatDate(anniversary(today, -2));

  return {
    nextId: 100,
    settings: {
      coachingName: 'Ankit Coaching Classes',
      tagline: 'Learn · Practice · Grow',
      phone: '+91 70241 64024',
      address: 'Bagnoud · Gwalior',
      dark: false,
      lang: 'hi',
      weeklyOffDays: [0], // Sunday
      bellEnabled: true,
      autoBackupEnabled: true,
      autoBackupFreq: 'daily',
      lastBackupAt: Date.now() - 3600_000,
    },
    batches: [
      {
        id: 1,
        name: 'Morning Foundation (कक्षा 1–5)',
        timing: '7:30 AM - 9:00 AM',
        startTime: '07:30',
        endTime: '09:00',
      },
      {
        id: 2,
        name: 'Evening Senior (कक्षा 6–8)',
        timing: '4:00 PM - 5:30 PM',
        startTime: '16:00',
        endTime: '17:30',
      },
    ],
    students: [
      {
        id: 6,
        name: 'Ambika',
        mobile: '+91 98260 11204',
        parentMobile: '+91 98260 11205',
        studentClass: '5',
        address: 'Bagnoud',
        admissionDate: oneMonthAgo,
        monthlyFee: 200,
        batchId: 1,
        active: true,
      },
      {
        id: 9,
        name: 'Pari Sharma',
        mobile: '+91 97530 44120',
        parentMobile: '+91 97530 44121',
        studentClass: '7',
        address: 'Bagnoud',
        admissionDate: oneMonthAgo,
        monthlyFee: 300,
        batchId: 2,
        active: true,
      },
      {
        id: 4,
        name: 'Porvi (Gannu)',
        mobile: '+91 70241 64024',
        parentMobile: '+91 70241 64024',
        studentClass: '6',
        address: 'बगरौड़',
        admissionDate: oneMonthAgo,
        monthlyFee: 250,
        batchId: 2,
        active: true,
      },
      {
        id: 1,
        name: 'शोहित',
        mobile: '+91 91112 30981',
        parentMobile: '+91 91112 30982',
        studentClass: '4',
        address: 'Bagnoud',
        admissionDate: oneMonthAgo,
        monthlyFee: 200,
        batchId: 1,
        active: true,
      },
      {
        id: 2,
        name: 'संजय',
        mobile: '7389527414',
        parentMobile: '7389527414',
        studentClass: '4',
        address: 'Bagnoud',
        admissionDate: oneMonthAgo,
        monthlyFee: 200,
        batchId: 1,
        active: true,
      },
      {
        id: 3,
        name: 'खुशी शर्मा',
        mobile: '+91 62644 49147',
        parentMobile: '+91 62644 49147',
        studentClass: '2',
        address: 'Bagnoud',
        admissionDate: twoMonthsAgo,
        monthlyFee: 200,
        batchId: 1,
        active: true,
      },
    ],
    fees: [
      {
        id: 11,
        studentId: 9,
        month: parseInt(today.substring(5, 7), 10),
        year: parseInt(today.substring(0, 4), 10),
        amountPaid: 300,
        paidDate: today,
        fromDate: oneMonthAgo,
        toDate: today,
      },
      {
        id: 12,
        studentId: 3,
        month: parseInt(today.substring(5, 7), 10),
        year: parseInt(today.substring(0, 4), 10),
        amountPaid: 200,
        paidDate: today,
        fromDate: twoMonthsAgo,
        toDate: oneMonthAgo,
      },
      {
        id: 13,
        studentId: 3,
        month: parseInt(oneMonthAgo.substring(5, 7), 10),
        year: parseInt(oneMonthAgo.substring(0, 4), 10),
        amountPaid: 200,
        paidDate: oneMonthAgo,
        fromDate: oneMonthAgo,
        toDate: today,
      },
    ],
    discounts: [],
    attendance: [
      { studentId: 6, date: today, status: 'Present' },
      { studentId: 9, date: today, status: 'Present' },
      { studentId: 4, date: today, status: 'Present' },
      { studentId: 1, date: today, status: 'Present' },
      { studentId: 2, date: today, status: 'Present' },
      { studentId: 3, date: today, status: 'Present' },
    ],
    holidays: [
      {
        id: 21,
        date: `${today.substring(0, 4)}-01-26`,
        name: 'गणतंत्र दिवस (Republic Day)',
        active: true,
      },
      {
        id: 22,
        date: `${today.substring(0, 4)}-08-15`,
        name: 'स्वतंत्रता दिवस (Independence Day)',
        active: true,
      },
    ],
  };
}

export function createEmptyDatabase(): AppDatabase {
  return {
    nextId: 1,
    settings: {
      coachingName: 'Ankit Coaching Classes',
      tagline: 'Learn · Practice · Grow',
      phone: '',
      address: '',
      dark: false,
      lang: 'hi',
      weeklyOffDays: [0],
      bellEnabled: true,
      autoBackupEnabled: true,
      autoBackupFreq: 'daily',
    },
    batches: [],
    students: [],
    fees: [],
    discounts: [],
    attendance: [],
    holidays: [],
  };
}

export function loadDatabase(): AppDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && Array.isArray(parsed.students) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  const seeded = createSeedDatabase();
  saveDatabase(seeded);
  return seeded;
}

export function saveDatabase(db: AppDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors
  }
}
