import { MODULE_BY_CODE } from './moduleRegistry';

const IMPORTERS = {
  IKR3033: () => import('../IKR3033QuizData.js'),
  IKR3043: () => import('../IKR3043QuizData.js'),
  IKR3053: () => import('../IKR3053QuizData.js'),
  IKR3063: () => import('../IKR3063QuizData.js'),
  IKR3073: () => import('../IKR3073QuizData.js'),
  IKR3082: () => import('../IKR3082QuizData.js'),
  IKR3093: () => import('../IKR3093QuizData.js'),
  IKR3103: () => import('../IKR3103QuizData.js'),
  IKR3113: () => import('../IKR3113QuizData.js'),
  IKR3122: () => import('../IKR3122QuizData.js'),
  IKR3133: () => import('../IKR3133QuizData.js'),
  IKR3143: () => import('../IKR3143QuizData.js'),
  IKR3153: () => import('../IKR3153QuizData.js'),
  IKR3163: () => import('../IKR3163QuizData.js'),
};

const cache = new Map();

export async function loadModuleQuizSets(moduleCode) {
  if (!IMPORTERS[moduleCode]) return [];
  if (cache.has(moduleCode)) return cache.get(moduleCode);
  const promise = IMPORTERS[moduleCode]()
    .then((mod) => {
      const sets = Object.values(mod).find(
        (v) => Array.isArray(v) && v.length > 0 && Array.isArray(v[0]?.questions),
      );
      return sets || [];
    })
    .catch(() => []);
  cache.set(moduleCode, promise);
  return promise;
}

export function pickTopicMicroQuestions(moduleCode, activeSectionId, sectionIndex, totalSections, quizSets) {
  if (!Array.isArray(quizSets) || quizSets.length === 0) {
    return { kpId: 'general', kpCode: 'KP', kpTitle: '', noteSectionId: activeSectionId, rawQuestions: [] };
  }

  const modMeta = MODULE_BY_CODE[moduleCode];
  let topicIdx = -1;
  if (modMeta?.topics) {
    topicIdx = modMeta.topics.findIndex((t) => t.noteSectionId === activeSectionId);
  }
  if (topicIdx < 0) {
    topicIdx = Math.min(
      quizSets.length - 1,
      Math.floor((Math.max(0, sectionIndex) / Math.max(1, totalSections)) * quizSets.length),
    );
  }

  const safeIdx = Math.max(0, Math.min(quizSets.length - 1, topicIdx));
  const chosenSet = quizSets[safeIdx] || quizSets[0];
  const topicMeta = modMeta?.topics?.[safeIdx];
  const kpId = chosenSet.id || topicMeta?.kpId || `kp${chosenSet.kp ?? safeIdx + 1}`;
  const kpCode = chosenSet.code || topicMeta?.kpCode || `KP ${safeIdx + 1}/${quizSets.length}`;
  const kpTitle = chosenSet.title || topicMeta?.title || kpCode;

  return {
    kpId,
    kpCode,
    kpTitle,
    noteSectionId: activeSectionId,
    rawQuestions: chosenSet.questions || [],
  };
}
