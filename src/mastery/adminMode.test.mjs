import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MASTERY_STORAGE_KEY,
  computeOverallMastery,
  loadMasteryStore,
} from './masteryEngine.js';
import {
  MODULE_READ_KEYS,
  SECRET_OWNER_PARAM,
  SECRET_OWNER_VALUE,
  activateAdminInstant,
  checkSecretAdminUrl,
  isAdminActive,
  isAdminShowAnswers,
  logoutAdmin,
  resetAllModulesToStudent,
  setAdminShowAnswers,
  unlockAllModulesForAdmin,
} from './adminMode.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    clear: () => { map.clear(); },
  };
}

test('passwordless instant Admin activation, secret URL bookmark cleanup, and 16-module unlock/reset', () => {
  const ls = createMemoryStorage();
  const ss = createMemoryStorage();

  assert.equal(isAdminActive(ss), false);

  // Instant passwordless activation unlocks all 16 modules.
  assert.equal(activateAdminInstant({ localStorage: ls, sessionStorage: ss }), true);
  assert.equal(isAdminActive(ss), true);
  assert.equal(isAdminShowAnswers(ss), true);
  assert.equal(MODULE_READ_KEYS.length, 16);
  assert.equal(ls.getItem('ikr3013_progress'), '8');
  assert.equal(ls.getItem('ikr3023_progress'), '8');
  assert.deepEqual(JSON.parse(ls.getItem('ikr3053-read-state')), Array(9).fill(true));
  assert.deepEqual(JSON.parse(ls.getItem('ikr3143-read-state')), Array(6).fill(true));
  assert.deepEqual(JSON.parse(ls.getItem('ikr3153-read-state')), Array(4).fill(true));
  assert.deepEqual(JSON.parse(ls.getItem('ikr3163-read-state')), Array(5).fill(true));

  // Verify full 100% mastery, charts, KPs passed, zero mistakes, and storage footprint.
  const fullOverall = computeOverallMastery(loadMasteryStore(ls), ls);
  const rawBytes = Buffer.byteLength(ls.getItem(MASTERY_STORAGE_KEY) || '', 'utf8');
  assert.equal(fullOverall.overallPct, 100);
  assert.equal(fullOverall.readPct, 100);
  assert.equal(fullOverall.masteredTopics, fullOverall.totalTopics);
  assert.equal(fullOverall.activeMistakes, 0);
  assert.equal(fullOverall.totalAttempts, 16);
  assert.ok(fullOverall.modules.every((m) => m.overallPct === 100 && m.passedKpCount === m.topics.length));
  assert.ok(rawBytes < 1024 * 1024, `Expected mastery store < 1MB, got ${rawBytes} bytes`);

  // Toggle answer visibility.
  setAdminShowAnswers(false, ss);
  assert.equal(isAdminShowAnswers(ss), false);
  setAdminShowAnswers(true, ss);
  assert.equal(isAdminShowAnswers(ss), true);

  // Reset and exit back to student state.
  assert.equal(resetAllModulesToStudent(ls), true);
  logoutAdmin(ss);
  assert.equal(isAdminActive(ss), false);
  assert.equal(ls.getItem('ikr3013_progress'), null);
  assert.deepEqual(JSON.parse(ls.getItem('ikr3033-read-state')), Array(8).fill(false));
  const resetOverall = computeOverallMastery(loadMasteryStore(ls), ls);
  assert.equal(resetOverall.overallPct, null);
  assert.equal(resetOverall.readPct, 0);
  assert.equal(resetOverall.masteredTopics, 0);
  assert.equal(resetOverall.totalAttempts, 0);

  // Secret URL bookmark check cleans address bar via replaceState.
  let replaced = null;
  const mockHist = { replaceState: (_s, _t, url) => { replaced = url; } };
  const wrongLoc = { pathname: '/esl-ikr/', search: '?owner=nope', hash: '' };
  assert.equal(checkSecretAdminUrl({ location: wrongLoc, history: mockHist, localStorage: ls, sessionStorage: ss }), false);
  assert.equal(isAdminActive(ss), false);
  assert.equal(replaced, null);

  const okLoc = {
    pathname: '/esl-ikr/',
    search: `?tab=home&${SECRET_OWNER_PARAM}=${SECRET_OWNER_VALUE}`,
    hash: '',
  };
  assert.equal(checkSecretAdminUrl({ location: okLoc, history: mockHist, localStorage: ls, sessionStorage: ss }), true);
  assert.equal(isAdminActive(ss), true);
  assert.equal(replaced, '/esl-ikr/?tab=home');

  // Hash variant also works cleanly.
  logoutAdmin(ss);
  replaced = null;
  const hashLoc = { pathname: '/', search: '', hash: `#${SECRET_OWNER_PARAM}=${SECRET_OWNER_VALUE}` };
  assert.equal(checkSecretAdminUrl({ location: hashLoc, history: mockHist, localStorage: ls, sessionStorage: ss }), true);
  assert.equal(isAdminActive(ss), true);
  assert.equal(replaced, '/');

  // Unlock helper stays idempotent.
  assert.equal(unlockAllModulesForAdmin(ls), true);
  console.log(`ALL PASSWORDLESS ADMIN MODE TESTS PASSED (size=${rawBytes} bytes, topics=${fullOverall.totalTopics})`);
});
