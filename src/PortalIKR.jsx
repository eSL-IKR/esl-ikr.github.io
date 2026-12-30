import SemesterRacks from './SemesterRacks';
import { LandingSupport } from './ux-patch/LandingSupport';
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AlertCircle, BookOpen, Box, Cpu, CircuitBoard, Network, Cable, ArrowLeft, Calculator, ChevronDown, ChevronRight, ChevronUp, Search, X, Loader2, Code2, Server, Database, GraduationCap, Waves, ClipboardCheck, Router, Terminal, Radar, Flame, Compass, ShieldCheck, Bot, Wrench, TrendingUp } from 'lucide-react';

import PortalHero, { LabBand } from './PortalHero';
import ThemeToggle from './ThemeToggle';
import ProgressBackup from './ProgressBackup';
import useTheme from './useTheme';
import StudioNav from './StudioNav';
import './studio.css';
import './ux-patch/responsive-ux.css'; // ESL-IKR RESPONSIVE UX V1
import { ResumeLearning, LearningHub, Breadcrumb, StudentFooter, DeferredFeatures, readLastModule, storeLastModule } from './ux-patch/StudentExperience';
import { rankSearch, MODULE_NAMES } from './ux-patch/student-search';
import './ux-patch/student-experience.css'; // ESL-IKR STUDENT EXPERIENCE V1
import { computeModuleMastery, computeOverallMastery, getRecommendations, loadMasteryStore } from './mastery/masteryEngine';
import { ADMIN_CHANGE_EVENT } from './mastery/adminMode';
import SemesterMasteryChart from './mastery/SemesterMasteryChart';
import './mastery/smart-mastery.css';
// ESL-IKR LEARNING HUB V1

// Import modul menggunakan lazy loading untuk penjimatan data internet
const ModuleIKR3013 = lazy(() => import('./IKR3013')); 
const ModuleIKR3023 = lazy(() => import('./IKR3023'));
const ModuleIKR3033 = lazy(() => import('./IKR3033'));
const ModuleIKR3043 = lazy(() => import('./IKR3043'));
const ModuleIKR3053 = lazy(() => import('./IKR3053'));
const ModuleIKR3082 = lazy(() => import('./IKR3082'));
const ModuleIKR3093 = lazy(() => import('./IKR3093'));
const ModuleIKR3063 = lazy(() => import('./IKR3063'));
const ModuleIKR3073 = lazy(() => import('./IKR3073'));
const ModuleIKR3103 = lazy(() => import('./IKR3103'));
const ModuleIKR3113 = lazy(() => import('./IKR3113'));
const ModuleIKR3133 = lazy(() => import('./IKR3133'));
const ModuleIKR3122 = lazy(() => import('./IKR3122'));
const ModuleIKR3143 = lazy(() => import('./IKR3143'));
const ModuleIKR3153 = lazy(() => import('./IKR3153'));
const ModuleIKR3163 = lazy(() => import('./IKR3163'));
const ModulePCLab = lazy(() => import('./PCLab3D'));
const InkOrbitFeatures = lazy(() => import('./components/ui/ink-orbit-features'));
const SmartMasteryDashboard = lazy(() => import('./mastery/SmartMasteryDashboard'));

// Komponen Skrin Loading (Responsif)
const LoadingScreen = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white relative overflow-hidden px-4 text-center">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900"></div>
    <Loader2 size={48} className="text-blue-500 animate-spin mb-4 relative z-10" />
    <h2 className="text-xl md:text-2xl font-bold relative z-10 tracking-wide">Memuatkan Sistem...</h2>
    <p className="text-slate-400 text-xs md:text-sm mt-2 relative z-10">Menyediakan persekitaran pembelajaran.</p>
  </div>
);

const FEATURES = {
  IKR3013: [['ai', 'Perunding AI']],
  IKR3023: [['3d', 'Simulasi Rak 3D']],
  IKR3033: [['ai', 'FiberPintar AI'], ['otdr', 'OTDR']],
  IKR3043: [['calc', 'Kalkulator IP'], ['quiz', 'Kuiz 150 soalan']],
  IKR3053: [['quiz', 'Kuiz']],
  IKR3082: [['quiz', 'Kuiz']],
  IKR3063: [['quiz', 'Kuiz']],
  IKR3073: [['quiz', 'Kuiz']],
  IKR3093: [['quiz', 'Kuiz']],
  IKR3103: [['quiz', 'Kuiz 150 soalan']],
  IKR3113: [['quiz', 'Kuiz 180 soalan']],
  IKR3133: [['quiz', 'Kuiz 120 soalan']],
  IKR3122: [['quiz', 'Kuiz 180 soalan']],
  IKR3143: [['quiz', 'Kuiz 120 soalan']],
  IKR3153: [['quiz', 'Kuiz 80 soalan']],
  IKR3163: [['quiz', 'Kuiz 100 soalan']],
};

const FEATURE_ICONS = { ai: Bot, '3d': Box, calc: Calculator, otdr: Radar, quiz: ClipboardCheck };

// Kemajuan bacaan dibaca daripada localStorage. Kebanyakan modul simpan '<kod>-read-state' (tatasusunan benar/palsu);
// IKR3013 dan IKR3023 simpan bilangan topik dibuka (8 topik setiap satu).
const LEGACY_PROGRESS = { IKR3013: { key: 'ikr3013_progress', total: 8 }, IKR3023: { key: 'ikr3023_progress', total: 8 } };

function readProgress(code) {
  try {
    const legacy = LEGACY_PROGRESS[code];
    if (legacy) {
      const done = Math.min(legacy.total, Math.max(0, parseInt(localStorage.getItem(legacy.key), 10) || 0));
      return { done, total: legacy.total };
    }
    const saved = JSON.parse(localStorage.getItem(`${code.toLowerCase()}-read-state`));
    if (Array.isArray(saved) && saved.length > 0) return { done: saved.filter(Boolean).length, total: saved.length };
  } catch { /* storan tidak tersedia atau data rosak */ }
  return null;
}

const TONE_CLASS = {
  emerald: 'sms-badge-emerald',
  cyan: 'sms-badge-cyan',
  amber: 'sms-badge-amber',
  rose: 'sms-badge-rose',
  neutral: 'sms-badge-neutral',
};

const BAR_COLOR = {
  emerald: '#22c55e',
  cyan: '#38bdf8',
  amber: '#f59e0b',
  rose: '#ef4444',
  neutral: '#64748b',
};

function pctTone(pct) {
  if (pct === null || pct === undefined) return 'neutral';
  if (pct >= 80) return 'emerald';
  if (pct >= 60) return 'cyan';
  if (pct >= 40) return 'amber';
  return 'rose';
}

function CardMeta({ code, progress, mastery }) {
  const features = FEATURES[code] || [];
  const p = progress[code] || mastery?.reading;
  const pct = p && p.total > 0 ? Math.round((p.done / p.total) * 100) : 0;
  const overallPct = mastery?.overallPct;
  const tone = pctTone(overallPct);
  return (
    <div className="relative z-10 mb-5 md:mb-6">
      <ul className="flex flex-wrap gap-2 mb-4" aria-label="Ciri modul">
        {features.map(([key, label]) => {
          const Icon = FEATURE_ICONS[key];
          return (
            <li key={label} className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full">
              <Icon size={13} aria-hidden="true" /> {label}
            </li>
          );
        })}
        <li className={`sms-badge sms-tabular ${TONE_CLASS[tone]}`}>
          <TrendingUp size={13} aria-hidden="true" />
          <span>{overallPct !== null && overallPct !== undefined ? `Penguasaan ${overallPct}%` : 'Belum Dinilai'}</span>
        </li>
      </ul>
      {p && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-600 sms-tabular">
            <span>{p.done === p.total ? 'Selesai dibaca' : p.done === 0 ? 'Belum dibaca' : 'Bacaan'}: {p.done}/{p.total} bahagian</span>
            {mastery && (
              <span>Dikuasai: {mastery.masteredCount}/{mastery.topics.length} KP</span>
            )}
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Kemajuan bacaan">
            <div className={`h-full rounded-full transition-all ${p.done === p.total ? 'bg-emerald-500' : 'bg-blue-600'}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
    </div>
  );
}

const MODULE_CARDS = [
  {
    code: 'IKR3013',
    codeLabel: 'Modul IKR 3013',
    title: 'Computer Hardware & Software',
    description: 'Pelajari anatomi dalaman komputer, evolusi komponen fizikal, sistem operasi, dan gunakan Perunding AI untuk mereka spesifikasi PC.',
    Icon: Cpu,
    cornerBg: 'from-blue-100',
    iconBg: 'from-blue-500 to-indigo-600 shadow-blue-500/30 group-hover:shadow-blue-500/50',
    badgeCls: 'bg-blue-50/80 border border-blue-100 text-blue-700',
    titleHover: 'text-slate-800 group-hover:text-blue-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(37,99,235,0.12)] hover:border-blue-200',
    arrowHover: 'group-hover:bg-blue-600',
    ctaHover: 'group-hover:text-blue-600',
    descSize: 'text-xs md:text-sm',
  },
  {
    code: 'IKR3023',
    codeLabel: 'Modul IKR 3023',
    title: 'Network Structured Cabling',
    description: 'Kuasai topologi rangkaian, standard pengkabelan, jenis media kabel, fungsi Patch Panel, dan simulasi Rak Server 3D maya.',
    Icon: Network,
    cornerBg: 'from-emerald-100',
    iconBg: 'from-emerald-500 to-teal-600 shadow-emerald-500/30 group-hover:shadow-emerald-500/50',
    badgeCls: 'bg-emerald-50/80 border border-emerald-100 text-emerald-700',
    titleHover: 'text-slate-800 group-hover:text-emerald-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(16,185,129,0.12)] hover:border-emerald-200',
    arrowHover: 'group-hover:bg-emerald-600',
    ctaHover: 'group-hover:text-emerald-600',
    descSize: 'text-xs md:text-sm',
  },
  {
    code: 'IKR3033',
    codeLabel: 'Modul IKR 3033',
    title: 'Fiber Cabling',
    description: 'Kuasai struktur gentian optik, pemilihan kabel dan penyambung, fusion splicing, pengujian kuasa optik, OTDR serta konsultasi FiberPintar AI.',
    Icon: Cable,
    cornerBg: 'from-cyan-100',
    iconBg: 'from-cyan-500 to-blue-600 shadow-cyan-500/30 group-hover:shadow-cyan-500/50',
    badgeCls: 'bg-cyan-50/80 border border-cyan-100 text-cyan-700',
    titleHover: 'text-slate-900 group-hover:text-cyan-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(6,182,212,0.15)] hover:border-cyan-200',
    arrowHover: 'group-hover:bg-cyan-600',
    ctaHover: 'group-hover:text-cyan-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3043',
    codeLabel: 'Modul IKR 3043',
    title: 'Computer Fundamental Network',
    description: 'Nota asas rangkaian, jenis rangkaian, topologi, peranti, alamat IP & subnetting, protokol, keselamatan dan troubleshooting, lengkap dengan kalkulator IP dan kuiz 150 soalan.',
    Icon: Network,
    cornerBg: 'from-blue-100',
    iconBg: 'from-blue-500 to-indigo-600 shadow-blue-500/30 group-hover:shadow-blue-500/50',
    badgeCls: 'bg-blue-50/80 border border-blue-100 text-blue-700',
    titleHover: 'text-slate-900 group-hover:text-blue-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(37,99,235,0.15)] hover:border-blue-200',
    arrowHover: 'group-hover:bg-blue-600',
    ctaHover: 'group-hover:text-blue-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3053',
    codeLabel: 'Modul IKR 3053',
    title: 'Wireless Technology',
    description: 'Wireless Access Point, senibina AP, konfigurasi RF (2.4GHz/5GHz, channel, antenna), band steering dan piawaian Wi-Fi 802.11, lengkap dengan kuiz.',
    Icon: Waves,
    cornerBg: 'from-indigo-100',
    iconBg: 'from-indigo-500 to-violet-600 shadow-indigo-500/30 group-hover:shadow-indigo-500/50',
    badgeCls: 'bg-indigo-50/80 border border-indigo-100 text-indigo-700',
    titleHover: 'text-slate-900 group-hover:text-indigo-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(99,102,241,0.15)] hover:border-indigo-200',
    arrowHover: 'group-hover:bg-indigo-600',
    ctaHover: 'group-hover:text-indigo-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3082',
    codeLabel: 'Modul IKR 3082',
    title: 'Network Documentation',
    description: 'Senarai semak pemasangan & konfigurasi, rajah rangkaian & topologi, prosedur rekod konfigurasi, audit dan alat bantu, lengkap dengan kuiz.',
    Icon: ClipboardCheck,
    cornerBg: 'from-emerald-100',
    iconBg: 'from-emerald-500 to-teal-600 shadow-emerald-500/30 group-hover:shadow-emerald-500/50',
    badgeCls: 'bg-emerald-50/80 border border-emerald-100 text-emerald-700',
    titleHover: 'text-slate-900 group-hover:text-emerald-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(16,185,129,0.15)] hover:border-emerald-200',
    arrowHover: 'group-hover:bg-emerald-600',
    ctaHover: 'group-hover:text-emerald-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3063',
    codeLabel: 'Modul IKR 3063',
    title: 'Ethernet Switching Essentials',
    description: 'Jenis suis, kaedah pensuisan, antara muka, konfigurasi asas, VLAN, Inter-VLAN Routing dan keselamatan rangkaian (STP & Port Security), lengkap dengan kuiz.',
    Icon: Network,
    cornerBg: 'from-amber-100',
    iconBg: 'from-amber-500 to-orange-600 shadow-amber-500/30 group-hover:shadow-amber-500/50',
    badgeCls: 'bg-amber-50/80 border border-amber-100 text-amber-700',
    titleHover: 'text-slate-900 group-hover:text-amber-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(217,119,6,0.15)] hover:border-amber-200',
    arrowHover: 'group-hover:bg-amber-600',
    ctaHover: 'group-hover:text-amber-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3073',
    codeLabel: 'Modul IKR 3073',
    title: 'Basic Routing Configuration',
    description: 'Pengenalan router, boot & IOS, path determination, packet forwarding, konfigurasi asas, jadual penghalaan & static routing, lengkap dengan kuiz.',
    Icon: Router,
    cornerBg: 'from-sky-100',
    iconBg: 'from-sky-500 to-blue-700 shadow-sky-500/30 group-hover:shadow-sky-500/50',
    badgeCls: 'bg-sky-50/80 border border-sky-100 text-sky-700',
    titleHover: 'text-slate-900 group-hover:text-sky-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(2,132,199,0.15)] hover:border-sky-200',
    arrowHover: 'group-hover:bg-sky-600',
    ctaHover: 'group-hover:text-sky-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3093',
    codeLabel: 'Modul IKR 3093',
    title: 'Server Essentials',
    description: 'Senibina pelayan, mesin maya & hypervisor, pemasangan perkakasan, penyejukan, pengujian & RAID, perisian OS server, instalasi dan pengujian OS, lengkap dengan kuiz.',
    Icon: Server,
    cornerBg: 'from-cyan-100',
    iconBg: 'from-slate-700 to-cyan-700 shadow-cyan-500/30 group-hover:shadow-cyan-500/50',
    badgeCls: 'bg-cyan-50/80 border border-cyan-100 text-cyan-700',
    titleHover: 'text-slate-900 group-hover:text-cyan-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(6,182,212,0.15)] hover:border-cyan-200',
    arrowHover: 'group-hover:bg-cyan-600',
    ctaHover: 'group-hover:text-cyan-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3103',
    codeLabel: 'Modul IKR 3103',
    title: 'Network Operating System',
    description: 'Perkhidmatan rangkaian di Linux: Web Server (Apache/Nginx), DNS (BIND9), DHCP (ISC) dan Directory Server (OpenLDAP), lengkap dengan kuiz 150 soalan.',
    Icon: Terminal,
    cornerBg: 'from-green-100',
    iconBg: 'from-green-500 to-emerald-700 shadow-green-500/30 group-hover:shadow-green-500/50',
    badgeCls: 'bg-green-50/80 border border-green-100 text-green-700',
    titleHover: 'text-slate-900 group-hover:text-green-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(22,163,74,0.15)] hover:border-green-200',
    arrowHover: 'group-hover:bg-green-600',
    ctaHover: 'group-hover:text-green-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3113',
    codeLabel: 'Modul IKR 3113',
    title: 'Network Monitoring Services',
    description: 'Pemantauan rangkaian (NMS, SNMP) dan storan NAS/RAID, lengkap dengan kuiz 180 soalan.',
    Icon: Radar,
    cornerBg: 'from-rose-100',
    iconBg: 'from-rose-500 to-fuchsia-700 shadow-rose-500/30 group-hover:shadow-rose-500/50',
    badgeCls: 'bg-rose-50/80 border border-rose-100 text-rose-700',
    titleHover: 'text-slate-900 group-hover:text-rose-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(225,29,72,0.15)] hover:border-rose-200',
    arrowHover: 'group-hover:bg-rose-600',
    ctaHover: 'group-hover:text-rose-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3133',
    codeLabel: 'Modul IKR 3133',
    title: 'Network Security Essentials',
    description: 'Konsep, dasar, peraturan dan konfigurasi firewall rangkaian, lengkap dengan kuiz 120 soalan.',
    Icon: Flame,
    cornerBg: 'from-red-100',
    iconBg: 'from-red-500 to-orange-700 shadow-red-500/30 group-hover:shadow-red-500/50',
    badgeCls: 'bg-red-50/80 border border-red-100 text-red-700',
    titleHover: 'text-slate-900 group-hover:text-red-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(220,38,38,0.15)] hover:border-red-200',
    arrowHover: 'group-hover:bg-red-600',
    ctaHover: 'group-hover:text-red-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3122',
    codeLabel: 'Modul IKR 3122',
    title: 'Project Management',
    description: 'Tinjauan tapak, WLAN, liputan isyarat dan lukisan rangkaian, lengkap dengan kuiz 180 soalan.',
    Icon: Compass,
    cornerBg: 'from-violet-100',
    iconBg: 'from-violet-500 to-fuchsia-700 shadow-violet-500/30 group-hover:shadow-violet-500/50',
    badgeCls: 'bg-violet-50/80 border border-violet-100 text-violet-700',
    titleHover: 'text-slate-900 group-hover:text-violet-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(124,58,237,0.15)] hover:border-violet-200',
    arrowHover: 'group-hover:bg-violet-600',
    ctaHover: 'group-hover:text-violet-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3143',
    codeLabel: 'Modul IKR 3143',
    title: 'Network Security Hardening',
    description: 'Pengukuhan keselamatan rangkaian, dasar & audit, peralatan rangkaian dan sistem, lengkap dengan kuiz 120 soalan.',
    Icon: ShieldCheck,
    cornerBg: 'from-red-100',
    iconBg: 'from-red-500 to-orange-700 shadow-red-500/30 group-hover:shadow-red-500/50',
    badgeCls: 'bg-red-50/80 border border-red-100 text-red-700',
    titleHover: 'text-slate-900 group-hover:text-red-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(220,38,38,0.15)] hover:border-red-200',
    arrowHover: 'group-hover:bg-red-600',
    ctaHover: 'group-hover:text-red-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3153',
    codeLabel: 'Modul IKR 3153',
    title: 'Network Automation Services',
    description: 'Python, Bash, Perl, Ansible/Chef/Puppet, Git dan skrip automasi rangkaian, lengkap dengan kuiz 80 soalan.',
    Icon: Bot,
    cornerBg: 'from-cyan-100',
    iconBg: 'from-cyan-500 to-teal-700 shadow-cyan-500/30 group-hover:shadow-cyan-500/50',
    badgeCls: 'bg-cyan-50/80 border border-cyan-100 text-cyan-700',
    titleHover: 'text-slate-900 group-hover:text-cyan-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(8,145,178,0.15)] hover:border-cyan-200',
    arrowHover: 'group-hover:bg-cyan-600',
    ctaHover: 'group-hover:text-cyan-600',
    descSize: 'text-sm md:text-base',
  },
  {
    code: 'IKR3163',
    codeLabel: 'Modul IKR 3163',
    title: 'Network Maintenance',
    description: 'IPv4, subnetting, VLSM, IPv6, ancaman siber dan hardening end node, lengkap dengan kuiz 100 soalan.',
    Icon: Wrench,
    cornerBg: 'from-violet-100',
    iconBg: 'from-violet-500 to-purple-700 shadow-violet-500/30 group-hover:shadow-violet-500/50',
    badgeCls: 'bg-violet-50/80 border border-violet-100 text-violet-700',
    titleHover: 'text-slate-900 group-hover:text-violet-700',
    cardHover: 'hover:shadow-[0_20px_40px_rgb(124,58,237,0.15)] hover:border-violet-200',
    arrowHover: 'group-hover:bg-violet-600',
    ctaHover: 'group-hover:text-violet-600',
    descSize: 'text-sm md:text-base',
  },
];

const SEMESTERS = [
  { n: 1, count: 6, hover: 'hover:border-blue-300 hover:shadow-[0_16px_36px_rgb(37,99,235,0.15)]', title: 'group-hover:text-blue-700', chev: 'text-blue-600' },
  { n: 2, count: 7, hover: 'hover:border-cyan-300 hover:shadow-[0_16px_36px_rgb(6,182,212,0.15)]', title: 'group-hover:text-cyan-700', chev: 'text-cyan-600' },
  { n: 3, count: 3, hover: 'hover:border-violet-300 hover:shadow-[0_16px_36px_rgb(124,58,237,0.15)]', title: 'group-hover:text-violet-700', chev: 'text-violet-600' },
];

const SEM_OF = {
  IKR3013: 1,
  IKR3023: 1,
  IKR3033: 1,
  IKR3043: 1,
  IKR3053: 1,
  IKR3082: 1,
  IKR3063: 2,
  IKR3073: 2,
  IKR3093: 2,
  IKR3103: 2,
  IKR3113: 2,
  IKR3133: 2,
  IKR3122: 2,
  IKR3143: 3,
  IKR3153: 3,
  IKR3163: 3,
};

const MODULE_TEXT = {
  IKR3013: 'Computer Hardware & Software: pelajari anatomi dalaman komputer, evolusi komponen fizikal, sistem operasi, dan gunakan Perunding AI untuk mereka spesifikasi PC.',
  IKR3023: 'Network Structured Cabling: kuasai topologi rangkaian, standard pengkabelan, jenis media kabel, fungsi patch panel, dan simulasi rak server 3D maya.',
  IKR3033: 'Fiber Cabling: kuasai struktur gentian optik, pemilihan kabel dan penyambung, fusion splicing, pengujian kuasa optik, OTDR serta konsultasi FiberPintar AI.',
  IKR3043: 'Computer Fundamental Network: nota asas rangkaian, jenis rangkaian, topologi, peranti, alamat IP & subnetting, protokol, keselamatan dan troubleshooting.',
  IKR3053: 'Wireless Technology: wireless access point, senibina AP, konfigurasi RF (2.4GHz/5GHz, channel, antenna), band steering dan piawaian Wi-Fi 802.11.',
  IKR3082: 'Network Documentation: senarai semak pemasangan & konfigurasi, rajah rangkaian & topologi, prosedur rekod konfigurasi, audit dan alat bantu.',
  IKR3063: 'Ethernet Switching Essentials: jenis suis, kaedah pensuisan, antara muka, konfigurasi asas, VLAN, Inter-VLAN Routing dan keselamatan rangkaian.',
  IKR3073: 'Basic Routing Configuration: pengenalan router, boot & IOS, path determination, packet forwarding, konfigurasi asas, jadual penghalaan & static routing.',
  IKR3093: 'Server Essentials: senibina pelayan, mesin maya & hypervisor, pemasangan perkakasan, penyejukan, pengujian & RAID, perisian OS server dan instalasi.',
  IKR3103: 'Network Operating System: perkhidmatan rangkaian di Linux: Web Server (Apache/Nginx), DNS (BIND9), DHCP (ISC) dan Directory Server (OpenLDAP).',
  IKR3113: 'Network Monitoring Services: pemantauan rangkaian (NMS, SNMP) dan storan NAS/RAID.',
  IKR3133: 'Network Security Essentials: konsep, dasar, peraturan dan konfigurasi firewall rangkaian.',
  IKR3122: 'Project Management: tinjauan tapak, WLAN, liputan isyarat dan lukisan rangkaian.',
  IKR3143: 'Network Security Hardening: pengukuhan keselamatan rangkaian, dasar & audit, peralatan rangkaian dan sistem.',
  IKR3153: 'Network Automation Services: Python, Bash, Perl, Ansible/Chef/Puppet, Git dan skrip automasi rangkaian.',
  IKR3163: 'Network Maintenance: IPv4, subnetting, VLSM, IPv6, ancaman siber dan hardening end node.',
};

export default function PortalIKR() {
  const [activeSLe, setActiveSLe] = useState(null);
  const [moduleTarget, setModuleTarget] = useState(null);
  const [masteryTab, setMasteryTab] = useState('overview');
  const [expandedCard, setExpandedCard] = useState(null);
  const [activeSem, setActiveSem] = useState(null);
  const [landingTarget, setLandingTarget] = useState(null);
  const [lastModule,setLastModule] = useState(readLastModule);
  const [visibleSection,setVisibleSection] = useState('Utama');
  const [chooserOpen,setChooserOpen] = useState(false);
  const [labTab, setLabTab] = useState('');
  const [adminRevision, setAdminRevision] = useState(0);
  const { theme } = useTheme();
  useEffect(() => {
    const onAdminChange = (e) => {
      if (e?.detail?.reloadModules) setAdminRevision((v) => v + 1);
    };
    window.addEventListener(ADMIN_CHANGE_EVENT, onAdminChange);
    return () => window.removeEventListener(ADMIN_CHANGE_EVENT, onAdminChange);
  }, []);
  const openLab = (tab) => {
    setLabTab(tab);
    setActiveSLe('PCLAB');
  };
  // Halaman modul tiada header portal, jadi butang tema diletakkan terapung.
  const withTheme = (node) => (
    <div key={`${activeSLe}-${adminRevision}`}>
      <div className="esls-module-context"><Breadcrumb semester={SEM_OF[activeSLe]} code={activeSLe} onHome={()=>goLanding('home')} onSemester={()=>chooseSemester(SEM_OF[activeSLe])}/></div>
      {node}
      <ThemeToggle floating />
    </div>
  );
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const searching = q !== '';
  const matchedCodes = searching ? new Set(rankSearch(Object.entries(MODULE_TEXT).map(([id,description])=>({id,title:MODULE_NAMES[id],description})),q).map(a=>a.id)) : null;
  const show = (code) => searching ? matchedCodes.has(code) : SEM_OF[code] === activeSem;
  const matchCount = Object.keys(SEM_OF).filter(show).length;
  // Dibaca semula pada setiap render, jadi kemajuan terkini muncul apabila pengguna kembali ke senarai modul
  const progress = Object.fromEntries(Object.keys(FEATURES).map((c) => [c, readProgress(c)]));
  const masteryStore = loadMasteryStore();
  const masteryByCode = Object.fromEntries(Object.keys(FEATURES).map((c) => [c, computeModuleMastery(masteryStore, c)]));
  const overallMastery = computeOverallMastery(masteryStore);
  const semMods = activeSem !== null ? overallMastery.modules.filter((m) => m.semester === activeSem) : [];
  const semTopics = semMods.flatMap((m) => m.topics);
  const semAssessed = semTopics.filter((t) => t.assessed);
  const semPct = semAssessed.length > 0
    ? Math.round(semAssessed.reduce((s, t) => s + t.pct, 0) / semAssessed.length)
    : null;
  const semMastered = semMods.reduce((s, m) => s + m.masteredCount, 0);
  const semNeedsWork = semMods.reduce((s, m) => s + m.needsWorkCount, 0);
  const semReadDone = semMods.reduce((s, m) => s + m.reading.done, 0);
  const semReadTotal = semMods.reduce((s, m) => s + m.reading.total, 0);
  const semReadPct = semReadTotal > 0 ? Math.round((semReadDone / semReadTotal) * 100) : 0;
  const semRecs = activeSem !== null
    ? getRecommendations(masteryStore, 16).filter((r) => r.semester === activeSem).slice(0, 4)
    : [];
  const semHistory = activeSem !== null
    ? (masteryStore.history || []).filter((h) => SEM_OF[h.moduleCode] === activeSem)
    : [];

  const focusModuleCard = (code) => {
    setExpandedCard(code);
    window.setTimeout(() => {
      document.getElementById(`mod-card-${code}`)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const openMastery = (tab = 'overview') => {
    setModuleTarget(null);
    setMasteryTab(typeof tab === 'string' ? tab : 'overview');
    setActiveSLe('MASTERY');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openModule = (code, target = null) => {
    if (!Object.prototype.hasOwnProperty.call(SEM_OF,code)) return;
    storeLastModule(code);setLastModule(code);setQuery('');setActiveSem(SEM_OF[code]);setModuleTarget(target);setActiveSLe(code);
  };
  const moduleProps = {
    onBackToPortal: () => { setModuleTarget(null); setActiveSLe(null); },
    initialTarget: moduleTarget,
    onOpenMastery: () => openMastery('overview'),
  };
  const chooseSemester = (n) => {setActiveSLe(null);setModuleTarget(null);setExpandedCard(null);setQuery('');setActiveSem(n);setLandingTarget(null);window.scrollTo({top:0,behavior:'auto'});};
  const activeNav = activeSLe==='MASTERY'?'Mastery':chooserOpen?'Makmal':activeSem!==null||searching?'Modul':visibleSection;
  useEffect(() => {
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }, [activeSLe, activeSem]);
  useEffect(() => {
    const modal = e=>setChooserOpen(Boolean(e.detail));
    window.addEventListener('esls:chooser-state',modal);
    return ()=>window.removeEventListener('esls:chooser-state',modal);
  }, []);
  useEffect(() => {
    if (activeSLe || activeSem!==null || searching) return;
    let frame=0;
    const measure=()=>{
      frame=0;
      const line=Math.min(window.innerHeight*.35,240);
      const sections=[['eslux-guide','Panduan'],['esls-path-title','Panduan'],['pilih-semester','Modul'],['esls-labs','Makmal'],['faq','Panduan']];
      let current='Utama';
      for(const [id,label] of sections){const node=document.getElementById(id);if(node&&node.getBoundingClientRect().top<=line)current=label;}
      setVisibleSection(current);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
    return ()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame);};
  },[activeSLe,activeSem,searching]);

  // Wait until the original landing components have mounted before navigating.
  const goLanding = (target) => {
    setActiveSLe(null); setQuery(''); setActiveSem(null); setLandingTarget({ target });
  };
  useEffect(() => {
    if (!landingTarget || activeSem !== null || searching || activeSLe) return;
    let frame=0, timer=0, observer=null;
    const navigate=()=>{
      observer?.disconnect();window.clearTimeout(timer);
      frame=requestAnimationFrame(() => {
      const { target } = landingTarget;
      if (target === 'makmal') window.dispatchEvent(new Event('esl:open-lab-chooser'));
      else if (target === 'home') window.scrollTo({ top: 0, behavior: 'auto' });
      else document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      setLandingTarget(null);
      });
    };
    const content=document.getElementById('esls-main');
    if(landingTarget.target==='faq' && content && !content.querySelector('.eslux-features') && typeof MutationObserver!=='undefined'){
      observer=new MutationObserver(()=>{if(content.querySelector('.eslux-features'))navigate();});
      observer.observe(content,{childList:true,subtree:true});
      timer=window.setTimeout(navigate,1800);
    }else navigate();
    return ()=>{observer?.disconnect();window.clearTimeout(timer);if(frame)cancelAnimationFrame(frame);};
  }, [landingTarget, activeSem, searching, activeSLe]);

  if (activeSLe === 'PCLAB') {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <ModulePCLab initialTab={labTab} onBackToPortal={() => setActiveSLe(null)} />
      </Suspense>
    );
  }

  if (activeSLe === 'MASTERY') {
    return (
      <Suspense fallback={<LoadingScreen />}>
        <SmartMasteryDashboard
          key={`mastery-${adminRevision}`}
          initialTab={masteryTab}
          backLabel={activeSem ? `Kembali ke Semester ${activeSem}` : 'Kembali ke Portal Utama'}
          onBackToPortal={() => setActiveSLe(null)}
          onOpenModule={openModule}
          onSelectSemester={chooseSemester}
        />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3013') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3013 {...moduleProps} />
      </Suspense>
    );
  }
  
  if (activeSLe === 'IKR3023') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3023 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3033') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3033 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3043') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3043 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3053') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3053 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3082') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3082 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3093') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3093 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3063') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3063 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3073') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3073 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3103') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3103 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3113') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3113 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3133') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3133 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3122') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3122 {...moduleProps} />
      </Suspense>
    );
  }

  if (activeSLe === 'IKR3143') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3143 {...moduleProps} />
      </Suspense>
    );
  }
  if (activeSLe === 'IKR3153') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3153 {...moduleProps} />
      </Suspense>
    );
  }
  if (activeSLe === 'IKR3163') {
    return withTheme(
      <Suspense fallback={<LoadingScreen />}>
        <ModuleIKR3163 {...moduleProps} />
      </Suspense>
    );
  }

  return (
    <div className="studio-portal eslr-portal min-h-screen font-sans flex flex-col selection:bg-blue-300 selection:text-blue-900 bg-slate-50 relative overflow-hidden">
      <a className="esls-skip" href="#esls-main" onClick={e=>{e.preventDefault();document.getElementById('esls-main')?.focus();}}>Langkau ke kandungan</a>
      <StudioNav modules={MODULE_TEXT} onModule={openModule} onLab={openLab} activeNav={activeNav}
        onHome={() => goLanding('home')}
        onSemester={() => goLanding('pilih-semester')}
        onGuide={() => goLanding('eslux-guide')}
        onChooseLab={() => goLanding('makmal')}
        onMastery={openMastery} />
      
      {/* KOD CSS ANIMASI */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>

      {/* LATAR BELAKANG TEMA IT */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div 
          className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', 
            backgroundSize: '32px 32px' 
          }}>
        </div>
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] max-w-2xl max-h-2xl bg-blue-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] max-w-2xl max-h-2xl bg-indigo-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[40%] h-[40%] max-w-2xl max-h-2xl bg-purple-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Identiti institusi dan eSL-IKR dikekalkan dalam StudioNav sahaja.
          Header lama sengaja dibuang bagi mengelakkan navigasi/logo berganda. */}

      {/* KANDUNGAN UTAMA (Responsif) */}
      <main id="esls-main" tabIndex={-1} className={`flex-1 max-w-6xl mx-auto w-full px-4 py-8 md:py-12 relative z-10 flex flex-col justify-center${activeSem === null && !searching ? ' eslr-main' : ''}`}>
        
        {activeSem === null && !searching && (
          <>
{/* HERO SECTION IT: teks asal dikekalkan, kini bersama model 3D */}
        <PortalHero onOpenLab={openLab} />
          </>
        )}

        {/* Carian pendua dibuang. Gunakan carian pada navigasi header (Ctrl+K). */}

        {activeSem === null && !searching && (
          <>
            <ResumeLearning
              code={lastModule}
              semester={SEM_OF[lastModule]}
              progress={progress[lastModule]}
              onOpen={openModule}
              mastery={overallMastery}
              onOpenMastery={() => openMastery('overview')}
            />
            <LearningHub onBegin={()=>openModule('IKR3013')} onReview={()=>goLanding('pilih-semester')} onPractice={()=>goLanding('makmal')}/>
            <SemesterRacks semesters={SEMESTERS} onSelect={chooseSemester} />

            <LabBand onOpenLab={openLab} />
            <DeferredFeatures eager={landingTarget?.target==='faq'}><Suspense fallback={<div className="esls-feature-placeholder" aria-hidden="true"/>}>
              <InkOrbitFeatures theme={theme} brand="eSL-IKR" className="eslux-features" />
            </Suspense></DeferredFeatures>
            <LandingSupport />
          </>
        )}


        {/* SENARAI MODUL MENGIKUT SEMESTER */}
        {(activeSem !== null || searching) && (
          <>
            <Breadcrumb semester={activeSem} searching={searching} onHome={()=>goLanding('home')}/>
            {searching ? (
              <div className="max-w-6xl mx-auto w-full mb-6 md:mb-8">
                <h2 className="text-2xl md:text-4xl font-black tracking-tight text-slate-900">Hasil carian</h2>
                <p className="text-slate-600 font-medium mt-2" role="status">{matchCount} modul sepadan dengan &ldquo;{query.trim()}&rdquo;</p>
              </div>
            ) : (
            <section className="sms-panel sms-sem-bar max-w-6xl mx-auto w-full mb-8 md:mb-10 space-y-4" aria-label={`Smart Mastery Semester ${activeSem}`}>
              {/* Row 1: Unified Header + High-contrast Semester Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveSem(null)}
                    className="sms-btn sms-btn-secondary text-xs min-h-[44px]"
                  >
                    <ArrowLeft size={16} aria-hidden="true" /> Semua Semester
                  </button>
                  <div className="min-w-0">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                      <TrendingUp size={20} className="text-sky-500 shrink-0" aria-hidden="true" />
                      <span>Smart Mastery · Semester {activeSem}</span>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {SEMESTERS[activeSem - 1].count} modul · Learn. Assess. Analyse. Master.
                    </p>
                  </div>
                </div>

                <div className="sms-seg-group" role="group" aria-label="Tukar semester">
                  {SEMESTERS.map((sem) => (
                    <button
                      key={sem.n}
                      type="button"
                      onClick={() => { setActiveSem(sem.n); setExpandedCard(null); }}
                      aria-pressed={sem.n === activeSem}
                      className={`sms-seg-btn ${sem.n === activeSem ? 'is-active' : ''}`}
                    >
                      Sem {sem.n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 2: 4 KPI Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="sms-sem-tile">
                  <p className="sms-sem-label">Penguasaan Sem {activeSem}</p>
                  <p className="sms-sem-value sms-tabular">{semPct !== null ? `${semPct}%` : 'Belum Dinilai'}</p>
                  <p className="sms-sem-sub">{semAssessed.length}/{semTopics.length} topik dinilai</p>
                </div>
                <div className="sms-sem-tile">
                  <p className="sms-sem-label">Topik Dikuasai</p>
                  <p className="sms-sem-value sms-tabular text-emerald-600 dark:text-emerald-400">{semMastered}/{semTopics.length} KP</p>
                  <p className="sms-sem-sub">tahap Mastered (&gt;= 80%)</p>
                </div>
                <div className="sms-sem-tile">
                  <p className="sms-sem-label">Perlu Pemulihan</p>
                  <p className="sms-sem-value sms-tabular text-amber-600 dark:text-amber-400">{semNeedsWork}</p>
                  <p className="sms-sem-sub">skor di bawah 80%</p>
                </div>
                <div className="sms-sem-tile">
                  <p className="sms-sem-label">Kemajuan Bacaan</p>
                  <p className="sms-sem-value sms-tabular">{semReadPct}%</p>
                  <p className="sms-sem-sub">{semReadDone}/{semReadTotal} bahagian</p>
                </div>
              </div>

              {/* Row 3: Smart Mastery Graph */}
              <SemesterMasteryChart
                semester={activeSem}
                modules={semMods}
                history={semHistory}
                onSelectModule={focusModuleCard}
              />

              {/* Row 4: Quick Analytics Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Data disimpan secara tempatan pada pelayar ini (ambang analitik eSL-IKR, bukan skema pemarkahan rasmi JTM).
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openMastery('mistakes')}
                    className="sms-btn sms-btn-secondary text-xs min-h-[44px]"
                  >
                    Kesilapan Saya ({overallMastery.activeMistakes})
                  </button>
                  <button
                    type="button"
                    onClick={() => openMastery('history')}
                    className="sms-btn sms-btn-secondary text-xs min-h-[44px]"
                  >
                    Sejarah &amp; Graf ({overallMastery.totalAttempts})
                  </button>
                  <button
                    type="button"
                    onClick={() => openMastery('report')}
                    className="sms-btn sms-btn-primary text-xs min-h-[44px]"
                  >
                    Laporan Prestasi
                  </button>
                </div>
              </div>

              {/* Row 5: Conditional Weak-Topic Recommendations */}
              {semRecs.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-700/70 space-y-2.5">
                  <p className="text-xs font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <AlertCircle size={15} aria-hidden="true" />
                    <span>Topik Perlu Perhatian (Semester {activeSem})</span>
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {semRecs.map((rec) => (
                      <div key={rec.topicId} className="sms-sem-tile flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{rec.moduleCode} · {rec.kpCode}</p>
                            <p className="text-xs sm:text-sm font-bold leading-snug">{rec.title}</p>
                          </div>
                          <span className={`sms-badge sms-tabular shrink-0 ${TONE_CLASS[rec.classification.tone]}`}>{rec.pct}%</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openModule(rec.moduleCode, { view: rec.noteSectionId })}
                            className="sms-btn sms-btn-secondary text-xs min-h-[44px]"
                          >
                            <BookOpen size={14} aria-hidden="true" /> Buka Nota
                          </button>
                          <button
                            type="button"
                            onClick={() => openModule(rec.moduleCode, { view: 'quiz', quizMode: 'learn', kpId: rec.kpId })}
                            className="sms-btn sms-btn-primary text-xs min-h-[44px]"
                          >
                            <TrendingUp size={14} aria-hidden="true" /> Latih Pemulihan
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
            )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 pb-12">
          {searching && matchCount === 0 && (
            <p className="md:col-span-2 text-slate-600 font-medium">Tiada modul sepadan. Cuba kata kunci lain.</p>
          )}
          {MODULE_CARDS.filter((card) => show(card.code)).map((card) => {
            const { Icon } = card;
            const modMastery = masteryByCode[card.code];
            const isExp = expandedCard === card.code;
            const topics = modMastery?.topics || [];
            return (
              <article
                key={card.code}
                id={`mod-card-${card.code}`}
                className={`group text-left bg-white/70 backdrop-blur-xl rounded-[2rem] p-6 md:p-8 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-2 transition-all duration-500 relative overflow-hidden flex flex-col h-full ${card.cardHover}`}
              >
                <div className={`absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-gradient-to-bl ${card.cornerBg} to-transparent rounded-bl-full -z-10 transition-transform group-hover:scale-125 duration-700`}></div>

                <button
                  type="button"
                  onClick={() => openModule(card.code)}
                  className="relative z-10 flex-1 text-left w-full cursor-pointer"
                >
                  <div className={`bg-gradient-to-br ${card.iconBg} text-white w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-6 md:mb-8 shadow-lg transition-shadow`}>
                    <Icon className="w-6 h-6 md:w-8 md:h-8" aria-hidden="true" />
                  </div>

                  <div className={`inline-block px-3 py-1 ${card.badgeCls} text-[10px] font-black rounded-lg mb-3 md:mb-4 tracking-widest uppercase shadow-sm`}>
                    {card.codeLabel}
                  </div>
                  <h3 className={`text-xl md:text-2xl font-black mb-3 md:mb-4 transition-colors ${card.titleHover}`}>
                    {card.title}
                  </h3>

                  <p className={`text-slate-700 ${card.descSize} leading-relaxed mb-4 font-medium`}>
                    {card.description}
                  </p>
                </button>

                <CardMeta code={card.code} progress={progress} mastery={modMastery} />

                <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openModule(card.code)}
                    className="inline-flex items-center gap-3 md:gap-4 min-h-[44px] cursor-pointer"
                  >
                    <span className={`bg-slate-900 text-white p-2.5 md:p-3 rounded-xl transition-colors shadow-md ${card.arrowHover}`}>
                      <ChevronRight size={20} strokeWidth={2.75} color="#ffffff" className="md:w-6 md:h-6" aria-hidden="true" />
                    </span>
                    <span className={`text-xs md:text-sm font-bold text-slate-700 transition-colors uppercase tracking-wide ${card.ctaHover}`}>
                      Buka Modul
                    </span>
                  </button>

                  {topics.length > 0 && (
                    <button
                      type="button"
                      aria-expanded={isExp}
                      onClick={() => setExpandedCard(isExp ? null : card.code)}
                      className="sms-panel sms-btn sms-btn-secondary text-xs min-h-[44px]"
                    >
                      {isExp ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                      <span>Analisis Topik ({topics.length})</span>
                    </button>
                  )}
                </div>

                {isExp && modMastery && (
                  <div className="sms-panel sms-card-topics relative z-10 space-y-2.5">
                    {topics.map((t) => (
                      <div key={t.topicId} className="sms-topic-row space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold min-w-0 break-words">{t.kpCode}: {t.title}</span>
                          <span className={`sms-badge sms-tabular shrink-0 ${TONE_CLASS[t.classification.tone]}`}>
                            {t.assessed ? `${t.pct}% · ${t.classification.label}` : 'Belum Dinilai'}
                          </span>
                        </div>
                        <div className="sms-bar-track">
                          <div className="sms-bar-fill" style={{ width: `${t.pct ?? 0}%`, background: BAR_COLOR[t.classification.tone] }} />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                          <span className="sms-tabular">
                            Dijawab: {t.distinctAnswered}/{t.questionCount} · Betul: {t.distinctCorrect} · Salah: {t.distinctIncorrect}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => openModule(card.code, { view: t.noteSectionId })}
                              className="sms-btn sms-btn-secondary text-[11px] min-h-[44px] px-3 py-1.5"
                            >
                              Buka nota
                            </button>
                            <button
                              type="button"
                              onClick={() => openModule(card.code, { view: 'quiz', quizMode: 'learn', kpId: t.kpId })}
                              className="sms-btn sms-btn-primary text-[11px] min-h-[44px] px-3 py-1.5"
                            >
                              Latih
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}


        </div>
          </>
        )}
      </main>

      {/* FOOTER */}
      <StudentFooter onHome={()=>goLanding('home')} onSemester={chooseSemester} onGuide={()=>goLanding('eslux-guide')} onFaq={()=>goLanding('faq')}/>
    </div>
  );
}
