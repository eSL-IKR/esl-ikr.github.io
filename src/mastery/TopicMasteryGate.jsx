import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle,
  ClipboardCheck,
  Lock,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  loadMasteryStore,
  normalizeQuestion,
  recordAssessmentAttempt,
  recordSingleAnswer,
  saveMasteryStore,
  selectAdaptiveQuestions,
} from './masteryEngine';
import { useAdminMode } from './adminMode.js';
import './smart-mastery.css';

export default function TopicMasteryGate({
  moduleCode,
  topicTitle,
  kpId,
  kpCode,
  noteSectionId,
  rawQuestions = [],
  isCompleted = false,
  isLast = false,
  nextTopicTitle = '',
  onUnlock,
  onContinue,
  onOpenFullQuiz,
}) {
  const normalized = useMemo(
    () =>
      (rawQuestions || []).map((q, idx) =>
        normalizeQuestion(q, moduleCode, kpId, kpCode, topicTitle, noteSectionId, idx),
      ),
    [rawQuestions, moduleCode, kpId, kpCode, topicTitle, noteSectionId],
  );

  const sessionLen = Math.min(5, normalized.length);
  const passMark = Math.ceil(sessionLen * 0.6);

  const [phase, setPhase] = useState('idle'); // idle | quiz | done
  const [questions, setQuestions] = useState([]);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finalScore, setFinalScore] = useState(0);
  const reduced = useReducedMotion();
  const { isAdmin, showAnswers } = useAdminMode();

  if (normalized.length === 0) return null;

  const handleAdminInstantPass = () => {
    onUnlock?.();
    if (isLast) onOpenFullQuiz?.();
    else onContinue?.();
  };

  const fastEase = [0.23, 1, 0.32, 1];
  const praiseNotes = [
    'Tepat sekali!',
    'Mantap, faham konsep!',
    'Betul! Teruskan momentum.',
  ];
  const celebrationDots = [
    { x: -46, y: -32, color: '#38bdf8' },
    { x: -24, y: -46, color: '#fde047' },
    { x: 4, y: -50, color: '#a855f7' },
    { x: 30, y: -42, color: '#34d399' },
    { x: 48, y: -26, color: '#f59e0b' },
    { x: -38, y: 20, color: '#22d3ee' },
    { x: 38, y: 20, color: '#6ee7b7' },
  ];

  const startMicroQuiz = () => {
    const fresh = loadMasteryStore();
    const picked = selectAdaptiveQuestions(normalized, fresh, { limit: sessionLen, onlyWeak: false });
    setQuestions(picked);
    setQIdx(0);
    setAnswers({});
    setFinalScore(0);
    setPhase('quiz');
  };

  const currentQ = questions[qIdx];
  const selectedOpt = answers[qIdx];
  const isAnswered = selectedOpt !== undefined;
  const liveCorrect = questions.reduce(
    (sum, q, i) => (answers[i] === q.correctIndex ? sum + 1 : sum),
    0,
  );

  const handleSelect = (optIdx) => {
    if (isAnswered || !currentQ) return;
    const nextAnswers = { ...answers, [qIdx]: optIdx };
    setAnswers(nextAnswers);
    const updatedStore = recordSingleAnswer(loadMasteryStore(), currentQ, currentQ.options[optIdx]);
    saveMasteryStore(updatedStore);
  };

  const handleNext = () => {
    if (qIdx < questions.length - 1) {
      setQIdx(qIdx + 1);
      return;
    }

    const score = questions.reduce(
      (sum, q, i) => (answers[i] === q.correctIndex ? sum + 1 : sum),
      0,
    );
    const passed = score >= passMark;
    const { store: nextStore } = recordAssessmentAttempt(loadMasteryStore(), {
      moduleCode,
      mode: 'learn',
      kpId,
      kpCode,
      kpIndex: null,
      title: `${kpCode}: Semak Pantas (${topicTitle})`,
      passScore: passMark,
      questions,
      answersByIndex: answers,
    });
    saveMasteryStore(nextStore);
    setFinalScore(score);
    setPhase('done');
    if (passed) onUnlock?.();
  };

  const progressPct = questions.length > 0
    ? Math.round(((qIdx + (isAnswered ? 1 : 0)) / questions.length) * 100)
    : 0;
  const passedFinal = finalScore >= passMark;

  return (
    <section id="topic-mastery-gate" className="sms-panel sms-gate-card" aria-label={`Kuiz penguasaan topik ${topicTitle}`}>
      {isAdmin && (
        <div
          className="mb-3 rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{
            backgroundColor: 'rgba(251, 191, 36, 0.12)',
            borderColor: 'rgba(251, 191, 36, 0.45)',
            color: '#fde68a',
          }}
        >
          <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider">
            <ShieldCheck size={14} style={{ color: '#fbbf24' }} aria-hidden="true" />
            <span>Mod Admin</span>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {phase === 'quiz' && currentQ && !isAnswered && (
              <button
                type="button"
                onClick={() => handleSelect(currentQ.correctIndex)}
                className="px-2.5 py-1 rounded-lg font-extrabold cursor-pointer border"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  borderColor: '#34d399',
                  color: '#a7f3d0',
                }}
              >
                Auto-Jawab Betul
              </button>
            )}
            <button
              type="button"
              onClick={handleAdminInstantPass}
              className="px-2.5 py-1 rounded-lg font-extrabold cursor-pointer"
              style={{ backgroundColor: '#fbbf24', color: '#0f172a' }}
            >
              {isLast ? 'Lulus Segera & Buka Kuiz' : 'Lulus Segera & Nota Seterusnya'}
            </button>
          </div>
        </div>
      )}
      <AnimatePresence mode="wait">
        {phase === 'idle' && (
          <motion.div
            key="gate-idle"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: fastEase }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2 min-w-0">
              <span className={`sms-badge ${isCompleted ? 'sms-badge-emerald' : 'sms-badge-cyan'}`}>
                {isCompleted ? <CheckCircle size={13} aria-hidden="true" /> : <Lock size={13} aria-hidden="true" />}
                <span>{isCompleted ? 'TOPIK DIBUKA' : 'SYARAT BUKA NOTA SETERUSNYA'}</span>
              </span>
              <h3 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                {isCompleted
                  ? 'Topik ini telah lulus dan dibuka'
                  : isLast
                    ? `Jawab ${sessionLen} soalan untuk buka Kuiz Penilaian`
                    : `Jawab ${sessionLen} soalan untuk buka Nota Seterusnya`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Sahkan kefahaman anda bagi topik <strong>{topicTitle}</strong>. Jawab <strong>{sessionLen} soalan pantas</strong> dan capai sekurang-kurangnya <strong>{passMark}/{sessionLen} betul</strong> untuk membuka {isLast ? 'Kuiz Penilaian modul' : 'nota seterusnya'}. Tiada butang pintas.
              </p>
            </div>

            <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.97 }}
                onClick={startMicroQuiz}
                className="sms-btn sms-btn-primary text-xs sm:text-sm min-h-[44px]"
              >
                <ClipboardCheck size={16} aria-hidden="true" />
                <span>{isCompleted ? `Latih ${sessionLen} Soalan Lagi` : `Mula Kuiz ${sessionLen} Soalan`}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {phase === 'quiz' && currentQ && (
          <motion.div
            key={`gate-q-${currentQ.qId}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: 12 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: fastEase }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="sms-badge sms-badge-cyan sms-tabular">
                Soalan {qIdx + 1} / {questions.length}
              </span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 sms-tabular">
                Betul setakat ini: {liveCorrect}/{Object.keys(answers).length}
              </span>
            </div>

            <div className="sms-bar-track" aria-hidden="true">
              <motion.div
                className="sms-bar-fill"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: reduced ? 0.1 : 0.35, ease: fastEase }}
                style={{ background: '#38bdf8' }}
              />
            </div>

            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
              {currentQ.question}
            </h4>

            <div className="grid grid-cols-1 gap-2">
              {currentQ.options.map((opt, optIdx) => {
                const chosen = selectedOpt === optIdx;
                const isCorrectOpt = optIdx === currentQ.correctIndex;
                const adminHint = isAdmin && showAnswers && !isAnswered && isCorrectOpt;
                let cls = adminHint
                  ? 'border-emerald-500/80 bg-emerald-500/10 text-slate-900 dark:text-emerald-100'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 hover:border-sky-400';
                if (isAnswered) {
                  if (isCorrectOpt) {
                    cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
                  } else if (chosen) {
                    cls = 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100';
                  } else {
                    cls = 'border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400';
                  }
                }
                const animateProps = reduced || !isAnswered
                  ? undefined
                  : chosen && isCorrectOpt
                    ? { scale: [1, 1.025, 1] }
                    : chosen && !isCorrectOpt
                      ? { x: [0, -6, 6, -3, 3, 0] }
                      : undefined;
                return (
                  <motion.button
                    key={`${currentQ.qId}-${optIdx}`}
                    type="button"
                    disabled={isAnswered}
                    whileTap={reduced || isAnswered ? undefined : { scale: 0.99 }}
                    animate={animateProps}
                    transition={{ duration: 0.3, ease: fastEase }}
                    onClick={() => handleSelect(optIdx)}
                    className={`w-full text-left p-3 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium flex items-start gap-3 transition-colors ${cls} ${isAnswered ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span className={`shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      isAnswered && isCorrectOpt
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : isAnswered && chosen
                          ? 'border-rose-500 bg-rose-500 text-white'
                          : 'border-slate-400 dark:border-slate-500'
                    }`}>
                      {isAnswered && isCorrectOpt && <CheckCircle size={12} aria-hidden="true" />}
                      {isAnswered && chosen && !isCorrectOpt && <XCircle size={12} aria-hidden="true" />}
                    </span>
                    <span className="flex-1 leading-snug">{opt}</span>
                    {adminHint && (
                      <span
                        className="shrink-0 text-[10px] font-black uppercase px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: 'rgba(16, 185, 129, 0.25)', color: '#6ee7b7' }}
                      >
                        Jawapan Admin
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {isAnswered && (
              <motion.div
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: fastEase }}
                className={`rounded-lg border p-3 text-xs sm:text-sm space-y-1 ${
                  selectedOpt === currentQ.correctIndex
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-100'
                }`}
              >
                <p className="font-bold">
                  {selectedOpt === currentQ.correctIndex
                    ? praiseNotes[qIdx % praiseNotes.length]
                    : 'Belum tepat, jangan risau. Lihat jawapan betul di bawah:'}
                </p>
                {currentQ.explanation ? (
                  <p>{currentQ.explanation}</p>
                ) : (
                  <p className="opacity-90">
                    Jawapan betul: <strong>{currentQ.correctText}</strong> (rujukan {kpCode}: {topicTitle}).
                  </p>
                )}
              </motion.div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPhase('idle')}
                className="sms-btn sms-btn-secondary text-xs min-h-[44px]"
              >
                Tutup
              </button>
              {isAnswered && (
                <motion.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.97 }}
                  onClick={handleNext}
                  className="sms-btn sms-btn-primary text-xs sm:text-sm min-h-[44px]"
                >
                  <span>{qIdx < questions.length - 1 ? 'Soalan Seterusnya' : 'Lihat Keputusan'}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </motion.button>
              )}
            </div>
          </motion.div>
        )}

        {phase === 'done' && (
          <motion.div
            key="gate-done"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={
              reduced
                ? { opacity: 1 }
                : passedFinal
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 1, scale: 1, x: [0, -6, 6, -3, 3, 0] }
            }
            transition={reduced ? { duration: 0.16 } : { duration: 0.36, ease: fastEase }}
            className="space-y-4"
          >
            <div className={`relative rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 overflow-hidden ${
              passedFinal
                ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100'
                : 'border-amber-500/50 bg-amber-500/12 text-amber-900 dark:text-amber-100'
            }`}>
              {passedFinal && !reduced && (
                <div className="pointer-events-none absolute left-10 top-1/2 -translate-y-1/2" aria-hidden="true">
                  {celebrationDots.map((dot, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.9 }}
                      animate={{ opacity: 0, x: dot.x, y: dot.y, scale: 1.2 }}
                      transition={{ duration: 0.72, ease: fastEase, delay: idx * 0.025 }}
                      className="absolute w-2 h-2 rounded-full"
                      style={{ backgroundColor: dot.color }}
                    />
                  ))}
                </div>
              )}
              <div className="relative z-10 flex items-center gap-3">
                <motion.span
                  animate={reduced || !passedFinal ? undefined : { scale: [0.92, 1.12, 1] }}
                  transition={{ duration: 0.45, ease: fastEase }}
                  className="shrink-0 inline-flex"
                >
                  <Award size={28} aria-hidden="true" />
                </motion.span>
                <div>
                  <p className="text-sm sm:text-base font-black sms-tabular">
                    {passedFinal
                      ? `Tahniah! Lulus ${finalScore}/${questions.length}!`
                      : `Skor ${finalScore}/${questions.length}. Jangan putus asa!`}
                  </p>
                  <p className="text-xs sm:text-sm opacity-90">
                    {passedFinal
                      ? isLast
                        ? 'Kuiz Penilaian modul kini dibuka.'
                        : 'Nota seterusnya kini dibuka dan keputusan disimpan ke Smart Mastery.'
                      : `Perlu minimum ${passMark}/${questions.length} betul. Semak ringkasan di atas atau muat turun PDF JTM, kemudian cuba semula.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {passedFinal && (
                <motion.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.97 }}
                  onClick={() => {
                    if (isLast) onOpenFullQuiz?.();
                    else onContinue?.();
                  }}
                  className="sms-btn sms-btn-good text-xs sm:text-sm min-h-[44px]"
                >
                  <span>
                    {isLast
                      ? 'Buka Kuiz Penilaian'
                      : `Nota Seterusnya${nextTopicTitle ? `: ${nextTopicTitle}` : ''}`}
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </motion.button>
              )}
              <motion.button
                type="button"
                whileTap={reduced ? undefined : { scale: 0.97 }}
                onClick={startMicroQuiz}
                className={`sms-btn text-xs sm:text-sm min-h-[44px] ${passedFinal ? 'sms-btn-secondary' : 'sms-btn-primary'}`}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Cuba {sessionLen} Soalan Baharu</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
