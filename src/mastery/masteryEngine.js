// eSL-IKR Smart Mastery Engine: deterministic, client-side, rules-based analytics.
// Prefix 'ikr-' ensures automatic inclusion in ProgressBackup.jsx (/^(ikr|pembina-)/i).

import { MODULES, MODULE_BY_CODE, readModuleReadingProgress } from './moduleRegistry.js';

export const MASTERY_STORAGE_KEY = 'ikr-mastery-v1';
const SCHEMA_VERSION = 1;
const MAX_HISTORY = 200;

export function createEmptyStore() {
  return {
    version: SCHEMA_VERSION,
    questionRecords: {}, // { [qId]: { qId, moduleCode, kpId, kpCode, topicTitle, noteSectionId, difficulty, question, options, correctText, explanation, attempts, correctCount, lastSelected, lastCorrect, everWrong, lastAttemptAt } }
    kpProgress: {},      // { [moduleCode]: { highestKp, passedKps: {}, bestScores: {} } }
    history: [],         // [{ id, moduleCode, mode, kpId, kpCode, title, timestamp, total, correct, incorrect, pct, passed, topicBreakdown }]
    bookmarks: {},       // { [moduleCode]: [sectionId, ...] }
  };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function normalizeStore(raw) {
  if (!isPlainObject(raw) || raw.version !== SCHEMA_VERSION) return createEmptyStore();
  return {
    version: SCHEMA_VERSION,
    questionRecords: isPlainObject(raw.questionRecords) ? raw.questionRecords : {},
    kpProgress: isPlainObject(raw.kpProgress) ? raw.kpProgress : {},
    history: Array.isArray(raw.history) ? raw.history.slice(0, MAX_HISTORY) : [],
    bookmarks: isPlainObject(raw.bookmarks) ? raw.bookmarks : {},
  };
}

export function loadMasteryStore(storage = globalThis.localStorage) {
  try {
    if (!storage) return createEmptyStore();
    const raw = storage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return createEmptyStore();
    return normalizeStore(JSON.parse(raw));
  } catch {
    return createEmptyStore();
  }
}

export function saveMasteryStore(store, storage = globalThis.localStorage) {
  try {
    if (!storage) return false;
    const safe = normalizeStore(store);
    safe.history = safe.history.slice(0, MAX_HISTORY);
    storage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(safe));
    return true;
  } catch {
    return false;
  }
}

// Stable hash for Sem 1/2 question banks without explicit IDs.
export function hashText(text) {
  let h = 2166136261;
  const s = String(text || '').trim().toLowerCase();
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function makeQuestionId(moduleCode, kpId, questionObj, fallbackIndex = 0) {
  if (questionObj?.id) return `${moduleCode}:${kpId}:${questionObj.id}`;
  const text = questionObj?.question ?? questionObj?.q ?? '';
  if (text) return `${moduleCode}:${kpId}:${hashText(text)}`;
  return `${moduleCode}:${kpId}:idx${fallbackIndex}`;
}

export function normalizeDifficulty(raw) {
  const v = String(raw || '').toLowerCase();
  if (v === 'hard' || v === 'kbat') return 'KBAT';
  if (v === 'medium' || v === 'sederhana') return 'Sederhana';
  if (v === 'easy' || v === 'mudah' || v === 'beginner') return 'Mudah';
  return '';
}

// Normalizes all 3 question schemas in eSL-IKR without altering source files.
export function normalizeQuestion(raw, moduleCode, kpId, kpCode, topicTitle, noteSectionId, idx = 0) {
  const question = raw.question ?? raw.q ?? '';
  const options = Array.isArray(raw.options) ? [...raw.options] : [];
  let correctText = '';
  if (typeof raw.correct === 'string') correctText = raw.correct;
  else if (typeof raw.correct === 'number' && options[raw.correct] !== undefined) correctText = options[raw.correct];
  else if (typeof raw.answer === 'number' && options[raw.answer] !== undefined) correctText = options[raw.answer];
  else if (typeof raw.answer === 'string') correctText = raw.answer;

  return {
    qId: makeQuestionId(moduleCode, kpId, raw, idx),
    moduleCode,
    kpId,
    kpCode,
    topicTitle,
    noteSectionId: noteSectionId || 'menu',
    difficulty: normalizeDifficulty(raw.difficulty ?? raw.level),
    question,
    options,
    correctText,
    explanation: typeof raw.explanation === 'string' && raw.explanation.trim() ? raw.explanation.trim() : null,
  };
}

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareShuffledQuestions(normalizedQuestions) {
  return shuffleArray(normalizedQuestions).map((q) => {
    const shuffledOptions = shuffleArray(q.options);
    return {
      ...q,
      options: shuffledOptions,
      correctIndex: shuffledOptions.indexOf(q.correctText),
    };
  });
}

// Records a single answered question immutably while preserving attempt counts and mistake flag.
export function recordSingleAnswer(store, q, selectedText, timestamp = new Date().toISOString()) {
  const next = normalizeStore(store);
  const qId = q.qId;
  const isCorrect = selectedText === q.correctText;
  const prev = next.questionRecords[qId];

  next.questionRecords = {
    ...next.questionRecords,
    [qId]: {
      qId,
      moduleCode: q.moduleCode,
      kpId: q.kpId,
      kpCode: q.kpCode,
      topicTitle: q.topicTitle,
      noteSectionId: q.noteSectionId,
      difficulty: q.difficulty || '',
      question: q.question,
      options: Array.isArray(q.options) ? q.options : [],
      correctText: q.correctText,
      explanation: q.explanation || null,
      attempts: (prev?.attempts || 0) + 1,
      correctCount: (prev?.correctCount || 0) + (isCorrect ? 1 : 0),
      lastSelected: selectedText,
      lastCorrect: isCorrect,
      everWrong: Boolean(prev?.everWrong) || !isCorrect,
      lastAttemptAt: timestamp,
    },
  };
  return next;
}

// Records a full assessment submission (Learning Quiz, KP Assessment, Theory Assessment, Diagnostic, Remedial).
export function recordAssessmentAttempt(store, {
  moduleCode,
  mode,
  kpId = null,
  kpCode = null,
  kpIndex = null,
  title = '',
  passScore = null,
  questions = [],
  answersByIndex = {},
  timestamp = new Date().toISOString(),
}) {
  let next = normalizeStore(store);
  const topicCounts = {};
  let correct = 0;

  questions.forEach((q, idx) => {
    const selectedIdx = answersByIndex[idx];
    const selectedText = selectedIdx !== undefined ? q.options[selectedIdx] : null;
    if (selectedText !== null && selectedText !== undefined) {
      next = recordSingleAnswer(next, q, selectedText, timestamp);
    }
    const isOk = selectedText === q.correctText;
    if (isOk) correct += 1;

    const tk = q.kpId || 'general';
    if (!topicCounts[tk]) {
      topicCounts[tk] = { kpId: tk, kpCode: q.kpCode || tk, title: q.topicTitle || tk, total: 0, correct: 0 };
    }
    topicCounts[tk].total += 1;
    if (isOk) topicCounts[tk].correct += 1;
  });

  const total = questions.length;
  const incorrect = Math.max(0, total - correct);
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = passScore !== null ? correct >= passScore : null;

  const topicBreakdown = Object.values(topicCounts).map((t) => ({
    ...t,
    incorrect: t.total - t.correct,
    pct: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
  }));

  // Update persisted KP progression without ever lowering highestKp.
  if (mode === 'kp' && kpId) {
    const prevMod = next.kpProgress[moduleCode] || { highestKp: 0, passedKps: {}, bestScores: {} };
    const prevBest = prevMod.bestScores?.[kpId];
    const bestScores = {
      ...(prevMod.bestScores || {}),
      [kpId]: !prevBest || correct > prevBest.score
        ? { score: correct, total, pct, passed: Boolean(passed), at: timestamp }
        : prevBest,
    };
    const passedKps = { ...(prevMod.passedKps || {}) };
    if (passed) passedKps[kpId] = true;
    const modMeta = MODULE_BY_CODE[moduleCode];
    const maxKpIndex = modMeta ? Math.max(0, modMeta.topics.length - 1) : 0;
    const nextHighest = passed && typeof kpIndex === 'number'
      ? Math.min(maxKpIndex, Math.max(prevMod.highestKp || 0, kpIndex + 1))
      : (prevMod.highestKp || 0);

    next.kpProgress = {
      ...next.kpProgress,
      [moduleCode]: { highestKp: nextHighest, passedKps, bestScores },
    };
  }

  const entry = {
    id: `${moduleCode}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    moduleCode,
    mode,
    kpId,
    kpCode,
    title,
    timestamp,
    total,
    correct,
    incorrect,
    pct,
    passed,
    topicBreakdown,
  };

  next.history = [entry, ...next.history].slice(0, MAX_HISTORY);
  return { store: next, entry };
}

// Proposed learning analytics thresholds (not official JTM grading standards).
export function classifyMastery(pct, distinctAnswered, totalInTopic = 3) {
  const minRequired = Math.min(3, Math.max(1, totalInTopic || 3));
  if (distinctAnswered < minRequired) {
    return {
      key: 'unassessed',
      label: 'Belum Dinilai',
      action: `Jawab sekurang-kurangnya ${minRequired} soalan berbeza untuk analisis penguasaan.`,
      tone: 'neutral',
      minRequired,
    };
  }
  if (pct >= 80) {
    return { key: 'mastered', label: 'Mastered', action: 'Teruskan ke topik seterusnya', tone: 'emerald', minRequired };
  }
  if (pct >= 60) {
    return { key: 'proficient', label: 'Proficient', action: 'Lengkapkan latihan pengukuhan', tone: 'cyan', minRequired };
  }
  if (pct >= 40) {
    return { key: 'developing', label: 'Developing', action: 'Ulang kaji nota dan buat kuiz pemulihan', tone: 'amber', minRequired };
  }
  return { key: 'beginner', label: 'Beginner', action: 'Pelajari semula asas nota dan latihan berpandu', tone: 'rose', minRequired };
}

// Uses latest result per distinct question so repeat attempts never inflate mastery.
export function computeTopicMastery(store, moduleCode, topicMeta) {
  const records = Object.values(store?.questionRecords || {}).filter(
    (r) => r.moduleCode === moduleCode && r.kpId === topicMeta.kpId,
  );
  const distinctAnswered = records.length;
  const distinctCorrect = records.filter((r) => r.lastCorrect === true).length;
  const distinctIncorrect = distinctAnswered - distinctCorrect;
  const pct = distinctAnswered > 0 ? Math.round((distinctCorrect / distinctAnswered) * 100) : null;
  const classification = classifyMastery(pct ?? 0, distinctAnswered, topicMeta.questionCount);

  return {
    ...topicMeta,
    moduleCode,
    distinctAnswered,
    distinctCorrect,
    distinctIncorrect,
    pct,
    assessed: classification.key !== 'unassessed',
    classification,
  };
}

export function computeModuleMastery(store, moduleCode, storage = globalThis.localStorage) {
  const mod = MODULE_BY_CODE[moduleCode];
  if (!mod) return null;
  const topics = mod.topics.map((t) => computeTopicMastery(store, moduleCode, t));
  const assessedTopics = topics.filter((t) => t.assessed);
  const masteredCount = assessedTopics.filter((t) => t.classification.key === 'mastered').length;
  const needsWorkCount = assessedTopics.filter((t) => t.pct < 80).length;
  const unassessedCount = topics.length - assessedTopics.length;

  const totalDistinctAnswered = topics.reduce((s, t) => s + t.distinctAnswered, 0);
  const totalDistinctCorrect = topics.reduce((s, t) => s + t.distinctCorrect, 0);
  const overallPct = assessedTopics.length > 0
    ? Math.round(assessedTopics.reduce((s, t) => s + t.pct, 0) / assessedTopics.length)
    : null;

  const reading = readModuleReadingProgress(moduleCode, storage);
  const kpProg = store?.kpProgress?.[moduleCode] || { highestKp: 0, passedKps: {}, bestScores: {} };
  const passedKpCount = Object.values(kpProg.passedKps || {}).filter(Boolean).length;

  return {
    ...mod,
    topics,
    assessedCount: assessedTopics.length,
    masteredCount,
    needsWorkCount,
    unassessedCount,
    totalDistinctAnswered,
    totalDistinctCorrect,
    overallPct,
    reading,
    kpProgress: kpProg,
    passedKpCount,
  };
}

export function computeOverallMastery(store, storage = globalThis.localStorage) {
  const modules = MODULES.map((m) => computeModuleMastery(store, m.code, storage));
  const allTopics = modules.flatMap((m) => m.topics);
  const assessedTopics = allTopics.filter((t) => t.assessed);
  const masteredTopics = assessedTopics.filter((t) => t.classification.key === 'mastered').length;
  const needsWorkTopics = assessedTopics.filter((t) => t.pct < 80).length;
  const unassessedTopics = allTopics.length - assessedTopics.length;
  const overallPct = assessedTopics.length > 0
    ? Math.round(assessedTopics.reduce((s, t) => s + t.pct, 0) / assessedTopics.length)
    : null;

  const readDone = modules.reduce((s, m) => s + m.reading.done, 0);
  const readTotal = modules.reduce((s, m) => s + m.reading.total, 0);
  const readPct = readTotal > 0 ? Math.round((readDone / readTotal) * 100) : 0;

  return {
    modules,
    totalTopics: allTopics.length,
    assessedTopics: assessedTopics.length,
    masteredTopics,
    needsWorkTopics,
    unassessedTopics,
    overallPct,
    readDone,
    readTotal,
    readPct,
    totalAnswered: Object.keys(store?.questionRecords || {}).length,
    totalAttempts: (store?.history || []).length,
    activeMistakes: getMistakes(store, { status: 'active' }).length,
  };
}

export function getRecommendations(store, limit = 8) {
  const recs = [];
  for (const mod of MODULES) {
    for (const topic of mod.topics) {
      const m = computeTopicMastery(store, mod.code, topic);
      if (m.assessed && m.pct < 80) {
        recs.push({
          ...m,
          moduleTitle: mod.title,
          semester: mod.semester,
        });
      }
    }
  }
  return recs.sort((a, b) => a.pct - b.pct || b.distinctIncorrect - a.distinctIncorrect).slice(0, limit);
}

export function getMistakes(store, { moduleCode = 'ALL', status = 'active' } = {}) {
  return Object.values(store?.questionRecords || {})
    .filter((r) => {
      if (!r.everWrong) return false;
      if (moduleCode !== 'ALL' && r.moduleCode !== moduleCode) return false;
      if (status === 'active') return r.lastCorrect === false;
      if (status === 'resolved') return r.lastCorrect === true;
      return true;
    })
    .sort((a, b) => String(b.lastAttemptAt || '').localeCompare(String(a.lastAttemptAt || '')));
}

export function selectAdaptiveQuestions(normalizedQuestions, store, { limit = null, onlyWeak = false } = {}) {
  const records = store?.questionRecords || {};
  const wrong = [];
  const unseen = [];
  const seenCorrect = [];

  for (const q of normalizedQuestions) {
    const rec = records[q.qId];
    if (rec && rec.lastCorrect === false) wrong.push(q);
    else if (!rec) unseen.push(q);
    else seenCorrect.push(q);
  }

  let pool = onlyWeak
    ? [...shuffleArray(wrong), ...shuffleArray(unseen)]
    : [...shuffleArray(wrong), ...shuffleArray(unseen), ...shuffleArray(seenCorrect)];

  if (onlyWeak && pool.length === 0) pool = shuffleArray(normalizedQuestions);

  // Deduplicate by qId defensively.
  const seen = new Set();
  const unique = pool.filter((q) => {
    if (seen.has(q.qId)) return false;
    seen.add(q.qId);
    return true;
  });

  const sliced = limit && limit > 0 ? unique.slice(0, limit) : unique;
  return prepareShuffledQuestions(sliced);
}

export function getNoteBookmarks(store, moduleCode) {
  const arr = store?.bookmarks?.[moduleCode];
  return Array.isArray(arr) ? arr : [];
}

export function toggleNoteBookmark(store, moduleCode, sectionId) {
  const next = normalizeStore(store);
  const current = new Set(getNoteBookmarks(next, moduleCode));
  if (current.has(sectionId)) current.delete(sectionId);
  else current.add(sectionId);
  next.bookmarks = { ...next.bookmarks, [moduleCode]: [...current] };
  return next;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildPrintableReportHtml(store, storage = globalThis.localStorage) {
  const overall = computeOverallMastery(store, storage);
  const dateStr = new Date().toLocaleString('ms-MY');
  const rows = overall.modules.map((m) => {
    const pct = m.overallPct !== null ? `${m.overallPct}%` : 'Belum Dinilai';
    return `<tr>
      <td>${escapeHtml(m.code)}</td>
      <td>${escapeHtml(m.title)}</td>
      <td>Sem ${m.semester}</td>
      <td>${m.reading.done}/${m.reading.total} (${m.reading.pct}%)</td>
      <td>${m.masteredCount}/${m.topics.length}</td>
      <td>${escapeHtml(pct)}</td>
    </tr>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="ms">
<head>
<meta charset="utf-8" />
<title>Laporan Prestasi eSL-IKR Smart Mastery System</title>
<style>
  body { font-family: Arial, sans-serif; color: #0f172a; margin: 32px; line-height: 1.5; }
  h1 { margin: 0 0 4px; font-size: 22px; }
  .sub { color: #475569; margin: 0 0 20px; font-size: 13px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; }
  .kpi span { display: block; font-size: 11px; color: #475569; }
  .kpi strong { font-size: 20px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
  th { background: #f1f5f9; }
  .note { margin-top: 20px; font-size: 11px; color: #475569; }
  @media print { body { margin: 16px; } }
</style>
</head>
<body>
  <h1>eSL-IKR Smart Mastery System: Laporan Prestasi</h1>
  <p class="sub">ADTEC JTM Kampus Sandakan · Dijana pada ${escapeHtml(dateStr)}</p>
  <div class="kpis">
    <div class="kpi"><span>Penguasaan Keseluruhan</span><strong>${overall.overallPct !== null ? `${overall.overallPct}%` : 'Belum Dinilai'}</strong></div>
    <div class="kpi"><span>Topik Dikuasai</span><strong>${overall.masteredTopics}/${overall.totalTopics}</strong></div>
    <div class="kpi"><span>Soalan Berbeza Dijawab</span><strong>${overall.totalAnswered}</strong></div>
    <div class="kpi"><span>Bacaan Keseluruhan</span><strong>${overall.readPct}%</strong></div>
  </div>
  <table>
    <thead><tr><th>Kod</th><th>Modul</th><th>Sem</th><th>Bacaan</th><th>KP Dikuasai</th><th>Penguasaan</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="note">Nota: Tahap penguasaan ini ialah ambang analitik pembelajaran eSL-IKR (bukan skema pemarkahan rasmi JTM). Rekod disimpan secara tempatan pada pelayar pengguna.</p>
</body>
</html>`;
}
