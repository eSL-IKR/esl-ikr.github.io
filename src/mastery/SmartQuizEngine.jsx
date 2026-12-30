import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle,
  Clock,
  Flag,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { MODULE_BY_CODE } from './moduleRegistry';
import {
  loadMasteryStore,
  normalizeQuestion,
  prepareShuffledQuestions,
  recordAssessmentAttempt,
  recordSingleAnswer,
  saveMasteryStore,
  selectAdaptiveQuestions,
} from './masteryEngine';
import { useAdminMode } from './adminMode.js';
import './smart-mastery.css';

const DIFF_BADGE = {
  KBAT: 'sms-badge-rose',
  Sederhana: 'sms-badge-amber',
  Mudah: 'sms-badge-emerald',
};

function buildNormalizedSets(moduleCode, rawSets) {
  const modMeta = MODULE_BY_CODE[moduleCode];
  return rawSets.map((set, sIdx) => {
    const kpId = set.id || `kp${set.kp ?? sIdx + 1}`;
    const kpCode = set.code || `KP ${sIdx + 1}/${rawSets.length}`;
    const topicMeta = modMeta?.topics?.find((t) => t.kpId === kpId) || modMeta?.topics?.[0];
    const noteSectionId = topicMeta?.noteSectionId || 'menu';
    const questions = (set.questions || []).map((q, qIdx) =>
      normalizeQuestion(q, moduleCode, kpId, kpCode, set.title || topicMeta?.title || kpCode, noteSectionId, qIdx),
    );
    return {
      kpId,
      kpCode,
      title: set.title || topicMeta?.title || kpCode,
      noteSectionId,
      questions,
    };
  });
}

const ASSESSMENT_LIMIT = 20;

function buildDiagnosticSample(normalizedSets, store) {
  // Pick balanced questions per KP, then top up to ASSESSMENT_LIMIT distinct items.
  const perKp = Math.max(2, Math.floor(ASSESSMENT_LIMIT / Math.max(1, normalizedSets.length)));
  const picked = [];
  const seen = new Set();

  for (const s of normalizedSets) {
    for (const q of selectAdaptiveQuestions(s.questions, store, { limit: perKp })) {
      if (!seen.has(q.qId)) {
        seen.add(q.qId);
        picked.push(q);
      }
    }
  }

  if (picked.length < ASSESSMENT_LIMIT) {
    const remaining = normalizedSets.flatMap((s) => s.questions).filter((q) => !seen.has(q.qId));
    for (const q of selectAdaptiveQuestions(remaining, store, { limit: ASSESSMENT_LIMIT - picked.length })) {
      if (!seen.has(q.qId)) {
        seen.add(q.qId);
        picked.push(q);
      }
    }
  }

  return picked.slice(0, ASSESSMENT_LIMIT);
}

export default function SmartQuizEngine({
  moduleCode,
  sets,
  passScore: passScoreProp = null,
  kpLocked = false,
  initialMode = 'kp',
  initialKpId = null,
  onOpenNote,
  onOpenMastery,
}) {
  const normalizedSets = useMemo(() => buildNormalizedSets(moduleCode, sets), [moduleCode, sets]);
  const [store, setStore] = useState(() => loadMasteryStore());
  const [mode, setMode] = useState(() =>
    initialMode === 'exam' || initialMode === 'diagnostic' ? initialMode : 'learn',
  ); // learn | kp | exam | diagnostic
  const [quickSize, setQuickSize] = useState(5);
  const [learnIdx, setLearnIdx] = useState(0);
  const [kpIndex, setKpIndex] = useState(() => {
    if (!initialKpId) return 0;
    const found = normalizedSets.findIndex((s) => s.kpId === initialKpId);
    return found >= 0 ? found : 0;
  });
  const [onlyWeak, setOnlyWeak] = useState(initialMode === 'learn');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(() => new Set());
  const [examIdx, setExamIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [resultEntry, setResultEntry] = useState(null);
  const [showUnansweredWarn, setShowUnansweredWarn] = useState(false);

  // Optional opt-in timer for Theory Assessment (OFF by default per specification).
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [timerPaused, setTimerPaused] = useState(false);

  const resultRef = useRef(null);
  const { isAdmin, showAnswers } = useAdminMode();
  const effectiveKpLocked = isAdmin ? false : kpLocked;
  const persistedHighestKp = store.kpProgress?.[moduleCode]?.highestKp || 0;
  const maxAllowedKp = isAdmin
    ? Math.max(0, normalizedSets.length - 1)
    : Math.min(normalizedSets.length - 1, Math.max(persistedHighestKp, 0));

  const autoAnswerAllCorrect = () => {
    if (!isAdmin || submitted || questions.length === 0) return;
    const filled = {};
    questions.forEach((q, idx) => {
      filled[idx] = q.correctIndex;
    });
    setAnswers(filled);
    setShowUnansweredWarn(false);
  };
  const currentSet = normalizedSets[Math.min(kpIndex, normalizedSets.length - 1)] || normalizedSets[0];

  const currentSetTotal = currentSet?.questions?.length || 0;
  const kpQuestionCount = Math.min(ASSESSMENT_LIMIT, currentSetTotal);

  const kpPassScore = useMemo(() => {
    const modMeta = MODULE_BY_CODE[moduleCode];
    let ratio = 0.6;
    if (typeof passScoreProp === 'number' && currentSetTotal > 0) {
      ratio = passScoreProp / currentSetTotal;
    } else if (modMeta?.passScore !== null && modMeta?.passScore !== undefined && currentSetTotal > 0) {
      ratio = modMeta.passScore / currentSetTotal;
    }
    return Math.max(1, Math.min(kpQuestionCount || 1, Math.ceil(kpQuestionCount * ratio)));
  }, [passScoreProp, moduleCode, currentSetTotal, kpQuestionCount]);

  const loadSession = (targetMode, targetKpIdx = kpIndex, useWeak = onlyWeak, targetQuickSize = quickSize) => {
    const freshStore = loadMasteryStore();
    setStore(freshStore);
    const set = normalizedSets[targetKpIdx] || normalizedSets[0];
    let list = [];
    if (targetMode === 'kp') {
      list = prepareShuffledQuestions(set.questions).slice(0, Math.min(ASSESSMENT_LIMIT, set.questions.length));
    } else if (targetMode === 'learn') {
      list = selectAdaptiveQuestions(set.questions, freshStore, {
        limit: Math.min(targetQuickSize, set.questions.length),
        onlyWeak: useWeak,
      });
    } else if (targetMode === 'diagnostic') {
      list = buildDiagnosticSample(normalizedSets, freshStore);
    } else {
      // exam: Theory Assessment across all KPs (20 objective questions)
      const all = normalizedSets.flatMap((s) => s.questions);
      list = prepareShuffledQuestions(all).slice(0, Math.min(ASSESSMENT_LIMIT, all.length));
    }
    setQuestions(list);
    setAnswers({});
    setFlagged(new Set());
    setExamIdx(0);
    setLearnIdx(0);
    setSubmitted(false);
    setResultEntry(null);
    setShowUnansweredWarn(false);
    setSecondsLeft(Math.max(10, list.length) * 60);
    setTimerPaused(false);
  };

  useEffect(() => {
    loadSession(mode, kpIndex, onlyWeak);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleCode, mode, kpIndex]);

  useEffect(() => {
    if (mode !== 'exam' || !timerEnabled || timerPaused || submitted) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, timerEnabled, timerPaused, submitted]);

  const formatTime = (sec) => {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredCount = Object.keys(answers).length;
  const totalCount = questions.length;
  const allAnswered = totalCount > 0 && answeredCount === totalCount;

  const handleSelectOption = (qIdx, optIdx) => {
    if (submitted) return;
    if (mode === 'learn' && answers[qIdx] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    setShowUnansweredWarn(false);

    if (mode === 'learn') {
      const q = questions[qIdx];
      const nextStore = recordSingleAnswer(store, q, q.options[optIdx]);
      setStore(nextStore);
      saveMasteryStore(nextStore);
    }
  };

  const finalizeSubmit = () => {
    if (submitted || totalCount === 0) return;
    if (mode === 'exam' && !allAnswered && !showUnansweredWarn) {
      setShowUnansweredWarn(true);
      return;
    }

    const { store: nextStore, entry } = recordAssessmentAttempt(store, {
      moduleCode,
      mode,
      kpId: mode === 'kp' || mode === 'learn' ? currentSet.kpId : null,
      kpCode: mode === 'kp' || mode === 'learn' ? currentSet.kpCode : null,
      kpIndex: mode === 'kp' ? kpIndex : null,
      title: mode === 'diagnostic'
        ? 'Ujian Diagnostik'
        : mode === 'exam'
          ? 'Simulasi Penilaian Teori'
          : `${currentSet.kpCode}: ${currentSet.title}`,
      passScore: mode === 'kp' ? kpPassScore : null,
      questions,
      answersByIndex: answers,
    });
    setStore(nextStore);
    saveMasteryStore(nextStore);
    setResultEntry(entry);
    setSubmitted(true);
    setShowUnansweredWarn(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFlag = (idx) => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const jumpToQuestion = (idx) => {
    if (mode === 'exam') {
      setExamIdx(idx);
    } else {
      document.getElementById(`sms-q-${moduleCode}-${idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const renderFeedbackBox = (q, selectedIdx, forceShow) => {
    if (!forceShow) return null;
    const isOk = selectedIdx === q.correctIndex;
    return (
      <div className={`mt-3 rounded-lg border p-3 text-xs sm:text-sm space-y-1.5 ${
        isOk
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
          : 'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-100'
      }`}>
        <p className="font-semibold">
          {isOk ? 'Jawapan tepat.' : selectedIdx === undefined ? 'Soalan tidak dijawab.' : 'Jawapan kurang tepat.'}
          {!isOk && <span className="font-normal"> Jawapan betul: <strong>{q.correctText}</strong></span>}
        </p>
        {q.explanation ? (
          <p>{q.explanation}</p>
        ) : (
          <p className="opacity-90">
            Rujuk nota berkaitan: <strong>{q.kpCode} ({q.topicTitle})</strong> untuk semakan konsep asal.
          </p>
        )}
        {onOpenNote && q.noteSectionId && q.noteSectionId !== 'menu' && (
          <button
            type="button"
            onClick={() => onOpenNote(q.noteSectionId)}
            className="inline-flex items-center gap-1.5 underline font-semibold text-xs pt-0.5 cursor-pointer"
          >
            <BookOpen size={13} aria-hidden="true" /> Buka Nota Berkaitan
          </button>
        )}
      </div>
    );
  };

  const modes = [
    {
      id: 'kp',
      label: 'Penilaian KP',
      desc: effectiveKpLocked
        ? 'Selesaikan semua nota untuk membuka Penilaian KP.'
        : `${kpQuestionCount} soalan objektif · syarat lulus ${kpPassScore}/${kpQuestionCount} untuk buka KP seterusnya.`,
    },
    { id: 'exam', label: 'Simulasi Teori', desc: '20 soalan objektif merentas KP · paparan peperiksaan & pemasa pilihan.' },
    { id: 'diagnostic', label: 'Diagnostik', desc: '20 soalan objektif seimbang merentas KP untuk kesan tahap awal.' },
  ];

  const activeExamQ = questions[examIdx];
  const activeLearnQ = questions[learnIdx];
  const isExamGroup = mode !== 'learn';

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5 sms-panel">
      {/* Simplified 2-choice Header */}
      <section className="sms-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              {moduleCode} · Pusat Penilaian Akademik
            </p>
            <h2 className="text-xl sm:text-2xl font-black mt-1 text-slate-900 dark:text-slate-100">
              {mode === 'learn'
                ? `Latihan Kilat (${quickSize} Soalan)`
                : mode === 'kp'
                  ? `${currentSet.kpCode}: ${currentSet.title}`
                  : modes.find((m) => m.id === mode)?.label}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="sms-badge sms-badge-cyan sms-tabular">
              {answeredCount} / {totalCount} dijawab
            </span>
            {onOpenMastery && (
              <button type="button" onClick={onOpenMastery} className="sms-btn sms-btn-secondary text-xs">
                <TrendingUp size={15} aria-hidden="true" /> Smart Mastery
              </button>
            )}
          </div>
        </div>

        {isAdmin && !submitted && questions.length > 0 && (
          <div
            className="rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              backgroundColor: 'rgba(251, 191, 36, 0.12)',
              borderColor: 'rgba(251, 191, 36, 0.45)',
              color: '#fde68a',
            }}
          >
            <span className="inline-flex items-center gap-1.5 font-bold">
              <ShieldCheck size={14} style={{ color: '#fbbf24' }} aria-hidden="true" />
              <span>Penyemak Admin · Jawapan Betul: {showAnswers ? 'Dipapar' : 'Disembunyi'}</span>
            </span>
            <button
              type="button"
              onClick={autoAnswerAllCorrect}
              className="px-2.5 py-1 rounded-lg font-extrabold cursor-pointer"
              style={{ backgroundColor: '#fbbf24', color: '#0f172a' }}
            >
              Auto-Jawab Semua Betul
            </button>
          </div>
        )}

        {/* Primary 2-Choice Switcher */}
        <div className="sms-seg-group w-full sm:w-auto" role="tablist" aria-label="Pilih jenis latihan">
          <button
            type="button"
            role="tab"
            aria-selected={!isExamGroup}
            onClick={() => setMode('learn')}
            className={`sms-seg-btn flex-1 sm:flex-none ${!isExamGroup ? 'is-active' : ''}`}
          >
            Latihan Kilat ({quickSize} Soalan)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isExamGroup}
            onClick={() => { if (!isExamGroup) setMode(effectiveKpLocked ? 'exam' : 'kp'); }}
            className={`sms-seg-btn flex-1 sm:flex-none ${isExamGroup ? 'is-active' : ''}`}
          >
            Penilaian &amp; Ujian (20 Soalan)
          </button>
        </div>

        {/* Compact Sub-selector shown ONLY inside Penilaian & Ujian */}
        {isExamGroup && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/60" role="tablist" aria-label="Mod penilaian dan ujian">
            {modes.map((m) => {
              const active = mode === m.id;
              const lockedTab = m.id === 'kp' && effectiveKpLocked;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  disabled={lockedTab}
                  aria-selected={active}
                  title={m.desc}
                  onClick={() => { if (!lockedTab) setMode(m.id); }}
                  className={`min-h-[44px] px-3.5 rounded-lg border text-xs font-bold transition-colors ${
                    active
                      ? 'border-sky-500 bg-sky-500/18 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-400'
                  } ${lockedTab ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {m.label}
                </button>
              );
            })}
            <p className="w-full text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {modes.find((m) => m.id === mode)?.desc}
            </p>
          </div>
        )}

        {/* KP Selector (shown for KP and Learn modes when >1 KP) */}
        {(mode === 'kp' || mode === 'learn') && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700/60">
            {normalizedSets.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {normalizedSets.map((s, i) => {
                  const locked = mode === 'kp' && i > maxAllowedKp;
                  const passed = Boolean(store.kpProgress?.[moduleCode]?.passedKps?.[s.kpId]);
                  const best = store.kpProgress?.[moduleCode]?.bestScores?.[s.kpId];
                  return (
                    <button
                      key={s.kpId}
                      type="button"
                      disabled={locked}
                      onClick={() => setKpIndex(i)}
                      title={locked ? 'Lulus KP sebelumnya untuk membuka' : best ? `Skor terbaik: ${best.score}/${best.total}` : s.title}
                      className={`min-h-[40px] px-3 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 transition-colors ${
                        i === kpIndex
                          ? 'border-sky-500 bg-sky-500/20 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      } ${locked ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer hover:border-sky-400'}`}
                    >
                      <span>{s.kpCode}</span>
                      {passed && <CheckCircle size={13} className="text-emerald-500" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            ) : <span />}

            {mode === 'learn' && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-900/60" role="group" aria-label="Bilangan soalan latihan">
                  {[5, 10].map((size) => (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={quickSize === size}
                      onClick={() => {
                        setQuickSize(size);
                        loadSession('learn', kpIndex, onlyWeak, size);
                      }}
                      className={`px-2.5 min-h-[36px] rounded-md text-xs font-bold cursor-pointer transition-colors ${
                        quickSize === size
                          ? 'bg-sky-500 text-slate-950'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {size} soalan{size === 5 ? ' (Kilat)' : ''}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={onlyWeak}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setOnlyWeak(checked);
                      loadSession('learn', kpIndex, checked, quickSize);
                    }}
                    className="w-4 h-4 accent-sky-500"
                  />
                  Utamakan soalan lemah
                </label>
              </div>
            )}
          </div>
        )}

        {/* Optional Timer Controls (Theory Exam Mode ONLY, OFF by default) */}
        {mode === 'exam' && !submitted && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-700/60">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={timerEnabled}
                onChange={(e) => setTimerEnabled(e.target.checked)}
                className="w-4 h-4 accent-sky-500"
              />
              Aktifkan pemasa pilihan (tidak wajib)
            </label>
            {timerEnabled && (
              <div className="inline-flex items-center gap-2">
                <Clock size={15} className="text-sky-500" aria-hidden="true" />
                <span className="font-mono text-sm font-bold sms-tabular text-slate-900 dark:text-slate-100">
                  {formatTime(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  className="sms-btn sms-btn-secondary text-xs min-h-[36px] py-1 px-2.5"
                >
                  {timerPaused ? 'Sambung' : 'Jeda'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Post-Submit Results Card */}
      {submitted && resultEntry && (
        <section
          ref={resultRef}
          role="status"
          className={`sms-card p-5 border-2 space-y-4 ${
            resultEntry.passed === false
              ? 'border-rose-500/60 bg-rose-500/10'
              : resultEntry.passed === true || resultEntry.pct >= 80
                ? 'border-emerald-500/60 bg-emerald-500/10'
                : 'border-amber-500/60 bg-amber-500/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award size={36} className="text-slate-900 dark:text-white shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider opacity-80">Keputusan Disimpan · {resultEntry.title}</p>
                <p className="text-3xl font-black sms-tabular">
                  {resultEntry.correct} / {resultEntry.total} ({resultEntry.pct}%)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {mode === 'kp' && resultEntry.passed && kpIndex < normalizedSets.length - 1 && (
                <button
                  type="button"
                  onClick={() => setKpIndex(kpIndex + 1)}
                  className="sms-btn sms-btn-good"
                >
                  Naik ke {normalizedSets[kpIndex + 1].kpCode}
                </button>
              )}
              {onOpenMastery && (
                <button type="button" onClick={onOpenMastery} className="sms-btn sms-btn-primary">
                  <TrendingUp size={16} aria-hidden="true" /> Lihat Smart Mastery
                </button>
              )}
              <button type="button" onClick={() => loadSession(mode, kpIndex, onlyWeak, quickSize)} className="sms-btn sms-btn-secondary">
                <RotateCcw size={16} aria-hidden="true" />
                <span>{mode === 'learn' ? `Sesi ${quickSize} Soalan Baharu` : 'Cuba Semula'}</span>
              </button>
            </div>
          </div>

          {mode === 'kp' && (
            <p className="text-sm font-medium">
              {resultEntry.passed
                ? `Lulus ${currentSet.kpCode}. ${kpIndex < normalizedSets.length - 1 ? `Anda layak naik ke ${normalizedSets[kpIndex + 1].kpCode}.` : 'Semua KP dalam modul ini telah lulus.'}`
                : `Belum lulus. Markah minimum ialah ${kpPassScore}/${resultEntry.total}. Sila ulang kaji nota berkaitan dan cuba semula.`}
            </p>
          )}

          {resultEntry.topicBreakdown?.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-slate-500/20">
              {resultEntry.topicBreakdown.map((t) => (
                <div key={t.kpId} className="rounded-lg border border-slate-500/25 bg-white/70 dark:bg-slate-900/60 p-2.5 text-xs flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">{t.kpCode}</span>
                  <span className="sms-tabular font-bold shrink-0">{t.correct}/{t.total} ({t.pct}%)</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Question Navigator Grid (shown for KP / Exam / Diagnostic where pools are larger) */}
      {totalCount > 0 && mode !== 'learn' && (
        <section className="sms-card p-4 space-y-3" aria-label="Navigasi soalan">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>Navigasi Soalan ({answeredCount}/{totalCount} dijawab)</span>
            <span className="inline-flex flex-wrap gap-3">
              <span>Hijau: dijawab</span>
              <span>Kuning: ditanda</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {questions.map((q, idx) => {
              const isAns = answers[idx] !== undefined;
              const isFlg = flagged.has(idx);
              const isWrong = submitted && answers[idx] !== q.correctIndex;
              const cls = [
                'sms-nav-pill',
                isWrong ? 'is-wrong' : isFlg ? 'is-flagged' : isAns ? 'is-answered' : '',
                mode === 'exam' && idx === examIdx ? 'is-current' : '',
              ].filter(Boolean).join(' ');
              return (
                <button
                  key={q.qId}
                  type="button"
                  onClick={() => jumpToQuestion(idx)}
                  aria-label={`Soalan ${idx + 1}${isFlg ? ', ditanda' : ''}${isAns ? ', dijawab' : ''}`}
                  className={cls}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Questions Body */}
      {mode === 'learn' && !submitted && activeLearnQ ? (
        <article className="sms-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="sms-badge sms-badge-cyan sms-tabular">
                Soalan {learnIdx + 1} / {totalCount}
              </span>
              <span className="sms-badge sms-badge-neutral">{activeLearnQ.kpCode}</span>
              {activeLearnQ.difficulty && (
                <span className={`sms-badge ${DIFF_BADGE[activeLearnQ.difficulty] || 'sms-badge-neutral'}`}>
                  {activeLearnQ.difficulty}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => loadSession('learn', kpIndex, onlyWeak, quickSize)}
              className="sms-btn sms-btn-secondary text-xs min-h-[40px]"
            >
              <RotateCcw size={14} aria-hidden="true" /> Set Baharu
            </button>
          </div>

          <div className="sms-bar-track" aria-hidden="true">
            <div
              className="sms-bar-fill"
              style={{
                width: `${totalCount > 0 ? Math.round(((learnIdx + (answers[learnIdx] !== undefined ? 1 : 0)) / totalCount) * 100) : 0}%`,
                background: '#38bdf8',
              }}
            />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
            {activeLearnQ.question}
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            {activeLearnQ.options.map((opt, oi) => {
              const chosen = answers[learnIdx];
              const revealNow = chosen !== undefined;
              const selected = chosen === oi;
              const isCorrect = revealNow && oi === activeLearnQ.correctIndex;
              const isWrong = revealNow && selected && oi !== activeLearnQ.correctIndex;
              const adminHint = isAdmin && showAnswers && !revealNow && oi === activeLearnQ.correctIndex;
              return (
                <button
                  key={`${activeLearnQ.qId}-${oi}`}
                  type="button"
                  disabled={revealNow}
                  aria-pressed={selected}
                  onClick={() => handleSelectOption(learnIdx, oi)}
                  className={`text-left p-3.5 min-h-[48px] rounded-lg border text-sm font-medium transition-colors flex items-start gap-2.5 ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100'
                      : isWrong
                        ? 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100'
                        : adminHint
                          ? 'border-emerald-500/80 bg-emerald-500/10 text-slate-900 dark:text-emerald-100'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                  } ${revealNow ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  {isCorrect ? (
                    <CheckCircle size={17} className="shrink-0 mt-0.5 text-emerald-500" aria-hidden="true" />
                  ) : isWrong ? (
                    <XCircle size={17} className="shrink-0 mt-0.5 text-rose-500" aria-hidden="true" />
                  ) : (
                    <span className="w-4 h-4 mt-0.5 shrink-0 rounded-full border-2 border-current opacity-60" aria-hidden="true" />
                  )}
                  <span className="flex-1 min-w-0 leading-snug">{opt}</span>
                  {adminHint && (
                    <span
                      className="shrink-0 text-[10px] font-black uppercase px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.25)', color: '#6ee7b7' }}
                    >
                      Jawapan Admin
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {renderFeedbackBox(activeLearnQ, answers[learnIdx], answers[learnIdx] !== undefined)}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700/60">
            <button
              type="button"
              disabled={learnIdx <= 0}
              onClick={() => setLearnIdx((i) => Math.max(0, i - 1))}
              className="sms-btn sms-btn-secondary"
            >
              Sebelumnya
            </button>
            {learnIdx < totalCount - 1 ? (
              <button
                type="button"
                disabled={answers[learnIdx] === undefined}
                onClick={() => setLearnIdx((i) => Math.min(totalCount - 1, i + 1))}
                className="sms-btn sms-btn-primary"
              >
                Soalan Seterusnya
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount === 0}
                onClick={finalizeSubmit}
                className="sms-btn sms-btn-good"
              >
                Tamat &amp; Simpan Keputusan
              </button>
            )}
          </div>
        </article>
      ) : mode === 'exam' && !submitted && activeExamQ ? (
        <article className="sms-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-sky-600 dark:text-sky-400 sms-tabular">
                Soalan {examIdx + 1} / {totalCount}
              </span>
              <span className="sms-badge sms-badge-neutral">{activeExamQ.kpCode}</span>
              {activeExamQ.difficulty && (
                <span className={`sms-badge ${DIFF_BADGE[activeExamQ.difficulty] || 'sms-badge-neutral'}`}>
                  {activeExamQ.difficulty}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => toggleFlag(examIdx)}
              aria-pressed={flagged.has(examIdx)}
              className={`sms-btn text-xs min-h-[40px] ${flagged.has(examIdx) ? 'sms-badge-amber' : 'sms-btn-secondary'}`}
            >
              <Flag size={14} aria-hidden="true" />
              <span>{flagged.has(examIdx) ? 'Ditanda' : 'Tanda Semakan'}</span>
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
            {activeExamQ.question}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeExamQ.options.map((opt, oi) => {
              const selected = answers[examIdx] === oi;
              const adminHint = isAdmin && showAnswers && !submitted && oi === activeExamQ.correctIndex;
              return (
                <button
                  key={`${activeExamQ.qId}-${opt}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectOption(examIdx, oi)}
                  className={`text-left p-3.5 min-h-[52px] rounded-lg border text-sm font-medium cursor-pointer transition-colors flex items-start gap-2.5 ${
                    selected
                      ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-slate-100'
                      : adminHint
                        ? 'border-emerald-500/80 bg-emerald-500/10 text-slate-900 dark:text-emerald-100'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                  }`}
                >
                  <span className={`w-4 h-4 mt-0.5 shrink-0 rounded-full border-2 ${selected ? 'border-sky-500 bg-sky-500' : 'border-current opacity-60'}`} aria-hidden="true" />
                  <span className="flex-1 min-w-0">{opt}</span>
                  {adminHint && (
                    <span
                      className="shrink-0 text-[10px] font-black uppercase px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.25)', color: '#6ee7b7' }}
                    >
                      Jawapan Admin
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700/60">
            <button
              type="button"
              disabled={examIdx <= 0}
              onClick={() => setExamIdx((i) => Math.max(0, i - 1))}
              className="sms-btn sms-btn-secondary"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={examIdx >= totalCount - 1}
              onClick={() => setExamIdx((i) => Math.min(totalCount - 1, i + 1))}
              className="sms-btn sms-btn-secondary"
            >
              Seterusnya
            </button>
          </div>
        </article>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const chosen = answers[idx];
            const revealNow = submitted || (mode === 'learn' && chosen !== undefined);
            return (
              <article
                id={`sms-q-${moduleCode}-${idx}`}
                key={`${q.qId}-${idx}`}
                className="sms-card p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-sky-600 dark:text-sky-400 sms-tabular">#{idx + 1}</span>
                    <span className="sms-badge sms-badge-neutral">{q.kpCode}</span>
                    {q.difficulty && (
                      <span className={`sms-badge ${DIFF_BADGE[q.difficulty] || 'sms-badge-neutral'}`}>
                        {q.difficulty}
                      </span>
                    )}
                  </div>
                  {!submitted && (
                    <button
                      type="button"
                      onClick={() => toggleFlag(idx)}
                      aria-pressed={flagged.has(idx)}
                      className={`text-xs font-semibold inline-flex items-center gap-1 min-h-[34px] px-2 rounded cursor-pointer ${
                        flagged.has(idx) ? 'text-amber-500' : 'text-slate-500 hover:text-amber-500'
                      }`}
                    >
                      <Flag size={13} aria-hidden="true" />
                      <span>{flagged.has(idx) ? 'Ditanda' : 'Tanda'}</span>
                    </button>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {q.question}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    const selected = chosen === oi;
                    const isCorrect = revealNow && oi === q.correctIndex;
                    const isWrong = revealNow && selected && oi !== q.correctIndex;
                    const adminHint = isAdmin && showAnswers && !revealNow && oi === q.correctIndex;
                    return (
                      <button
                        key={`${q.qId}-${opt}`}
                        type="button"
                        disabled={submitted || (mode === 'learn' && chosen !== undefined)}
                        aria-pressed={selected}
                        onClick={() => handleSelectOption(idx, oi)}
                        className={`text-left p-3 min-h-[48px] rounded-lg border text-sm font-medium transition-colors flex items-start gap-2.5 ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100'
                            : isWrong
                              ? 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100'
                              : selected
                                ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-slate-100'
                                : adminHint
                                  ? 'border-emerald-500/80 bg-emerald-500/10 text-slate-900 dark:text-emerald-100'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 hover:border-sky-400'
                        } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        {isCorrect ? (
                          <CheckCircle size={17} className="shrink-0 mt-0.5 text-emerald-500" aria-hidden="true" />
                        ) : isWrong ? (
                          <XCircle size={17} className="shrink-0 mt-0.5 text-rose-500" aria-hidden="true" />
                        ) : (
                          <span className={`w-4 h-4 mt-0.5 shrink-0 rounded-full border-2 ${selected ? 'border-sky-500 bg-sky-500' : 'border-current opacity-60'}`} aria-hidden="true" />
                        )}
                        <span className="flex-1 min-w-0">{opt}</span>
                        {adminHint && (
                          <span
                            className="shrink-0 text-[10px] font-black uppercase px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: 'rgba(16, 185, 129, 0.25)', color: '#6ee7b7' }}
                          >
                            Jawapan Admin
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {renderFeedbackBox(q, chosen, revealNow)}
              </article>
            );
          })}
        </div>
      )}

      {/* Submit Bar (hidden during 1-question-at-a-time Learn mode) */}
      {!submitted && mode !== 'learn' && (
        <section className="sms-card p-4 space-y-3">
          {showUnansweredWarn && (
            <div role="alert" className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-100 flex items-center gap-2">
              <AlertTriangle size={16} className="shrink-0 text-amber-500" aria-hidden="true" />
              <span>Masih ada <strong>{totalCount - answeredCount}</strong> soalan belum dijawab. Tekan Hantar sekali lagi untuk meneruskan penyerahan.</span>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => loadSession(mode, kpIndex, onlyWeak)} className="sms-btn sms-btn-secondary">
              <RotateCcw size={16} aria-hidden="true" /> Mula Semula
            </button>
            <button
              type="button"
              disabled={mode === 'kp' ? !allAnswered : answeredCount === 0}
              onClick={finalizeSubmit}
              className="sms-btn sms-btn-good flex-1 sm:flex-none sm:min-w-[220px]"
            >
              {mode === 'exam' && showUnansweredWarn
                ? 'Sahkan Hantar Penilaian'
                : mode === 'kp'
                  ? `Hantar Jawapan ${currentSet.kpCode}`
                  : 'Hantar & Analisis'}
            </button>
          </div>
          {mode === 'kp' && !allAnswered && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lengkapkan semua {totalCount} soalan untuk menghantar Penilaian KP ({totalCount - answeredCount} lagi).
            </p>
          )}
        </section>
      )}
    </div>
  );
}
