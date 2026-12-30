import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  ChartLine,
  CheckCircle,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileBarChart,
  FileSpreadsheet,
  Layers,
  LayoutDashboard,
  ListX,
  Lock,
  Medal,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  buildPrintableReportHtml,
  classifyMastery,
  computeOverallMastery,
  getMistakes,
  getRecommendations,
  loadMasteryStore,
  recordSingleAnswer,
  saveMasteryStore,
} from './masteryEngine';
import {
  ReuiAlert,
  ReuiCard,
  ReuiCardContent,
  ReuiCardHeader,
  ReuiCardTitle,
  ReuiCardToolbar,
  ReuiProgress,
  ReuiTabsList,
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from './MasteryReui';
import { AnimatedMasteryRing, AnimatedNumber, InteractiveProgressChart } from './MasteryVisuals';
import { QuickQuizDialog, SmartSearchDialog } from './MasteryDialogs';
import './smart-mastery.css';

const SMS_EASE = [0.25, 1, 0.5, 1];

const TONE_CLASS = {
  emerald: 'sms-badge-emerald',
  cyan: 'sms-badge-cyan',
  amber: 'sms-badge-amber',
  rose: 'sms-badge-rose',
  neutral: 'sms-badge-neutral',
};

const STAGGER = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

function downloadCsvReport(overall) {
  const lines = [
    ['Semester', 'Kod Modul', 'Nama Modul', 'Bacaan (%)', 'KP Dikuasai', 'Jumlah KP', 'Penguasaan (%)', 'Status'],
  ];
  for (const mod of overall.modules) {
    const pct = mod.overallPct;
    const status = pct === null ? 'Belum Dinilai' : classifyMastery(pct, 3).label;
    lines.push([
      `Semester ${mod.semester}`,
      mod.code,
      mod.title,
      String(mod.reading.pct),
      String(mod.masteredCount),
      String(mod.topics.length),
      pct === null ? '' : String(pct),
      status,
    ]);
  }
  const csv = lines
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-smart-mastery-esl-ikr-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function MistakeRetryCard({ item, onRetryAnswer, onOpenModule }) {
  const [retrying, setRetrying] = useState(false);
  const [picked, setPicked] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handlePick = (opt) => {
    setPicked(opt);
    const isOk = opt === item.correctText;
    setFeedback(
      isOk
        ? 'Tepat. Status kesilapan dikemas kini kepada Diperbetulkan.'
        : `Belum tepat. Jawapan betul: ${item.correctText}`,
    );
    onRetryAnswer(item, opt);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.24, ease: SMS_EASE }}
      className="sms-reui-card p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="sms-badge sms-badge-neutral">{item.moduleCode} · {item.kpCode}</span>
          <span className={`sms-badge ${item.lastCorrect ? 'sms-badge-emerald' : 'sms-badge-rose'}`}>
            {item.lastCorrect ? 'Diperbetulkan' : 'Belum Selesai'}
          </span>
        </div>
        <span className="text-sm sms-muted sms-tabular">
          Cubaan: {item.attempts}
        </span>
      </div>

      <h3 className="text-base font-bold leading-snug">{item.question}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
        <div className="sms-subtle p-3">
          <span className="sms-muted block text-xs">Jawapan terakhir anda:</span>
          <strong className={item.lastCorrect ? 'text-emerald-400' : 'text-rose-400'}>
            {item.lastSelected || '-'}
          </strong>
        </div>
        <div className="sms-subtle p-3">
          <span className="sms-muted block text-xs">Jawapan betul:</span>
          <strong className="text-emerald-400">{item.correctText}</strong>
        </div>
      </div>

      {item.explanation ? (
        <p className="text-sm sms-text-2 leading-relaxed">{item.explanation}</p>
      ) : (
        <p className="text-sm sms-muted">
          Rujukan nota: <strong className="sms-text-2">{item.topicTitle}</strong>
        </p>
      )}

      {retrying && item.options?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-[rgba(139,92,246,0.22)]">
          {item.options.map((opt) => {
            const isPicked = picked === opt;
            const isOk = isPicked && opt === item.correctText;
            const isBad = isPicked && opt !== item.correctText;
            return (
              <motion.button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => handlePick(opt)}
                animate={isOk ? { scale: [1, 1.025, 1] } : { scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`text-left p-3 min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                  isOk
                    ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                    : isBad
                      ? 'sms-shake border-rose-400 bg-rose-500/15 text-rose-200'
                      : 'border-[rgba(139,92,246,0.3)] bg-[#101833] text-[#eef3ff] hover:border-[#67e8f9]'
                }`}
              >
                {opt}
              </motion.button>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {feedback && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className={`text-sm font-semibold ${picked === item.correctText ? 'text-emerald-400' : 'text-rose-400'}`}
          >
            {feedback}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-2.5 pt-1">
        {item.options?.length > 0 && (
          <button
            type="button"
            onClick={() => { setRetrying((v) => !v); setPicked(null); setFeedback(null); }}
            className="sms-btn sms-btn-primary text-sm"
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>{retrying ? 'Tutup Latihan' : 'Cuba Jawab Semula'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onOpenModule(item.moduleCode, { view: item.noteSectionId || 'menu' })}
          className="sms-btn sms-btn-outline text-sm"
        >
          <BookOpen size={16} aria-hidden="true" />
          <span>Buka Nota Berkaitan</span>
        </button>
      </div>
    </motion.article>
  );
}

export default function SmartMasteryDashboard({
  onBackToPortal,
  onOpenModule,
  onSelectSemester,
  initialTab = 'overview',
  backLabel = 'Kembali ke Portal Utama',
}) {
  const [store, setStore] = useState(() => loadMasteryStore());
  const [tab, setTab] = useState(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (prevInitialTab !== initialTab) {
    setPrevInitialTab(initialTab);
    if (initialTab) setTab(initialTab);
  }
  const [mistakeMod, setMistakeMod] = useState('ALL');
  const [mistakeStatus, setMistakeStatus] = useState('active');
  const [historyMod, setHistoryMod] = useState('ALL');
  const [selectedModSem, setSelectedModSem] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const overall = useMemo(() => computeOverallMastery(store), [store]);
  const recommendations = useMemo(() => getRecommendations(store, 8), [store]);
  const resolvedMistakesCount = useMemo(
    () => getMistakes(store, { status: 'resolved' }).length,
    [store],
  );
  const mistakes = useMemo(
    () => getMistakes(store, { moduleCode: mistakeMod, status: mistakeStatus }),
    [store, mistakeMod, mistakeStatus],
  );
  const filteredHistory = useMemo(
    () => (historyMod === 'ALL' ? store.history : store.history.filter((h) => h.moduleCode === historyMod)),
    [store.history, historyMod],
  );

  const semSummaries = useMemo(() => [1, 2, 3].map((sem) => {
    const semMods = overall.modules.filter((m) => m.semester === sem);
    const semTopics = semMods.flatMap((m) => m.topics);
    const semAssessed = semTopics.filter((t) => t.assessed);
    const semPct = semAssessed.length > 0
      ? Math.round(semAssessed.reduce((sum, t) => sum + t.pct, 0) / semAssessed.length)
      : null;
    const semClass = semPct !== null ? classifyMastery(semPct, 3) : null;
    const masteredCount = semMods.reduce((sum, m) => sum + m.masteredCount, 0);
    const needsWorkCount = semAssessed.filter((t) => t.pct < 80).length;
    const readDone = semMods.reduce((sum, m) => sum + m.reading.done, 0);
    const readTotal = semMods.reduce((sum, m) => sum + m.reading.total, 0);
    const readPct = readTotal > 0 ? Math.round((readDone / readTotal) * 100) : 0;

    return {
      sem,
      moduleCount: semMods.length,
      topicCount: semTopics.length,
      assessedCount: semAssessed.length,
      masteredCount,
      needsWorkCount,
      semPct,
      semClass,
      readDone,
      readTotal,
      readPct,
      modules: semMods,
    };
  }), [overall.modules]);

  const isNewUser = overall.assessedTopics === 0;

  let recommendedSem = 1;
  let recommendedReason = null;
  if (!isNewUser) {
    if (recommendations.length > 0) {
      recommendedSem = recommendations[0].semester;
      recommendedReason = `Semester ${recommendedSem} disyorkan kerana mempunyai topik skor terendah (${recommendations[0].pct}%).`;
    } else {
      recommendedSem = semSummaries.find((s) => s.assessedCount < s.topicCount)?.sem || 1;
      recommendedReason = `Semua topik dinilai mencapai Mastered. Disyorkan teruskan ke Semester ${recommendedSem}.`;
    }
  }

  const activeModSem = selectedModSem ?? recommendedSem;

  const overallClass = overall.overallPct !== null
    ? classifyMastery(overall.overallPct, 3)
    : { key: 'unassessed', label: 'Belum Dinilai', tone: 'neutral' };

  const stepperValue = isNewUser
    ? (overall.totalAnswered > 0 ? 2 : 1)
    : recommendations.length > 0
      ? 4
      : 5;

  const achievements = useMemo(() => {
    const anyModuleMastered = overall.modules.some(
      (m) => m.topics.length > 0 && m.masteredCount === m.topics.length,
    );
    return [
      {
        id: 'first',
        title: 'Langkah Pertama',
        desc: 'Selesaikan sekurang-kurangnya satu sesi kuiz.',
        unlocked: overall.totalAttempts >= 1,
      },
      {
        id: 'reader',
        title: 'Pembaca Tekun',
        desc: 'Capai kemajuan bacaan 25% keseluruhan.',
        unlocked: overall.readPct >= 25,
      },
      {
        id: 'comeback',
        title: 'Pemulihan Berjaya',
        desc: 'Perbetulkan sekurang-kurangnya satu kesilapan.',
        unlocked: resolvedMistakesCount >= 1,
      },
      {
        id: 'module',
        title: 'Pakar Modul',
        desc: 'Kuasai semua topik KP dalam satu modul.',
        unlocked: anyModuleMastered,
      },
      {
        id: 'hero',
        title: 'Mastery Hero',
        desc: 'Penguasaan >= 75% dengan sekurang-kurangnya 6 topik dinilai.',
        unlocked: overall.assessedTopics >= 6 && (overall.overallPct ?? 0) >= 75,
      },
    ];
  }, [overall, resolvedMistakesCount]);

  const unlockedAchCount = achievements.filter((a) => a.unlocked).length;
  const heroAch = achievements.find((a) => a.id === 'hero');

  const handleRetryAnswer = (item, selectedText) => {
    const next = recordSingleAnswer(store, item, selectedText);
    setStore(next);
    saveMasteryStore(next);
  };

  const downloadReport = () => {
    const html = buildPrintableReportHtml(store);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `laporan-smart-mastery-esl-ikr-${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const printReport = () => {
    const html = buildPrintableReportHtml(store);
    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) {
      downloadReport();
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  const openSemester = (sem) => {
    if (onSelectSemester) onSelectSemester(sem);
    else onBackToPortal();
  };

  const scrollToAnalysis = () => {
    const el = document.getElementById('sms-analysis-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const topRec = recommendations[0] || null;
  const activeSemGroup = semSummaries.find((s) => s.sem === activeModSem) || semSummaries[0];

  const tabItems = [
    { id: 'overview', label: 'Ringkasan', icon: <LayoutDashboard size={16} aria-hidden="true" /> },
    {
      id: 'mistakes',
      label: 'Kesilapan Saya',
      icon: <ListX size={16} aria-hidden="true" />,
      count: overall.activeMistakes,
      countTone: 'rose',
    },
    {
      id: 'history',
      label: 'Sejarah & Graf',
      icon: <ChartLine size={16} aria-hidden="true" />,
      count: overall.totalAttempts,
    },
    { id: 'report', label: 'Laporan Prestasi', icon: <FileBarChart size={16} aria-hidden="true" /> },
  ];

  const stepperSteps = [
    {
      title: 'Belajar',
      hint: 'Baca nota modul',
      icon: <BookOpen size={15} aria-hidden="true" />,
      onClick: () => openSemester(recommendedSem),
      disabled: false,
      completed: overall.readDone > 0,
    },
    {
      title: 'Uji Kefahaman',
      hint: 'Pilih kuiz modul',
      icon: <ClipboardCheck size={15} aria-hidden="true" />,
      onClick: () => setQuizOpen(true),
      disabled: false,
      completed: overall.totalAnswered > 0,
    },
    {
      title: 'Analisis',
      hint: 'Semak kelemahan',
      icon: <ChartLine size={15} aria-hidden="true" />,
      onClick: scrollToAnalysis,
      disabled: isNewUser,
      completed: !isNewUser,
    },
    {
      title: 'Latihan Semula',
      hint: 'Pemulihan topik',
      icon: <RefreshCw size={15} aria-hidden="true" />,
      onClick: () => {
        if (topRec) onOpenModule(topRec.moduleCode, { view: 'quiz', quizMode: 'learn', kpId: topRec.kpId });
        else setQuizOpen(true);
      },
      disabled: isNewUser || !topRec,
      completed: resolvedMistakesCount > 0,
    },
    {
      title: 'Nilai Semula',
      hint: 'Sahkan penguasaan',
      icon: <Target size={15} aria-hidden="true" />,
      onClick: () => setQuizOpen(true),
      disabled: isNewUser,
      completed: !isNewUser && recommendations.length === 0,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="sms-root sms-dash-v2 min-h-screen flex flex-col">
        <header className="sms-top-header sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBackToPortal}
                className="sms-btn sms-btn-outline text-sm !min-h-[40px] !py-1.5 !px-3.5"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{backLabel}</span>
              </button>

              <span className="hidden sm:inline-block w-px h-5 bg-[rgba(139,92,246,0.35)]" aria-hidden="true" />

              <h1 className="text-lg sm:text-[22px] font-extrabold tracking-tight leading-none">
                Smart <span className="text-[#c4b5fd]">Mastery</span> System
              </h1>

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Cari modul atau topik KP"
                className="sms-reui-search-trigger ml-auto"
              >
                <Search size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Cari 16 modul / topik</span>
                <kbd className="sms-reui-kbd hidden md:inline-flex">Ctrl K</kbd>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <ReuiTabsList
                label="Bahagian Smart Mastery"
                value={tab}
                onChange={setTab}
                items={tabItems}
              />
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
          <AnimatePresence mode="wait">
            {tab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SMS_EASE }}
                className="space-y-6"
              >
                <section className="sms-hero-card overflow-hidden" aria-label="Ringkasan tindakan pembelajaran">
                  <div className="p-5 sm:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                    <div className="space-y-2.5 max-w-2xl min-w-0">
                      <span className="sms-badge sms-badge-cyan uppercase tracking-wider font-bold">
                        {isNewUser ? 'Mula di sini' : overallClass.label}
                      </span>
                      <h2 className="text-2xl sm:text-[32px] font-extrabold leading-[1.12] tracking-tight">
                        {isNewUser
                          ? 'Kenal pasti tahap penguasaan anda dalam 2 minit'
                          : topRec
                            ? `Fokus seterusnya: ${topRec.moduleCode} · ${topRec.kpCode}`
                            : 'Penguasaan semasa berada di landasan kukuh'}
                      </h2>
                      <p className="text-sm sm:text-base sms-text-2 leading-relaxed">
                        {isNewUser
                          ? 'Pilih mana-mana modul dan jawab sekurang-kurangnya 3 soalan berbeza dalam satu topik KP untuk membuka analisis kelemahan dan graf prestasi automatik.'
                          : topRec
                            ? `${topRec.title} (${topRec.pct}%). ${topRec.classification.action}.`
                            : 'Semua topik yang telah dinilai mencapai tahap Mastered (>= 80%). Teruskan menilai topik lain untuk melengkapkan profil 16 modul.'}
                      </p>
                      {isNewUser && overall.totalAnswered > 0 && (
                        <p className="text-sm font-semibold text-[#67e8f9] sms-tabular">
                          Kemajuan semasa: {overall.totalAnswered} soalan dijawab. Lengkapkan sekurang-kurangnya 3 soalan dalam satu topik KP untuk membuka analisis.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuizOpen(true)}
                        className="sms-btn sms-btn-outline text-sm !min-h-[48px] !px-4"
                      >
                        <ClipboardCheck size={17} aria-hidden="true" />
                        <span>Pilih Kuiz Modul</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (topRec) onOpenModule(topRec.moduleCode, { view: 'quiz', quizMode: 'learn', kpId: topRec.kpId });
                          else openSemester(recommendedSem);
                        }}
                        className="sms-btn sms-btn-primary text-sm sm:text-[15px] !min-h-[48px] !px-5"
                      >
                        <span>
                          {isNewUser
                            ? 'Mula di Semester 1'
                            : topRec
                              ? 'Latih Topik Lemah'
                              : `Sambung Semester ${recommendedSem}`}
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-[rgba(139,92,246,0.22)] px-4 sm:px-6 py-3 bg-[rgba(9,13,28,0.55)]">
                    <Stepper value={stepperValue}>
                      <StepperNav label="Aliran pembelajaran Smart Mastery">
                        {stepperSteps.map((s, idx) => (
                          <StepperItem key={s.title} step={idx + 1} completed={s.completed} disabled={s.disabled}>
                            <StepperTrigger onClick={s.onClick}>
                              <StepperIndicator>{s.icon}</StepperIndicator>
                              <StepperTitle hint={s.hint}>{s.title}</StepperTitle>
                            </StepperTrigger>
                            {idx < stepperSteps.length - 1 && <StepperSeparator />}
                          </StepperItem>
                        ))}
                      </StepperNav>
                    </Stepper>
                  </div>
                </section>

                {isNewUser ? (
                  <motion.div
                    id="sms-analysis-section"
                    variants={STAGGER}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5"
                  >
                    <ReuiCard className="lg:col-span-7">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <Layers size={18} className="text-[#67e8f9]" aria-hidden="true" />
                          <span>Status Penguasaan Semasa</span>
                        </ReuiCardTitle>
                        <span className="sms-badge sms-badge-neutral sms-tabular">
                          {overall.totalAnswered} soalan dijawab
                        </span>
                      </ReuiCardHeader>
                      <ReuiCardContent className="flex flex-col sm:flex-row items-center gap-6">
                        <AnimatedMasteryRing pct={null} tone="neutral" size={148} />
                        <div className="space-y-3 text-center sm:text-left min-w-0">
                          <div>
                            <h3 className="text-lg font-bold">Belum ada penilaian lengkap</h3>
                            <p className="text-sm sms-muted leading-relaxed mt-1">
                              Peratus penguasaan hanya dikira daripada jawapan sebenar anda. Tiada angka contoh dipaparkan sebagai skor sebenar.
                            </p>
                          </div>
                          <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                            <button type="button" onClick={() => setQuizOpen(true)} className="sms-btn sms-btn-primary text-sm">
                              <ClipboardCheck size={16} aria-hidden="true" />
                              <span>Mula Uji Kefahaman</span>
                            </button>
                            <button type="button" onClick={() => openSemester(1)} className="sms-btn sms-btn-outline text-sm">
                              <BookOpen size={16} aria-hidden="true" />
                              <span>Baca Nota Sem 1</span>
                            </button>
                          </div>
                        </div>
                      </ReuiCardContent>
                    </ReuiCard>

                    <ReuiCard className="lg:col-span-5">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <CheckCircle size={18} className="text-[#34d399]" aria-hidden="true" />
                          <span>Cara Penguasaan Dikira</span>
                        </ReuiCardTitle>
                      </ReuiCardHeader>
                      <ReuiCardContent className="space-y-3 text-sm sms-text-2">
                        <div className="flex gap-2.5">
                          <CheckCircle size={17} className="text-[#34d399] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>Lengkapkan sekurang-kurangnya <strong>3 soalan berbeza</strong> dalam satu topik KP untuk analisis penguasaan.</span>
                        </div>
                        <div className="flex gap-2.5">
                          <CheckCircle size={17} className="text-[#34d399] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>Tahap <strong>Mastered</strong> dicapai pada skor <strong>&gt;= 80%</strong> (ambang analitik eSL-IKR).</span>
                        </div>
                        <div className="flex gap-2.5">
                          <CheckCircle size={17} className="text-[#34d399] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>Ulangan soalan yang sama tidak menggandakan peratus penguasaan baharu.</span>
                        </div>
                        <div className="flex gap-2.5 pt-2 border-t border-[rgba(139,92,246,0.2)] text-xs sms-muted">
                          <span>Merangkumi {overall.modules.length} modul · {overall.totalTopics} topik KP · {overall.readTotal} bahagian bacaan.</span>
                        </div>
                      </ReuiCardContent>
                    </ReuiCard>
                  </motion.div>
                ) : (
                  <motion.div
                    id="sms-analysis-section"
                    variants={STAGGER}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 xl:grid-cols-12 gap-5 scroll-mt-28"
                  >
                    <ReuiCard className="xl:col-span-7">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <Layers size={18} className="text-[#67e8f9]" aria-hidden="true" />
                          <span>Ringkasan Penguasaan</span>
                        </ReuiCardTitle>
                        <span className={`sms-badge sms-tabular ${TONE_CLASS[overallClass.tone]}`}>
                          {overall.assessedTopics} / {overall.totalTopics} topik dinilai
                        </span>
                      </ReuiCardHeader>
                      <ReuiCardContent className="space-y-5">
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                          <AnimatedMasteryRing pct={overall.overallPct} tone={overallClass.tone} size={156} />
                          <div className="grid grid-cols-2 gap-3 w-full flex-1">
                            <div className="sms-reui-stat-tile">
                              <p className="text-xs font-semibold sms-muted">Topik Dikuasai</p>
                              <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                                <AnimatedNumber value={overall.masteredTopics} />
                                <span className="text-sm font-semibold sms-muted"> / {overall.totalTopics}</span>
                              </p>
                            </div>
                            <div className="sms-reui-stat-tile">
                              <p className="text-xs font-semibold sms-muted">Perlu Pemulihan</p>
                              <p className="text-2xl font-extrabold text-amber-300 mt-1">
                                <AnimatedNumber value={overall.needsWorkTopics} />
                              </p>
                            </div>
                            <div className="sms-reui-stat-tile">
                              <p className="text-xs font-semibold sms-muted">Soalan Berbeza</p>
                              <p className="text-2xl font-extrabold mt-1">
                                <AnimatedNumber value={overall.totalAnswered} />
                              </p>
                            </div>
                            <div className="sms-reui-stat-tile">
                              <p className="text-xs font-semibold sms-muted">Kemajuan Bacaan</p>
                              <p className="text-2xl font-extrabold text-[#67e8f9] mt-1">
                                <AnimatedNumber value={overall.readPct} suffix="%" />
                              </p>
                            </div>
                          </div>
                        </div>

                        {store.history.length >= 2 && (
                          <div className="pt-4 border-t border-[rgba(139,92,246,0.2)] space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-semibold sms-muted inline-flex items-center gap-1.5">
                                <ChartLine size={15} className="text-[#67e8f9]" aria-hidden="true" />
                                <span>Tren skor penilaian terkini</span>
                              </p>
                              <button
                                type="button"
                                onClick={() => setTab('history')}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#67e8f9] hover:underline"
                              >
                                <span>Lihat graf penuh</span>
                                <ChevronRight size={14} aria-hidden="true" />
                              </button>
                            </div>
                            <InteractiveProgressChart history={store.history} compact />
                          </div>
                        )}
                      </ReuiCardContent>
                    </ReuiCard>

                    <ReuiCard className="xl:col-span-5">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <AlertTriangle size={18} className="text-amber-300" aria-hidden="true" />
                          <span>Perlu Perhatian</span>
                        </ReuiCardTitle>
                        {recommendations.length > 0 && (
                          <span className="sms-badge sms-badge-amber sms-tabular">{recommendations.length} topik</span>
                        )}
                      </ReuiCardHeader>
                      <ReuiCardContent className="flex flex-col gap-3">
                        {recommendations.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-2">
                            <CheckCircle size={32} className="text-emerald-400" aria-hidden="true" />
                            <p className="text-sm font-bold">Semua topik dinilai mencapai Mastered</p>
                            <p className="text-xs sms-muted max-w-xs">
                              Topik yang belum dinilai tidak disenaraikan di sini.
                            </p>
                          </div>
                        ) : (
                          <ul className="space-y-2.5 flex-1">
                            {recommendations.slice(0, 4).map((rec) => (
                              <li key={rec.topicId} className="sms-subtle p-3.5 space-y-2.5">
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold sms-muted">{rec.moduleCode} · {rec.kpCode}</p>
                                    <p className="text-sm font-bold leading-snug">{rec.title}</p>
                                  </div>
                                  <span className={`sms-badge sms-tabular shrink-0 ${TONE_CLASS[rec.classification.tone]}`}>
                                    {rec.pct}%
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onOpenModule(rec.moduleCode, { view: rec.noteSectionId })}
                                    className="sms-btn sms-btn-outline text-xs !min-h-[36px] !px-3"
                                  >
                                    <BookOpen size={14} aria-hidden="true" />
                                    <span>Nota</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onOpenModule(rec.moduleCode, { view: 'quiz', quizMode: 'learn', kpId: rec.kpId })}
                                    className="sms-btn sms-btn-primary text-xs !min-h-[36px] !px-3"
                                  >
                                    <TrendingUp size={14} aria-hidden="true" />
                                    <span>Latih Pemulihan</span>
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </ReuiCardContent>
                    </ReuiCard>

                    <ReuiCard className="xl:col-span-8">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <Layers size={18} className="text-[#c4b5fd]" aria-hidden="true" />
                          <span>Penguasaan Mengikut Modul</span>
                        </ReuiCardTitle>
                        <ReuiCardToolbar>
                          <div className="sms-seg-group" role="group" aria-label="Tapis modul mengikut semester">
                            {[1, 2, 3].map((n) => (
                              <button
                                key={n}
                                type="button"
                                aria-pressed={activeModSem === n}
                                onClick={() => setSelectedModSem(n)}
                                className={`sms-seg-btn !min-h-[34px] !py-1 !px-3 text-xs ${activeModSem === n ? 'is-active' : ''}`}
                              >
                                Sem {n}
                              </button>
                            ))}
                          </div>
                        </ReuiCardToolbar>
                      </ReuiCardHeader>
                      <ReuiCardContent className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {activeSemGroup.modules.map((mod) => {
                          const mTone = mod.overallPct === null
                            ? 'neutral'
                            : classifyMastery(mod.overallPct, 3).tone;
                          return (
                            <article key={mod.code} className="sms-reui-module-pick sms-reui-hover">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#67e8f9]">{mod.code}</p>
                                  <h3 className="text-sm font-bold leading-snug">{mod.title}</h3>
                                </div>
                                <span className={`sms-badge sms-tabular shrink-0 ${TONE_CLASS[mTone]}`}>
                                  {mod.overallPct !== null ? `${mod.overallPct}%` : 'Belum'}
                                </span>
                              </div>
                              <div className="space-y-1.5 text-xs sms-muted">
                                <div className="flex justify-between sms-tabular">
                                  <span>Bacaan</span>
                                  <span>{mod.reading.done}/{mod.reading.total} ({mod.reading.pct}%)</span>
                                </div>
                                <ReuiProgress
                                  value={mod.reading.pct}
                                  tone="violet"
                                  label={`Bacaan ${mod.code}`}
                                  heightClass="h-1.5"
                                />
                                <div className="flex justify-between sms-tabular pt-0.5">
                                  <span>KP Dikuasai</span>
                                  <span>{mod.masteredCount}/{mod.topics.length} KP</span>
                                </div>
                              </div>
                              <div className="flex gap-2 mt-auto pt-1">
                                <button
                                  type="button"
                                  onClick={() => onOpenModule(mod.code, { view: 'menu' })}
                                  className="sms-btn sms-btn-outline !min-h-[36px] flex-1 text-xs"
                                >
                                  <span>Nota</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenModule(mod.code, { view: 'quiz', quizMode: 'learn' })}
                                  className="sms-btn sms-btn-primary !min-h-[36px] flex-1 text-xs"
                                >
                                  <span>Uji Modul</span>
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </ReuiCardContent>
                    </ReuiCard>

                    <ReuiCard className="xl:col-span-4">
                      <ReuiCardHeader>
                        <ReuiCardTitle>
                          <Award size={18} className="text-[#c4b5fd]" aria-hidden="true" />
                          <span>Pencapaian Anda</span>
                        </ReuiCardTitle>
                        <span className="sms-badge sms-badge-cyan sms-tabular">
                          {unlockedAchCount} / {achievements.length}
                        </span>
                      </ReuiCardHeader>
                      <ReuiCardContent className="space-y-4">
                        <div className={`sms-subtle p-4 flex items-center gap-3.5 ${heroAch.unlocked ? 'border-[#a78bfa]' : ''}`}>
                          <span className={`sms-reui-ach-icon !w-12 !h-12 ${heroAch.unlocked ? 'is-unlocked' : ''}`}>
                            {heroAch.unlocked ? <Medal size={24} aria-hidden="true" /> : <Lock size={20} aria-hidden="true" />}
                          </span>
                          <div className="min-w-0">
                            <p className={`text-base font-extrabold ${heroAch.unlocked ? 'text-[#c4b5fd]' : ''}`}>{heroAch.title}</p>
                            <p className="text-xs sms-muted leading-snug">{heroAch.desc}</p>
                          </div>
                        </div>

                        <ul className="space-y-1.5">
                          {achievements.filter((a) => a.id !== 'hero').map((a) => (
                            <li key={a.id} className="sms-reui-ach-row">
                              <span className={`sms-reui-ach-icon ${a.unlocked ? 'is-unlocked' : ''}`}>
                                {a.unlocked ? <BadgeCheck size={16} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
                              </span>
                              <div className="min-w-0">
                                <p className={`text-sm font-semibold ${a.unlocked ? '' : 'sms-muted'}`}>{a.title}</p>
                                <p className="text-xs sms-muted leading-snug">{a.desc}</p>
                              </div>
                              <span className="sr-only">{a.unlocked ? 'Dibuka' : 'Belum dibuka'}</span>
                            </li>
                          ))}
                        </ul>
                      </ReuiCardContent>
                    </ReuiCard>
                  </motion.div>
                )}

                <section className="space-y-4" aria-label="Penguasaan Mengikut Semester">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold">Penguasaan Mengikut Semester</h2>
                    <p className="text-sm sms-muted">
                      {recommendedReason || 'Ambang analitik eSL-IKR (bukan skema pemarkahan rasmi JTM)'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {semSummaries.map((s) => {
                      const isRec = s.sem === recommendedSem;
                      const badgeText = isRec
                        ? (s.semPct === null ? 'Disyorkan' : `Disyorkan · ${s.semPct}%`)
                        : (s.semPct !== null ? `${s.semPct}% · ${s.semClass.label}` : 'Belum Dinilai');
                      const badgeTone = isRec
                        ? 'sms-badge-cyan'
                        : (s.semPct !== null ? TONE_CLASS[s.semClass.tone] : 'sms-badge-neutral');
                      const barTone = s.semPct !== null && s.semPct >= 80 ? 'emerald' : isRec ? 'cyan' : 'violet';

                      return (
                        <article
                          key={s.sem}
                          className={`sms-sem-card sms-reui-hover p-5 sm:p-6 flex flex-col gap-4 ${isRec ? 'is-recommended' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-lg font-bold">Semester {s.sem}</h3>
                            <span className={`sms-badge sms-tabular ${badgeTone}`}>{badgeText}</span>
                          </div>

                          <p className="text-sm sms-text-2 sms-tabular">
                            {isNewUser
                              ? `${s.moduleCount} modul · ${s.topicCount} topik KP`
                              : `${s.moduleCount} modul · Dikuasai ${s.masteredCount}/${s.topicCount} KP${s.needsWorkCount > 0 ? ` · ${s.needsWorkCount} perlu pulih` : ''}`}
                          </p>

                          <div className="space-y-2">
                            <div className="flex justify-between gap-2 text-sm sms-tabular">
                              <span className="sms-muted">Kemajuan Bacaan</span>
                              <span className="font-semibold">
                                {s.readDone}/{s.readTotal} ({s.readPct}%)
                              </span>
                            </div>
                            <ReuiProgress
                              value={s.readPct}
                              tone={barTone}
                              label={`Kemajuan bacaan Semester ${s.sem}`}
                              heightClass="h-2.5"
                            />
                          </div>

                          {isNewUser && <p className="text-sm sms-muted">Penguasaan: Belum Dinilai</p>}

                          <button
                            type="button"
                            onClick={() => openSemester(s.sem)}
                            className={`sms-btn ${isRec ? 'sms-btn-primary' : 'sms-btn-outline'} text-[15px] w-full mt-auto`}
                          >
                            <span>{isNewUser ? `Buka Semester ${s.sem}` : `Sambung Semester ${s.sem}`}</span>
                            {isRec && <ArrowRight size={16} aria-hidden="true" />}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>

                <footer className="sms-foot-strip flex flex-wrap items-center justify-between gap-2 text-sm sms-muted">
                  <p>Data kemajuan disimpan secara tempatan pada pelayar ini (tiada penyegerakan awan).</p>
                  <p>Senarai penuh 16 modul eSL-IKR merentas 3 semester.</p>
                </footer>
              </motion.div>
            )}

            {tab === 'mistakes' && (
              <motion.div
                key="mistakes"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SMS_EASE }}
                className="space-y-4"
              >
                <ReuiAlert
                  variant="violet"
                  icon={<RotateCcw size={18} />}
                  title="Ulang kaji kesilapan tanpa menggandakan skor palsu"
                >
                  Setiap cubaan semula mengemas kini status kesilapan kepada Diperbetulkan, manakala penguasaan topik kekal dikira berdasarkan soalan berbeza terkini.
                </ReuiAlert>

                <ReuiCard>
                  <ReuiCardHeader>
                    <ReuiCardTitle>
                      <ListX size={18} className="text-rose-300" aria-hidden="true" />
                      <span>Kesilapan Saya ({mistakes.length})</span>
                    </ReuiCardTitle>
                    <ReuiCardToolbar className="flex-wrap">
                      <select
                        aria-label="Tapis modul"
                        value={mistakeMod}
                        onChange={(e) => setMistakeMod(e.target.value)}
                        className="sms-reui-select"
                      >
                        <option value="ALL">Semua Modul</option>
                        {overall.modules.map((m) => <option key={m.code} value={m.code}>{m.code}</option>)}
                      </select>
                      <select
                        aria-label="Tapis status kesilapan"
                        value={mistakeStatus}
                        onChange={(e) => setMistakeStatus(e.target.value)}
                        className="sms-reui-select"
                      >
                        <option value="active">Belum Selesai</option>
                        <option value="resolved">Diperbetulkan</option>
                        <option value="all">Semua Rekod</option>
                      </select>
                    </ReuiCardToolbar>
                  </ReuiCardHeader>
                </ReuiCard>

                {mistakes.length === 0 ? (
                  <div className="sms-reui-card p-10 text-center space-y-2.5">
                    <CheckCircle size={34} className="mx-auto text-emerald-400" aria-hidden="true" />
                    <p className="text-base font-bold">Tiada rekod kesilapan dalam tapisan ini</p>
                    <p className="text-sm sms-muted max-w-md mx-auto">
                      Setiap jawapan salah dalam kuiz atau ujian akan muncul di sini untuk semakan terarah.
                    </p>
                    <div className="pt-1">
                      <button type="button" onClick={() => setQuizOpen(true)} className="sms-btn sms-btn-outline text-sm">
                        <span>Pilih Kuiz Modul</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <motion.div layout className="space-y-3">
                    <AnimatePresence initial={false}>
                      {mistakes.map((item) => (
                        <MistakeRetryCard
                          key={item.qId}
                          item={item}
                          onRetryAnswer={handleRetryAnswer}
                          onOpenModule={onOpenModule}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            )}

            {tab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SMS_EASE }}
                className="space-y-5"
              >
                <ReuiCard>
                  <ReuiCardHeader>
                    <ReuiCardTitle>
                      <ChartLine size={18} className="text-[#67e8f9]" aria-hidden="true" />
                      <span>Trend Prestasi Penilaian</span>
                    </ReuiCardTitle>
                    <ReuiCardToolbar>
                      <select
                        aria-label="Tapis graf mengikut modul"
                        value={historyMod}
                        onChange={(e) => setHistoryMod(e.target.value)}
                        className="sms-reui-select"
                      >
                        <option value="ALL">Semua Modul</option>
                        {overall.modules.map((m) => <option key={m.code} value={m.code}>{m.code}</option>)}
                      </select>
                    </ReuiCardToolbar>
                  </ReuiCardHeader>
                  <ReuiCardContent className="space-y-2">
                    <p className="text-xs sms-muted">
                      Sentuh atau fokus titik data untuk lihat perincian. Garis putus-putus hijau menandakan sasaran Mastered 80%.
                    </p>
                    <InteractiveProgressChart history={filteredHistory} />
                  </ReuiCardContent>
                </ReuiCard>

                <ReuiCard>
                  <ReuiCardHeader>
                    <ReuiCardTitle>
                      <ClipboardCheck size={18} className="text-[#c4b5fd]" aria-hidden="true" />
                      <span>Rekod Percubaan ({filteredHistory.length})</span>
                    </ReuiCardTitle>
                  </ReuiCardHeader>
                  <ReuiCardContent className="p-0">
                    {filteredHistory.length === 0 ? (
                      <p className="text-sm sms-muted p-6 text-center">Belum ada sejarah penilaian direkodkan.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-[rgba(139,92,246,0.22)] sms-muted text-xs">
                              <th className="py-3 px-5 font-semibold">Tarikh</th>
                              <th className="py-3 px-3 font-semibold">Modul</th>
                              <th className="py-3 px-3 font-semibold">Penilaian</th>
                              <th className="py-3 px-3 font-semibold">Mod</th>
                              <th className="py-3 px-5 text-right font-semibold">Skor</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(139,92,246,0.14)]">
                            {filteredHistory.map((h) => (
                              <tr key={h.id} className="hover:bg-[rgba(139,92,246,0.06)]">
                                <td className="py-3 px-5 whitespace-nowrap text-xs sms-muted sms-tabular">
                                  {new Date(h.timestamp).toLocaleString('ms-MY', { dateStyle: 'short', timeStyle: 'short' })}
                                </td>
                                <td className="py-3 px-3 font-bold text-[#67e8f9] whitespace-nowrap">{h.moduleCode}</td>
                                <td className="py-3 px-3">{h.title}</td>
                                <td className="py-3 px-3 whitespace-nowrap">
                                  <span className="sms-badge sms-badge-neutral uppercase !text-[11px]">{h.mode}</span>
                                </td>
                                <td className="py-3 px-5 text-right sms-tabular font-bold whitespace-nowrap">
                                  {h.correct}/{h.total} <span className="sms-muted font-medium">({h.pct}%)</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </ReuiCardContent>
                </ReuiCard>
              </motion.div>
            )}

            {tab === 'report' && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SMS_EASE }}
              >
                <ReuiCard>
                  <ReuiCardHeader>
                    <ReuiCardTitle>
                      <FileBarChart size={18} className="text-[#67e8f9]" aria-hidden="true" />
                      <span>Laporan Prestasi 16 Modul</span>
                    </ReuiCardTitle>
                    <ReuiCardToolbar className="flex-wrap">
                      <button
                        type="button"
                        onClick={() => downloadCsvReport(overall)}
                        className="sms-btn sms-btn-outline text-xs !min-h-[38px]"
                      >
                        <FileSpreadsheet size={15} aria-hidden="true" />
                        <span>Muat Turun CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={printReport}
                        className="sms-btn sms-btn-outline text-xs !min-h-[38px]"
                      >
                        <Printer size={15} aria-hidden="true" />
                        <span>Cetak / PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={downloadReport}
                        className="sms-btn sms-btn-primary text-xs !min-h-[38px]"
                      >
                        <Download size={15} aria-hidden="true" />
                        <span>Muat Turun HTML</span>
                      </button>
                    </ReuiCardToolbar>
                  </ReuiCardHeader>

                  <ReuiCardContent className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="sms-reui-stat-tile space-y-1">
                        <span className="text-xs sms-muted block">Penguasaan Keseluruhan</span>
                        <strong className="text-xl sms-tabular">
                          {overall.overallPct !== null ? `${overall.overallPct}%` : 'Belum Dinilai'}
                        </strong>
                      </div>
                      <div className="sms-reui-stat-tile space-y-1">
                        <span className="text-xs sms-muted block">KP Dikuasai</span>
                        <strong className="text-xl sms-tabular text-emerald-400">
                          {overall.masteredTopics}/{overall.totalTopics}
                        </strong>
                      </div>
                      <div className="sms-reui-stat-tile space-y-1">
                        <span className="text-xs sms-muted block">Percubaan Direkodkan</span>
                        <strong className="text-xl sms-tabular">{overall.totalAttempts}</strong>
                      </div>
                      <div className="sms-reui-stat-tile space-y-1">
                        <span className="text-xs sms-muted block">Kemajuan Bacaan</span>
                        <strong className="text-xl sms-tabular text-[#67e8f9]">
                          {overall.readDone}/{overall.readTotal} ({overall.readPct}%)
                        </strong>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[rgba(139,92,246,0.24)]">
                      <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-[rgba(139,92,246,0.24)] bg-[rgba(139,92,246,0.08)] sms-muted text-xs">
                            <th scope="col" className="py-3 px-4 font-semibold">Modul</th>
                            <th scope="col" className="py-3 px-3 font-semibold text-right">Bacaan</th>
                            <th scope="col" className="py-3 px-3 font-semibold text-right">KP Dikuasai</th>
                            <th scope="col" className="py-3 px-3 font-semibold text-right">Penguasaan</th>
                            <th scope="col" className="py-3 px-4 font-semibold">Status</th>
                          </tr>
                        </thead>
                        {semSummaries.map((group) => (
                          <tbody key={group.sem} className="divide-y divide-[rgba(139,92,246,0.12)]">
                            <tr className="bg-[rgba(15,23,48,0.85)]">
                              <th scope="rowgroup" colSpan={5} className="py-2.5 px-4 text-left text-xs font-bold uppercase tracking-wide text-[#c4b5fd]">
                                Semester {group.sem} · {group.moduleCount} modul
                              </th>
                            </tr>
                            {group.modules.map((mod) => {
                              const cls = mod.overallPct !== null
                                ? classifyMastery(mod.overallPct, 3)
                                : { label: 'Belum Dinilai', tone: 'neutral' };
                              return (
                                <tr key={mod.code} className="hover:bg-[rgba(139,92,246,0.05)]">
                                  <td className="py-2.5 px-4">
                                    <span className="font-bold text-[#67e8f9] mr-2">{mod.code}</span>
                                    <span>{mod.title}</span>
                                  </td>
                                  <td className="py-2.5 px-3 text-right sms-tabular sms-muted">
                                    {mod.reading.done}/{mod.reading.total} ({mod.reading.pct}%)
                                  </td>
                                  <td className="py-2.5 px-3 text-right sms-tabular">
                                    {mod.masteredCount}/{mod.topics.length}
                                  </td>
                                  <td className="py-2.5 px-3 text-right sms-tabular font-bold">
                                    {mod.overallPct !== null ? `${mod.overallPct}%` : '-'}
                                  </td>
                                  <td className="py-2.5 px-4">
                                    <span className={`sms-badge ${TONE_CLASS[cls.tone]}`}>{cls.label}</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        ))}
                      </table>
                    </div>

                    <p className="text-xs sms-muted leading-relaxed">
                      Nota: Semua data Smart Mastery disimpan secara tempatan pada pelayar ini (tiada penyegerakan awan). Gunakan butang sandaran (Save) pada bar atas portal untuk menyimpan atau memulihkan kemajuan ke peranti lain. Ambang analitik eSL-IKR (bukan skema pemarkahan rasmi JTM).
                    </p>
                  </ReuiCardContent>
                </ReuiCard>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <SmartSearchDialog
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          modules={overall.modules}
          onOpenModule={onOpenModule}
        />

        <QuickQuizDialog
          open={quizOpen}
          onClose={() => setQuizOpen(false)}
          modules={overall.modules}
          recommendations={recommendations}
          onOpenModule={onOpenModule}
        />
      </div>
    </MotionConfig>
  );
}
