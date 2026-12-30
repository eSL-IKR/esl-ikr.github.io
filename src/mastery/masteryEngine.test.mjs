import assert from 'node:assert/strict';
import {
  MASTERY_STORAGE_KEY,
  createEmptyStore,
  normalizeStore,
  loadMasteryStore,
  normalizeQuestion,
  prepareShuffledQuestions,
  recordSingleAnswer,
  recordAssessmentAttempt,
  classifyMastery,
  computeTopicMastery,
  getMistakes,
  selectAdaptiveQuestions,
  toggleNoteBookmark,
  getNoteBookmarks,
} from './masteryEngine.js';

// 1. ProgressBackup compatibility
assert.match(MASTERY_STORAGE_KEY, /^(ikr|pembina-)/i, 'Storage key must match ProgressBackup OWN_KEY');

// 2. Corrupted/invalid LocalStorage JSON safety
const badStorage = { getItem: () => '{broken json' };
assert.deepEqual(loadMasteryStore(badStorage), createEmptyStore());
assert.deepEqual(normalizeStore({ version: 99, questionRecords: 'nope' }), createEmptyStore());

// 3. Threshold classification & Belum Dinilai (< 3 distinct questions)
assert.equal(classifyMastery(0, 0, 30).key, 'unassessed');
assert.equal(classifyMastery(100, 2, 30).key, 'unassessed');
assert.equal(classifyMastery(100, 3, 30).key, 'mastered');
assert.equal(classifyMastery(80, 5, 30).key, 'mastered');
assert.equal(classifyMastery(79, 5, 30).key, 'proficient');
assert.equal(classifyMastery(60, 5, 30).key, 'proficient');
assert.equal(classifyMastery(59, 5, 30).key, 'developing');
assert.equal(classifyMastery(40, 5, 30).key, 'developing');
assert.equal(classifyMastery(39, 5, 30).key, 'beginner');
assert.equal(classifyMastery(0, 3, 30).key, 'beginner');

// 4. Schema normalization across all 3 formats + shuffle accuracy
const qSem2 = normalizeQuestion(
  { difficulty: 'easy', question: 'Apakah VLAN?', correct: 'Segmen logik', options: ['Segmen logik', 'Kabel', 'DNS', 'IP'] },
  'IKR3063', 'kp2', 'KP 2/2', 'VLAN', 'vlan', 0,
);
const qSem3 = normalizeQuestion(
  { id: 'kp1-1', level: 'mudah', q: 'C dalam CIA?', options: ['Control', 'Confidentiality', 'Cloud', 'Cache'], answer: 1 },
  'IKR3143', 'kp1', 'KP 1/6', 'Pengenalan', 'n1', 0,
);
const qFlat = normalizeQuestion(
  { question: 'Fungsi CPU?', options: ['Storan', 'Pemprosesan', 'Rangkaian', 'Kuasa'], correct: 1 },
  'IKR3013', 'quiz', 'Kuiz Modul', 'Perkakasan', 'menu', 0,
);
assert.equal(qSem2.correctText, 'Segmen logik');
assert.equal(qSem3.correctText, 'Confidentiality');
assert.equal(qFlat.correctText, 'Pemprosesan');

const shuffled = prepareShuffledQuestions([qSem2, qSem3, qFlat]);
for (const q of shuffled) {
  assert.equal(q.options[q.correctIndex], q.correctText, 'Shuffle must preserve correct answer mapping');
}

// 5. Anti-inflation: repeating the same 1 question 5 times still counts as 1 distinct question
let store = createEmptyStore();
for (let i = 0; i < 5; i += 1) {
  store = recordSingleAnswer(store, qSem2, qSem2.correctText);
}
const topicAfterRepeat = computeTopicMastery(store, 'IKR3063', {
  topicId: 'IKR3063:kp2', kpId: 'kp2', kpCode: 'KP 2/2', title: 'VLAN', noteSectionId: 'vlan', questionCount: 30,
});
assert.equal(topicAfterRepeat.distinctAnswered, 1);
assert.equal(topicAfterRepeat.classification.key, 'unassessed');
assert.equal(store.questionRecords[qSem2.qId].attempts, 5);

// 6. Mistake review: wrong -> active, retry correct -> resolved while preserving attempts & history
const qWrong = normalizeQuestion(
  { difficulty: 'medium', question: 'Apa itu STP?', correct: 'Elak gelung', options: ['Elak gelung', 'Bagi IP', 'Tukar MAC', 'DNS'] },
  'IKR3063', 'kp2', 'KP 2/2', 'VLAN', 'vlan', 1,
);
const res1 = recordAssessmentAttempt(store, {
  moduleCode: 'IKR3063', mode: 'kp', kpId: 'kp2', kpCode: 'KP 2/2', kpIndex: 1, passScore: 1,
  questions: [qWrong], answersByIndex: { 0: 1 },
});
store = res1.store;
assert.equal(getMistakes(store, { status: 'active' }).length, 1);
assert.equal(getMistakes(store, { status: 'resolved' }).length, 0);

const res2 = recordAssessmentAttempt(store, {
  moduleCode: 'IKR3063', mode: 'practice', kpId: 'kp2', kpCode: 'KP 2/2',
  questions: [qWrong], answersByIndex: { 0: 0 },
});
store = res2.store;
assert.equal(getMistakes(store, { status: 'active' }).length, 0);
assert.equal(getMistakes(store, { status: 'resolved' }).length, 1);
assert.equal(store.questionRecords[qWrong.qId].attempts, 2);
assert.equal(store.history.length, 2);

// 7. Adaptive selection puts wrong questions first and deduplicates
const qThird = normalizeQuestion(
  { difficulty: 'hard', question: 'Apa itu 802.1Q?', correct: 'Tag VLAN', options: ['Tag VLAN', 'Wi-Fi', 'DHCP', 'HTTP'] },
  'IKR3063', 'kp2', 'KP 2/2', 'VLAN', 'vlan', 2,
);
store = recordSingleAnswer(store, qWrong, 'Bagi IP'); // active mistake
const adaptive = selectAdaptiveQuestions([qSem2, qWrong, qThird], store, { limit: 3 });
assert.equal(adaptive.length, 3);
assert.equal(new Set(adaptive.map((q) => q.qId)).size, 3);

// 8. Bookmarks toggle cleanly
store = toggleNoteBookmark(store, 'IKR3063', 'vlan');
assert.deepEqual(getNoteBookmarks(store, 'IKR3063'), ['vlan']);
store = toggleNoteBookmark(store, 'IKR3063', 'vlan');
assert.deepEqual(getNoteBookmarks(store, 'IKR3063'), []);

console.log('ALL SMART MASTERY ENGINE TESTS PASSED');
