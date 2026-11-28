import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarCheck2,
  Home,
  IndianRupee,
  Settings,
  Users,
} from 'lucide-react';
import { Language, ScreenName } from '../types';
import { tr } from '../i18n';

export type SquircleTone =
  | 'cyan'
  | 'purple'
  | 'emerald'
  | 'blue'
  | 'amber'
  | 'coral'
  | 'sky'
  | 'lime'
  | 'slate'
  | 'gold';

const TONE_GRADIENTS: Record<SquircleTone, string> = {
  cyan: 'from-cyan-400 to-teal-500 shadow-cyan-500/35',
  purple: 'from-violet-500 to-indigo-600 shadow-violet-500/35',
  emerald: 'from-emerald-400 to-green-600 shadow-emerald-500/35',
  blue: 'from-blue-500 to-indigo-600 shadow-blue-500/35',
  amber: 'from-amber-400 to-orange-500 shadow-amber-500/35',
  coral: 'from-rose-400 to-red-500 shadow-rose-500/35',
  sky: 'from-sky-400 to-blue-500 shadow-sky-500/35',
  lime: 'from-lime-400 to-emerald-500 shadow-lime-500/35',
  slate: 'from-slate-700 to-slate-900 shadow-slate-700/35',
  gold: 'from-yellow-400 to-amber-500 shadow-amber-400/40',
};

export function SquircleIcon({
  icon,
  tone = 'blue',
  size = 'md',
}: {
  icon: React.ReactNode;
  tone?: SquircleTone;
  size?: 'sm' | 'md' | 'lg';
}) {
  const outer =
    size === 'sm'
      ? 'w-11 h-11 rounded-[15px] p-1'
      : size === 'lg'
        ? 'w-16 h-16 rounded-[22px] p-1.5'
        : 'w-13 h-13 rounded-[18px] p-1.5';
  const inner =
    size === 'sm'
      ? 'rounded-[11px]'
      : size === 'lg'
        ? 'rounded-[16px]'
        : 'rounded-[13px]';

  return (
    <div className={`neu-card-sm shrink-0 flex items-center justify-center ${outer}`}>
      <div
        className={`w-full h-full ${inner} bg-gradient-to-br ${TONE_GRADIENTS[tone]} shadow-lg flex items-center justify-center text-white relative overflow-hidden`}
      >
        <div className="absolute inset-x-0 top-0 h-1/2 bg-white/20 pointer-events-none" />
        <div className="relative z-10 flex items-center justify-center">{icon}</div>
      </div>
    </div>
  );
}

const AVATAR_TONES: SquircleTone[] = ['purple', 'emerald', 'blue', 'amber', 'coral', 'cyan'];

export function StudentAvatar({
  id,
  name,
  photo,
  size = 46,
}: {
  id: number;
  name: string;
  photo?: string;
  size?: number;
}) {
  const tone = AVATAR_TONES[Math.abs(id) % AVATAR_TONES.length];
  const initial = (name || '?').trim().charAt(0).toUpperCase();

  if (photo) {
    return (
      <div
        className="neu-card-sm rounded-[15px] p-0.5 shrink-0 overflow-hidden"
        style={{ width: size, height: size }}
      >
        <img
          src={photo}
          alt={name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-[12px]"
        />
      </div>
    );
  }

  return (
    <div
      className="neu-card-sm rounded-[15px] p-1 shrink-0"
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full rounded-[11px] bg-gradient-to-br ${TONE_GRADIENTS[tone]} flex items-center justify-center text-white font-bold text-base shadow-md relative overflow-hidden`}
      >
        <div className="absolute inset-x-0 top-0 h-1/2 bg-white/20 pointer-events-none" />
        <span className="relative z-10">{initial}</span>
      </div>
    </div>
  );
}

export function NeuToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-all duration-200 ${
        checked
          ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.45)]'
          : 'neu-inset'
      }`}
    >
      <span
        className={`inline-block h-6 w-6 rounded-full transition-transform duration-200 shadow-md ${
          checked
            ? 'translate-x-6 bg-[#14172B] border border-white/20'
            : 'translate-x-0 bg-white dark:bg-slate-300'
        }`}
      />
    </button>
  );
}

export function WaveSubHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative bg-gradient-to-br from-[#191D3D] via-[#1E244B] to-[#283166] dark:from-[#0E1123] dark:via-[#141936] dark:to-[#1B224A] text-white pt-4 pb-8 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="w-10 h-10 rounded-[14px] bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-indigo-200/85 truncate mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {rightAction && <div className="shrink-0">{rightAction}</div>}
        </div>
        {children && <div className="mt-4">{children}</div>}
      </div>

      {/* Gentle shallow curve transitioning into Neumorphic background */}
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-4 sm:h-5 pointer-events-none"
      >
        <path
          d="M0,12 Q720,38 1440,12 L1440,40 L0,40 Z"
          className="fill-[var(--neu-bg)]"
        />
      </svg>
    </div>
  );
}

interface NavTabItem {
  screen: ScreenName;
  hi: string;
  en: string;
  icon: (active: boolean) => React.ReactNode;
  glowClass: string;
}

const NAV_TABS: NavTabItem[] = [
  {
    screen: 'HOME',
    hi: 'डैशबोर्ड',
    en: 'Dashboard',
    icon: (active) => <Home className={`w-5 h-5 ${active ? 'text-slate-950 stroke-[2.3]' : ''}`} />,
    glowClass: 'from-emerald-300 via-teal-400 to-cyan-400 shadow-[0_6px_22px_rgba(45,212,191,0.55)]',
  },
  {
    screen: 'STUDENTS',
    hi: 'विद्यार्थी',
    en: 'Students',
    icon: (active) => <Users className={`w-5 h-5 ${active ? 'text-slate-950 stroke-[2.3]' : ''}`} />,
    glowClass: 'from-sky-300 via-cyan-400 to-blue-400 shadow-[0_6px_22px_rgba(56,189,248,0.55)]',
  },
  {
    screen: 'PENDING',
    hi: 'फीस बैलेंस',
    en: 'Fees Due',
    icon: (active) => <IndianRupee className={`w-5 h-5 ${active ? 'text-slate-950 stroke-[2.4]' : ''}`} />,
    glowClass: 'from-amber-300 via-yellow-400 to-emerald-400 shadow-[0_6px_22px_rgba(251,191,36,0.55)]',
  },
  {
    screen: 'ATTENDANCE',
    hi: 'उपस्थिति',
    en: 'Attendance',
    icon: (active) => (
      <CalendarCheck2 className={`w-5 h-5 ${active ? 'text-slate-950 stroke-[2.3]' : ''}`} />
    ),
    glowClass: 'from-lime-300 via-emerald-400 to-teal-400 shadow-[0_6px_22px_rgba(52,211,153,0.55)]',
  },
  {
    screen: 'MORE',
    hi: 'सेटिंग्स',
    en: 'Settings',
    icon: (active) => <Settings className={`w-5 h-5 ${active ? 'text-slate-950 stroke-[2.3]' : ''}`} />,
    glowClass: 'from-cyan-300 via-teal-300 to-emerald-400 shadow-[0_6px_22px_rgba(45,212,191,0.55)]',
  },
];

export function CurvedNotchBottomNav({
  currentScreen,
  lang,
  onNavigate,
}: {
  currentScreen: ScreenName;
  lang: Language;
  onNavigate: (screen: ScreenName) => void;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [barWidth, setBarWidth] = React.useState<number>(380);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setBarWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const screenToTabIndex = (): number => {
    if (currentScreen === 'HOME') return 0;
    if (
      currentScreen === 'STUDENTS' ||
      currentScreen === 'STUDENT_FORM' ||
      currentScreen === 'STUDENT_DETAIL'
    )
      return 1;
    if (
      currentScreen === 'PENDING' ||
      currentScreen === 'FEES' ||
      currentScreen === 'FEE_COLLECT' ||
      currentScreen === 'FEE_REPORT'
    )
      return 2;
    if (
      currentScreen === 'ATTENDANCE' ||
      currentScreen === 'ATT_REPORT' ||
      currentScreen === 'STUDENT_ATT'
    )
      return 3;
    return 4;
  };

  const activeIdx = screenToTabIndex();
  const activeTab = NAV_TABS[activeIdx];

  const padX = 18;
  const innerW = Math.max(200, barWidth - padX * 2);
  const centerX = padX + innerW * ((activeIdx + 0.5) / 5);

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none pb-2.5 sm:pb-3.5 px-3 sm:px-5">
      <div
        ref={wrapRef}
        className="max-w-lg mx-auto relative pointer-events-auto h-[80px] select-none"
      >
        {/* Seamless Single-Path Concave Curved-Notch Bar with Spring Motion */}
        <div className="absolute inset-x-0 bottom-0 h-[64px] rounded-[22px] overflow-hidden shadow-[0_14px_34px_rgba(8,10,22,0.42)]">
          <motion.svg
            width="2400"
            height="64"
            viewBox="0 0 2400 64"
            className="h-[64px] w-[2400px] max-w-none block will-change-transform"
            initial={false}
            animate={{ x: centerX - 1200 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.85 }}
          >
            <path
              d="M0,0 L1158,0 C1172,0 1175,30 1200,30 C1225,30 1228,0 1242,0 L2400,0 L2400,64 L0,64 Z"
              className="fill-[#161926] dark:fill-[#0B0D18]"
            />
            <path
              d="M0,0.5 L1158,0.5 C1172,0.5 1175,30.5 1200,30.5 C1225,30.5 1228,0.5 1242,0.5 L2400,0.5"
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
          </motion.svg>
        </div>

        {/* Live Glowing Floating Active Circle cradled inside the concave notch */}
        <motion.div
          className="absolute top-0 left-0 w-[44px] h-[44px] rounded-full will-change-transform pointer-events-none z-20"
          initial={false}
          animate={{ x: centerX - 22 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26, mass: 0.85 }}
        >
          <motion.div
            className="absolute inset-0 rounded-full bg-emerald-400/35 blur-md"
            animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.22, 0.45] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            key={activeTab.screen}
            initial={{ scale: 0.72, y: 6 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            className={`relative w-full h-full rounded-full bg-gradient-to-br ${activeTab.glowClass} flex items-center justify-center ring-2 ring-white/20`}
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={activeTab.screen}
                initial={{ scale: 0.55, rotate: -14, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.55, opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex items-center justify-center"
              >
                {activeTab.icon(true)}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* 5-Column Interactive Tap Targets */}
        <nav
          className="relative z-30 grid grid-cols-5 h-[64px] mt-[16px] items-end pb-2"
          style={{ paddingLeft: `${padX}px`, paddingRight: `${padX}px` }}
        >
          {NAV_TABS.map((tab, idx) => {
            const isActive = idx === activeIdx;
            return (
              <motion.button
                key={tab.screen}
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => onNavigate(tab.screen)}
                className="flex flex-col items-center justify-end h-full cursor-pointer focus-visible:outline-none group"
              >
                <motion.div
                  animate={{
                    opacity: isActive ? 0 : 1,
                    scale: isActive ? 0.6 : 1,
                    y: isActive ? -8 : 0,
                  }}
                  transition={{ duration: 0.18 }}
                  className={`text-slate-300 group-hover:text-white ${
                    isActive ? 'pointer-events-none h-0 overflow-hidden' : 'mb-1'
                  }`}
                >
                  {tab.icon(false)}
                </motion.div>
                <span
                  className={`text-[10.5px] leading-none font-semibold tracking-tight whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-emerald-300'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {tr(lang, tab.hi, tab.en)}
                </span>
              </motion.button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
