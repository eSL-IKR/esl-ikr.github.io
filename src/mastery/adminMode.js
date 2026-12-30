import { useEffect, useState } from 'react';
import { createEmptyStore, loadMasteryStore, saveMasteryStore } from './masteryEngine.js';
import { MODULES } from './moduleRegistry.js';

const ADMIN_SALT = 'eslikr-adtec-sandakan-2027::';
// Salted SHA-256 hex digest only (plaintext owner passphrase is never stored in source).
const DEFAULT_ADMIN_HASH = '0d850eb4f2d0714ace057f6cba93f6f3d4775c01cc9e488379055a9a13987d1c';

const CUSTOM_HASH_KEY = 'eslikr_admin_hash_v1';
const SESSION_KEY = 'eslikr_admin_session_v1';

export const ADMIN_OPEN_EVENT = 'eslikr:admin-open';
export const ADMIN_CHANGE_EVENT = 'eslikr:admin-change';
export const SECRET_OWNER_PARAM = 'owner';
export const SECRET_OWNER_VALUE = 'tkr2027';

export const MODULE_READ_KEYS = [
  { code: 'IKR3013', type: 'count', key: 'ikr3013_progress', total: 8 },
  { code: 'IKR3023', type: 'count', key: 'ikr3023_progress', total: 8 },
  { code: 'IKR3033', type: 'array', key: 'ikr3033-read-state', total: 8 },
  { code: 'IKR3043', type: 'array', key: 'ikr3043-read-state', total: 8 },
  { code: 'IKR3053', type: 'array', key: 'ikr3053-read-state', total: 9 },
  { code: 'IKR3063', type: 'array', key: 'ikr3063-read-state', total: 8 },
  { code: 'IKR3073', type: 'array', key: 'ikr3073-read-state', total: 8 },
  { code: 'IKR3082', type: 'array', key: 'ikr3082-read-state', total: 8 },
  { code: 'IKR3093', type: 'array', key: 'ikr3093-read-state', total: 8 },
  { code: 'IKR3103', type: 'array', key: 'ikr3103-read-state', total: 8 },
  { code: 'IKR3113', type: 'array', key: 'ikr3113-read-state', total: 8 },
  { code: 'IKR3122', type: 'array', key: 'ikr3122-read-state', total: 8 },
  { code: 'IKR3133', type: 'array', key: 'ikr3133-read-state', total: 8 },
  { code: 'IKR3143', type: 'array', key: 'ikr3143-read-state', total: 6 },
  { code: 'IKR3153', type: 'array', key: 'ikr3153-read-state', total: 4 },
  { code: 'IKR3163', type: 'array', key: 'ikr3163-read-state', total: 5 },
];

// Compact pure-JS SHA-256 fallback (supports plain HTTP LAN IP demos without crypto.subtle).
function rotr(n, x) {
  return (x >>> n) | (x << (32 - n));
}

function sha256FallbackHex(message) {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const bytes = Array.from(new TextEncoder().encode(message));
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
  bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Array(64);
  for (let i = 0; i < bytes.length; i += 64) {
    for (let t = 0; t < 16; t += 1) {
      w[t] = (
        (bytes[i + t * 4] << 24) |
        (bytes[i + t * 4 + 1] << 16) |
        (bytes[i + t * 4 + 2] << 8) |
        bytes[i + t * 4 + 3]
      ) >>> 0;
    }
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0; let b = h1; let c = h2; let d = h3;
    let e = h4; let f = h5; let g = h6; let h = h7;

    for (let t = 0; t < 64; t += 1) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export async function sha256Hex(input) {
  const value = String(input || '');
  try {
    if (globalThis.crypto?.subtle?.digest) {
      const data = new TextEncoder().encode(value);
      const buf = await globalThis.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback to pure JS SHA-256 below.
  }
  return sha256FallbackHex(value);
}

function emitAdminChange(detail = {}) {
  try {
    globalThis.dispatchEvent?.(new CustomEvent(ADMIN_CHANGE_EVENT, { detail }));
  } catch {
    // Ignore outside browser environments.
  }
}

export function openAdminModal() {
  try {
    globalThis.dispatchEvent?.(new CustomEvent(ADMIN_OPEN_EVENT));
  } catch {
    // Ignore outside browser environments.
  }
}

function readSession(storage = globalThis.sessionStorage) {
  try {
    if (!storage) return { active: false, showAnswers: false };
    const raw = storage.getItem(SESSION_KEY);
    if (!raw) return { active: false, showAnswers: false };
    const parsed = JSON.parse(raw);
    return {
      active: parsed?.active === true,
      showAnswers: parsed?.showAnswers !== false,
    };
  } catch {
    return { active: false, showAnswers: false };
  }
}

function writeSession(next, storage = globalThis.sessionStorage) {
  try {
    if (!storage) return;
    if (!next.active) storage.removeItem(SESSION_KEY);
    else storage.setItem(SESSION_KEY, JSON.stringify({ active: true, showAnswers: Boolean(next.showAnswers) }));
  } catch {
    // Storage unavailable.
  }
}

export function isAdminActive(storage = globalThis.sessionStorage) {
  return readSession(storage).active === true;
}

export function isAdminShowAnswers(storage = globalThis.sessionStorage) {
  const s = readSession(storage);
  return s.active && s.showAnswers;
}

export function setAdminShowAnswers(showAnswers, storage = globalThis.sessionStorage) {
  const s = readSession(storage);
  if (!s.active) return;
  writeSession({ active: true, showAnswers: Boolean(showAnswers) }, storage);
  emitAdminChange({ reloadModules: false });
}

function getExpectedHash(storage = globalThis.localStorage) {
  try {
    const custom = storage?.getItem(CUSTOM_HASH_KEY);
    if (custom && /^[a-f0-9]{64}$/i.test(custom)) return custom.toLowerCase();
  } catch {
    // Use default hash.
  }
  return DEFAULT_ADMIN_HASH;
}

let failedAttempts = 0;
let cooldownUntil = 0;

export function getAdminCooldownSeconds(now = Date.now()) {
  if (now >= cooldownUntil) return 0;
  return Math.ceil((cooldownUntil - now) / 1000);
}

export function _resetAdminRateLimitForTests() {
  failedAttempts = 0;
  cooldownUntil = 0;
}

export async function verifyAdminPassphrase(
  passphrase,
  { localStorage: ls = globalThis.localStorage, sessionStorage: ss = globalThis.sessionStorage, now = Date.now() } = {},
) {
  const waitSec = getAdminCooldownSeconds(now);
  if (waitSec > 0) {
    return { ok: false, cooldownSeconds: waitSec, error: `Terlalu banyak cubaan. Tunggu ${waitSec} saat.` };
  }

  const clean = String(passphrase || '');
  if (!clean) {
    return { ok: false, cooldownSeconds: 0, error: 'Masukkan kata laluan Admin.' };
  }

  const computed = await sha256Hex(`${ADMIN_SALT}${clean}`);
  const expected = getExpectedHash(ls);

  if (computed !== expected) {
    failedAttempts += 1;
    if (failedAttempts >= 5) {
      cooldownUntil = now + 15000;
      failedAttempts = 0;
      return { ok: false, cooldownSeconds: 15, error: '5 cubaan gagal. Kunci sementara 15 saat.' };
    }
    const left = 5 - failedAttempts;
    return { ok: false, cooldownSeconds: 0, error: `Kata laluan tidak sah (${left} cubaan lagi).` };
  }

  failedAttempts = 0;
  cooldownUntil = 0;
  writeSession({ active: true, showAnswers: true }, ss);
  emitAdminChange({ reloadModules: false });
  return { ok: true, cooldownSeconds: 0, error: '' };
}

export async function updateAdminPassphrase(
  newPassphrase,
  { localStorage: ls = globalThis.localStorage } = {},
) {
  const clean = String(newPassphrase || '');
  if (clean.length < 6) {
    return { ok: false, error: 'Kata laluan baharu mesti sekurang-kurangnya 6 aksara.' };
  }
  const digest = await sha256Hex(`${ADMIN_SALT}${clean}`);
  try {
    ls?.setItem(CUSTOM_HASH_KEY, digest);
    return { ok: true, error: '' };
  } catch {
    return { ok: false, error: 'Gagal menyimpan kata laluan pada pelayar ini.' };
  }
}

export function logoutAdmin(storage = globalThis.sessionStorage) {
  writeSession({ active: false, showAnswers: false }, storage);
  emitAdminChange({ reloadModules: true });
}

export function activateAdminInstant({
  localStorage: ls = globalThis.localStorage,
  sessionStorage: ss = globalThis.sessionStorage,
} = {}) {
  writeSession({ active: true, showAnswers: true }, ss);
  unlockAllModulesForAdmin(ls);
  emitAdminChange({ reloadModules: true });
  return true;
}

export function checkSecretAdminUrl({
  location: loc = globalThis.location,
  history: hist = globalThis.history,
  localStorage: ls = globalThis.localStorage,
  sessionStorage: ss = globalThis.sessionStorage,
} = {}) {
  try {
    if (!loc) return false;
    const params = new URLSearchParams(loc.search || '');
    const matchedQuery = params.get(SECRET_OWNER_PARAM) === SECRET_OWNER_VALUE;
    const matchedHash = (loc.hash || '') === `#${SECRET_OWNER_PARAM}=${SECRET_OWNER_VALUE}`;
    if (!matchedQuery && !matchedHash) return false;

    activateAdminInstant({ localStorage: ls, sessionStorage: ss });

    if (hist?.replaceState) {
      if (matchedQuery) params.delete(SECRET_OWNER_PARAM);
      const nextSearch = params.toString();
      const nextHash = matchedHash ? '' : (loc.hash || '');
      const cleanUrl = `${loc.pathname || '/'}${nextSearch ? `?${nextSearch}` : ''}${nextHash}`;
      hist.replaceState(null, '', cleanUrl);
    }
    return true;
  } catch {
    return false;
  }
}

export function unlockAllModulesForAdmin(storage = globalThis.localStorage) {
  try {
    if (!storage) return false;
    MODULE_READ_KEYS.forEach((item) => {
      if (item.type === 'count') {
        storage.setItem(item.key, String(item.total));
      } else {
        storage.setItem(item.key, JSON.stringify(Array(item.total).fill(true)));
      }
    });

    const existingStore = loadMasteryStore(storage);
    const nowMs = Date.now();
    const questionRecords = {};
    const kpProgress = {};
    const history = [];

    MODULES.forEach((mod, modIdx) => {
      const modTs = new Date(nowMs - (MODULES.length - modIdx) * 86400000).toISOString();
      const passedKps = {};
      const bestScores = {};
      const topicBreakdown = [];
      let totalCorrectMod = 0;

      mod.topics.forEach((t) => {
        const count = Math.max(3, Math.min(20, t.questionCount || 20));
        for (let i = 1; i <= count; i += 1) {
          const qId = `${mod.code}:${t.kpId}:adm${i}`;
          questionRecords[qId] = {
            qId,
            moduleCode: mod.code,
            kpId: t.kpId,
            kpCode: t.kpCode,
            topicTitle: t.title,
            noteSectionId: t.noteSectionId || 'menu',
            attempts: 1,
            correctCount: 1,
            lastCorrect: true,
            everWrong: false,
            lastAttemptAt: modTs,
          };
        }
        passedKps[t.kpId] = true;
        bestScores[t.kpId] = {
          score: count,
          total: count,
          pct: 100,
          passed: true,
          at: modTs,
        };
        totalCorrectMod += count;
        topicBreakdown.push({
          kpId: t.kpId,
          kpCode: t.kpCode,
          title: t.title,
          total: count,
          correct: count,
          incorrect: 0,
          pct: 100,
        });
      });

      kpProgress[mod.code] = {
        highestKp: Math.max(0, mod.topics.length - 1),
        passedKps,
        bestScores,
      };

      history.unshift({
        id: `${mod.code}-admin-demo`,
        moduleCode: mod.code,
        mode: 'kp',
        kpId: mod.topics[mod.topics.length - 1]?.kpId || 'kp1',
        kpCode: mod.topics[mod.topics.length - 1]?.kpCode || 'KP',
        title: `Penilaian Lengkap ${mod.code} (Admin)`,
        timestamp: modTs,
        total: totalCorrectMod,
        correct: totalCorrectMod,
        incorrect: 0,
        pct: 100,
        passed: true,
        topicBreakdown,
      });
    });

    const saved = saveMasteryStore(
      {
        version: 1,
        questionRecords,
        kpProgress,
        history,
        bookmarks: existingStore.bookmarks || {},
      },
      storage,
    );
    emitAdminChange({ reloadModules: true });
    return saved;
  } catch {
    return false;
  }
}

export function resetAllModulesToStudent(storage = globalThis.localStorage) {
  try {
    if (!storage) return false;
    MODULE_READ_KEYS.forEach((item) => {
      if (item.type === 'count') {
        storage.removeItem(item.key);
      } else {
        storage.setItem(item.key, JSON.stringify(Array(item.total).fill(false)));
      }
    });

    saveMasteryStore(createEmptyStore(), storage);
    emitAdminChange({ reloadModules: true });
    return true;
  } catch {
    return false;
  }
}

export function useAdminMode() {
  const [state, setState] = useState(() => readSession());

  useEffect(() => {
    const sync = () => setState(readSession());
    globalThis.addEventListener?.(ADMIN_CHANGE_EVENT, sync);
    globalThis.addEventListener?.('storage', sync);
    return () => {
      globalThis.removeEventListener?.(ADMIN_CHANGE_EVENT, sync);
      globalThis.removeEventListener?.('storage', sync);
    };
  }, []);

  return {
    isAdmin: state.active,
    showAnswers: state.active && state.showAnswers,
  };
}
