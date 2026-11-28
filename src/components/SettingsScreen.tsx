import React, { useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Camera,
  ChevronRight,
  CloudUpload,
  Download,
  Globe,
  IndianRupee,
  Layers,
  Lock,
  Moon,
  Play,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppDatabase, CoachingSettings, Language, ScreenName } from '../types';
import { tr } from '../i18n';
import { BellTone, playBellChime } from '../utils/sound';
import { NeuToggle, SquircleIcon, SquircleTone, WaveSubHeader } from './NeumorphicUI';

export function MoreSettingsScreen({
  db,
  onNavigate,
  onToggleDark,
  onChangeLang,
  onUpdateProfile,
  onUploadLogo,
  onSetPin,
  onToast,
}: {
  db: AppDatabase;
  onNavigate: (screen: ScreenName) => void;
  onToggleDark: () => void;
  onChangeLang: (lang: Language) => void;
  onUpdateProfile: (patch: Partial<CoachingSettings>) => void;
  onUploadLogo: (dataUrl: string) => void;
  onSetPin: (pin?: string) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [profileModal, setProfileModal] = useState(false);
  const [pinModal, setPinModal] = useState(false);
  const [bellModal, setBellModal] = useState(false);

  const [name, setName] = useState(db.settings.coachingName);
  const [tagline, setTagline] = useState(db.settings.tagline);
  const [phone, setPhone] = useState(db.settings.phone);
  const [address, setAddress] = useState(db.settings.address);

  const [oldPinCheck, setOldPinCheck] = useState('');
  const [newPin, setNewPin] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onToast(tr(lang, 'कोचिंग का नाम लिखें', 'Enter coaching name'));
      return;
    }
    onUpdateProfile({
      coachingName: name.trim(),
      tagline: tagline.trim() || 'Learn · Practice · Grow',
      phone: phone.trim(),
      address: address.trim(),
    });
    setProfileModal(false);
    onToast(tr(lang, 'प्रोफ़ाइल सेव हो गई ✓', 'Profile saved ✓'));
  };

  const handleLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadLogo(reader.result);
        onToast(tr(lang, 'लोगो सेव हो गया ✅', 'Logo saved ✅'));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (db.settings.pin && oldPinCheck !== db.settings.pin) {
      onToast(tr(lang, 'मौजूदा पिन गलत है', 'Current PIN is incorrect'));
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      onToast(tr(lang, '4 अंकों का नया पिन डालें', 'Enter a 4-digit PIN'));
      return;
    }
    onSetPin(newPin);
    setOldPinCheck('');
    setNewPin('');
    setPinModal(false);
    onToast(tr(lang, 'पिन सेट हो गया 🔒', 'PIN lock enabled 🔒'));
  };

  const handleRemovePin = () => {
    if (db.settings.pin && oldPinCheck !== db.settings.pin) {
      onToast(tr(lang, 'पिन हटाने के लिए मौजूदा पिन डालें', 'Enter current PIN to remove lock'));
      return;
    }
    onSetPin(undefined);
    setOldPinCheck('');
    setNewPin('');
    setPinModal(false);
    onToast(tr(lang, 'ऐप लॉक हटा दिया गया', 'App lock removed'));
  };

  const menuItems: Array<{
    title: string;
    subtitle: string;
    tone: SquircleTone;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      title: tr(lang, 'कोचिंग प्रोफाइल', 'Coaching Profile'),
      subtitle: tr(lang, 'नाम, लोगो, फोन, पता (रसीद पर दिखेगा)', 'Name, logo, phone, address (shown on receipt)'),
      tone: 'emerald',
      icon: <Building2 className="w-4 h-4" />,
      onClick: () => {
        setName(db.settings.coachingName);
        setTagline(db.settings.tagline);
        setPhone(db.settings.phone);
        setAddress(db.settings.address);
        setProfileModal(true);
      },
    },
    {
      title: tr(lang, 'ऐप लॉक', 'App Lock'),
      subtitle: db.settings.pin
        ? tr(lang, 'चालू है • पिन बदलें या हटाएं', 'ON • Change or remove PIN')
        : tr(lang, 'बंद है • अपना डेटा सुरक्षित रखें', 'OFF • Protect your data with a PIN'),
      tone: 'purple',
      icon: <Lock className="w-4 h-4" />,
      onClick: () => {
        setOldPinCheck('');
        setNewPin('');
        setPinModal(true);
      },
    },
    {
      title: tr(lang, 'फीस प्रबंधन', 'Fee Management'),
      subtitle: tr(lang, 'फीस जमा करें, रसीद भेजें', 'Collect fees, send receipts'),
      tone: 'lime',
      icon: <IndianRupee className="w-4 h-4" />,
      onClick: () => onNavigate('FEES'),
    },
    {
      title: tr(lang, 'कैलेंडर और छुट्टियाँ', 'Calendar & Holidays'),
      subtitle: tr(lang, 'छुट्टी सेट करें, उपस्थिति देखें', 'Set holidays, view attendance'),
      tone: 'amber',
      icon: <CalendarDays className="w-4 h-4" />,
      onClick: () => onNavigate('CALENDAR'),
    },
    {
      title: tr(lang, 'उपस्थिति', 'Attendance'),
      subtitle: tr(lang, 'रोज़ की उपस्थिति लगाएं', 'Mark daily attendance'),
      tone: 'blue',
      icon: <CalendarCheck2 className="w-4 h-4" />,
      onClick: () => onNavigate('ATTENDANCE'),
    },
    {
      title: tr(lang, 'बैच प्रबंधन', 'Batch Management'),
      subtitle: tr(lang, 'बैच बनाएं और विद्यार्थी जोड़ें', 'Create batches and add students'),
      tone: 'amber',
      icon: <Layers className="w-4 h-4" />,
      onClick: () => onNavigate('BATCHES'),
    },
    {
      title: tr(lang, 'रिपोर्ट्स', 'Reports'),
      subtitle: tr(lang, 'फीस, बकाया, आय और उपस्थिति', 'Fees, dues, income & attendance'),
      tone: 'purple',
      icon: <BarChart3 className="w-4 h-4" />,
      onClick: () => onNavigate('REPORTS'),
    },
    {
      title: tr(lang, 'बैकअप और रिस्टोर', 'Backup & Restore'),
      subtitle: tr(lang, 'डेटा सुरक्षित रखें, ऑटो बैकअप', 'Keep data safe, auto backup'),
      tone: 'cyan',
      icon: <CloudUpload className="w-4 h-4" />,
      onClick: () => onNavigate('BACKUP'),
    },
    {
      title: tr(lang, 'क्लास बेल', 'Class Bell'),
      subtitle: db.settings.bellEnabled
        ? tr(lang, 'चालू • बैच के समय पर घंटी बजेगी', 'ON • Rings at batch start/end time')
        : tr(lang, 'बंद • क्लास शुरू/खत्म होने पर घंटी', 'OFF • Ring when class starts/ends'),
      tone: 'coral',
      icon: <Bell className="w-4 h-4" />,
      onClick: () => setBellModal(true),
    },
  ];

  const toneOptions: Array<{ id: BellTone; hi: string; en: string }> = [
    { id: 'chime', hi: 'डिफ़ॉल्ट चाइम', en: 'Default Chime' },
    { id: 'bell', hi: 'स्कूल बेल', en: 'School Bell' },
    { id: 'soft', hi: 'सॉफ्ट टोन', en: 'Soft Tone' },
  ];

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'और विकल्प', 'More Options')} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-3.5">
        {/* Dark Mode */}
        <div className="neu-card rounded-[22px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <SquircleIcon
              icon={db.settings.dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              tone={db.settings.dark ? 'purple' : 'amber'}
              size="sm"
            />
            <div>
              <p className="font-semibold text-sm">{tr(lang, 'डार्क मोड', 'Dark Mode')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {db.settings.dark
                  ? tr(lang, 'अभी: डार्क', 'Now: Dark')
                  : tr(lang, 'अभी: लाइट', 'Now: Light')}
              </p>
            </div>
          </div>
          <NeuToggle checked={db.settings.dark} onChange={onToggleDark} label="Dark Mode" />
        </div>

        {/* Language Toggle */}
        <div className="neu-card rounded-[22px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <SquircleIcon icon={<Globe className="w-4 h-4" />} tone="sky" size="sm" />
            <div>
              <p className="font-semibold text-sm">{tr(lang, 'भाषा / Language', 'Language / भाषा')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {lang === 'en' ? 'English' : 'हिंदी (Hindi)'}
              </p>
            </div>
          </div>
          <div className="neu-inset rounded-[14px] p-1 flex items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeLang('hi')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-bold cursor-pointer transition-all ${
                lang === 'hi'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                  : 'text-[var(--neu-muted)]'
              }`}
            >
              हिं
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-bold cursor-pointer transition-all ${
                lang === 'en'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                  : 'text-[var(--neu-muted)]'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* All Original Settings Rows */}
        {menuItems.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={item.onClick}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <SquircleIcon icon={item.icon} tone={item.tone} size="sm" />
              <div className="min-w-0">
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-[var(--neu-muted)] truncate">{item.subtitle}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--neu-muted)] shrink-0" />
          </button>
        ))}
      </div>

      {/* Coaching Profile Modal (with Logo Upload matching editName()) */}
      {profileModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setProfileModal(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-md w-full p-5 space-y-3.5"
          >
            <h3 className="text-base font-bold">
              {tr(lang, 'कोचिंग प्रोफाइल', 'Coaching Profile')}
            </h3>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoPick}
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="neu-card-sm inline-flex items-center gap-2 px-3.5 py-2 rounded-[13px] text-xs font-semibold text-blue-600 dark:text-sky-400 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>
                {db.settings.logo
                  ? tr(lang, '✎ लोगो बदलें', '✎ Change Logo')
                  : '+ Upload Logo'}
              </span>
            </button>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr(lang, 'कोचिंग का नाम', 'Coaching name')}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={tr(lang, 'संपर्क नंबर (रसीद पर दिखेगा)', 'Contact number (shown on receipt)')}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={tr(lang, 'पता (रसीद पर दिखेगा)', 'Address (shown on receipt)')}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder={tr(lang, 'टैगलाइन', 'Tagline')}
              className="neu-inset w-full px-3.5 py-2.5 rounded-[14px] text-sm focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProfileModal(false)}
                className="neu-card-sm px-4 py-2 rounded-[12px] text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'रद्द', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-[12px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'सेव', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* App Lock PIN Modal */}
      {pinModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPinModal(false)}
        >
          <form
            onSubmit={handleSavePin}
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-sm w-full p-5 space-y-4"
          >
            <h3 className="text-base font-bold">
              {tr(lang, 'ऐप लॉक (4-अंक पिन)', 'App Lock (4-Digit PIN)')}
            </h3>
            {db.settings.pin && (
              <div>
                <label className="block text-xs text-[var(--neu-muted)] mb-1">
                  {tr(lang, 'मौजूदा पिन', 'Current PIN')}
                </label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={oldPinCheck}
                  onChange={(e) => setOldPinCheck(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="neu-inset w-full px-4 py-2.5 rounded-[14px] text-center text-lg tracking-[0.5em] font-bold focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-xs text-[var(--neu-muted)] mb-1">
                {db.settings.pin
                  ? tr(lang, 'नया 4-अंक पिन', 'New 4-digit PIN')
                  : tr(lang, '4-अंक पिन सेट करें', 'Set 4-digit PIN')}
              </label>
              <input
                type="password"
                maxLength={4}
                inputMode="numeric"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="neu-inset w-full px-4 py-2.5 rounded-[14px] text-center text-lg tracking-[0.5em] font-bold focus:outline-none"
              />
            </div>
            <div className="flex justify-between items-center gap-2 pt-1">
              {db.settings.pin ? (
                <button
                  type="button"
                  onClick={handleRemovePin}
                  className="text-xs font-semibold text-rose-500 cursor-pointer"
                >
                  {tr(lang, 'पिन हटाएं', 'Remove PIN')}
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinModal(false)}
                  className="neu-card-sm px-4 py-2 rounded-[12px] text-xs font-semibold cursor-pointer"
                >
                  {tr(lang, 'बंद करें', 'Close')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-[12px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {tr(lang, 'सेव करें', 'Save')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Class Bell Modal (matching classBellDialog() in MainActivity.java) */}
      {bellModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setBellModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="neu-card rounded-[26px] max-w-md w-full p-5 space-y-4"
          >
            <h3 className="text-base font-bold">{tr(lang, 'क्लास बेल', 'Class Bell')}</h3>

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">
                {tr(lang, 'क्लास बेल चालू करें', 'Enable class bell')}
              </span>
              <NeuToggle
                checked={db.settings.bellEnabled}
                onChange={(v) => onUpdateProfile({ bellEnabled: v })}
              />
            </div>

            <p className="text-xs text-[var(--neu-muted)] leading-relaxed">
              {tr(
                lang,
                'हर बैच में Start/End Time सेट करें (बैच प्रबंधन से) तभी घंटी बजेगी। छुट्टी के दिन घंटी नहीं बजेगी।',
                "Set Start/End time for each batch (in Batch Management) for the bell to ring. It won't ring on a holiday."
              )}
            </p>

            {/* Start Sound */}
            <div className="neu-inset rounded-[18px] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">
                  {tr(lang, '🔔 शुरुआत की आवाज़', '🔔 Start sound')}
                </span>
                <button
                  type="button"
                  onClick={() => playBellChime('start', db.settings.bellStartTone || 'chime')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>{tr(lang, 'सुनें', 'Play')}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {toneOptions.map((t) => {
                  const sel = (db.settings.bellStartTone || 'chime') === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdateProfile({ bellStartTone: t.id })}
                      className={`py-1.5 px-2 rounded-[10px] text-[11px] font-semibold cursor-pointer ${
                        sel
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                          : 'neu-card-sm'
                      }`}
                    >
                      {tr(lang, t.hi, t.en)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* End Sound */}
            <div className="neu-inset rounded-[18px] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold">
                  {tr(lang, '🔔 समाप्ति की आवाज़', '🔔 End sound')}
                </span>
                <button
                  type="button"
                  onClick={() => playBellChime('end', db.settings.bellEndTone || 'chime')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[10px] bg-amber-500 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>{tr(lang, 'सुनें', 'Play')}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {toneOptions.map((t) => {
                  const sel = (db.settings.bellEndTone || 'chime') === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onUpdateProfile({ bellEndTone: t.id })}
                      className={`py-1.5 px-2 rounded-[10px] text-[11px] font-semibold cursor-pointer ${
                        sel
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow'
                          : 'neu-card-sm'
                      }`}
                    >
                      {tr(lang, t.hi, t.en)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setBellModal(false)}
                className="px-5 py-2 rounded-[12px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                {tr(lang, 'बंद करें', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BackupScreen({
  db,
  onBack,
  onExportBackup,
  onImportBackup,
  onResetDemo,
  onClearAll,
  onUpdateSettings,
  onToast,
}: {
  db: AppDatabase;
  onBack: () => void;
  onExportBackup: () => void;
  onImportBackup: (json: AppDatabase) => void;
  onResetDemo: () => void;
  onClearAll: () => void;
  onUpdateSettings: (patch: Partial<CoachingSettings>) => void;
  onToast: (msg: string) => void;
}) {
  const lang = db.settings.lang;
  const restoreRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppDatabase;
        if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.fees)) {
          onImportBackup(parsed);
          onToast(tr(lang, 'डेटा वापस आ गया ✅', 'Data restored ✅'));
        } else {
          onToast(tr(lang, 'सही बैकअप फ़ाइल चुनें', 'Choose a valid backup file'));
        }
      } catch {
        onToast(tr(lang, 'बैकअप फ़ाइल पढ़ी नहीं जा सकी', 'Could not read backup file'));
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="pb-28">
      <WaveSubHeader title={tr(lang, 'बैकअप और रिस्टोर', 'Backup & Restore')} onBack={onBack} />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-2 space-y-5">
        <div className="neu-card rounded-[24px] p-5 text-center space-y-2">
          <div className="mx-auto w-fit">
            <SquircleIcon icon={<CloudUpload className="w-6 h-6" />} tone="sky" size="lg" />
          </div>
          <h2 className="text-base font-bold pt-1">
            {tr(lang, 'अपने डेटा को सुरक्षित रखें', 'Keep Your Data Safe')}
          </h2>
          <p className="text-xs text-[var(--neu-muted)] max-w-md mx-auto">
            {tr(
              lang,
              'आपका सारा डेटा आपके डिवाइस में सेव रहता है। नियमित रूप से बैकअप फाइल डाउनलोड करें।',
              'All your coaching data stays saved locally. Export regular backups anytime.'
            )}
          </p>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 pt-1">
            {tr(lang, 'आखिरी बैकअप:', 'Last Backup:')}{' '}
            {db.settings.lastBackupAt
              ? new Date(db.settings.lastBackupAt).toLocaleString()
              : tr(lang, 'अभी तक नहीं', 'Not yet')}
          </p>
        </div>

        {/* Auto Backup Preferences */}
        <div className="neu-card rounded-[22px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold text-sm">{tr(lang, 'ऑटो बैकअप रिमाइंडर', 'Auto Backup')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'डेटा सुरक्षा के लिए नियमित अंतराल', 'Regular backup tracking')}
              </p>
            </div>
            <NeuToggle
              checked={db.settings.autoBackupEnabled}
              onChange={(v) => onUpdateSettings({ autoBackupEnabled: v })}
            />
          </div>

          {db.settings.autoBackupEnabled && (
            <div className="neu-inset rounded-[14px] p-1 grid grid-cols-2 gap-1">
              {(['daily', 'weekly'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => onUpdateSettings({ autoBackupFreq: freq })}
                  className={`py-2 rounded-[10px] text-xs font-bold cursor-pointer ${
                    db.settings.autoBackupFreq === freq
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow'
                      : 'text-[var(--neu-muted)]'
                  }`}
                >
                  {freq === 'daily'
                    ? tr(lang, 'रोज़ (Daily)', 'Daily')
                    : tr(lang, 'साप्ताहिक (Weekly)', 'Weekly')}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <input
          ref={restoreRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFile}
        />

        <div className="space-y-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center gap-3.5 text-left cursor-pointer"
          >
            <SquircleIcon icon={<Download className="w-4 h-4" />} tone="emerald" size="sm" />
            <div>
              <p className="font-bold text-sm">{tr(lang, 'बैकअप फाइल बनाएं', 'Create Backup File')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'पूरा डेटा .json फाइल में सेव करें', 'Download all records as .json')}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => restoreRef.current?.click()}
            className="w-full neu-card neu-press rounded-[22px] p-4 flex items-center gap-3.5 text-left cursor-pointer"
          >
            <SquircleIcon icon={<Upload className="w-4 h-4" />} tone="amber" size="sm" />
            <div>
              <p className="font-bold text-sm">{tr(lang, 'बैकअप से डेटा वापस लाएं', 'Restore Data from Backup')}</p>
              <p className="text-xs text-[var(--neu-muted)]">
                {tr(lang, 'पहले की बैकअप फ़ाइल चुनें', 'Choose an earlier .json backup file')}
              </p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onResetDemo}
              className="neu-card neu-press rounded-[18px] p-3.5 flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-blue-500" />
              <span>{tr(lang, 'डेमो डेटा रीसेट', 'Reset Demo Data')}</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="neu-card neu-press rounded-[18px] p-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-rose-500 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>{tr(lang, 'नया खाली डेटाबेस', 'Clear All Data')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
