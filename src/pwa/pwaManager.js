import { useSyncExternalStore } from 'react';

const HEAVY_CHUNK_PATTERNS = [
  /three\.module/i,
  /GLTFLoader/i,
  /DRACOLoader/i,
  /OrbitControls/i,
  /RoomEnvironment/i,
  /HeroModel3D/i,
  /PCLab3D/i,
];

const HEAVY_BINARY_EXT = /\.(glb|gltf|bin|pdf|mp4|webm|zip)$/i;
const SKIP_3D_EXT = /\.(pdf|mp4|webm|zip)$/i;
const PRECACHE_OK_EXT = /\.(js|css|jpe?g|webp|png|svg)$/i;
const MODEL_DRACO_EXT = /\.(glb|gltf|wasm|js|png|webp|jpe?g)$/i;

export function isStandaloneMode(win = typeof window !== 'undefined' ? window : undefined) {
  if (!win) return false;
  try {
    if (typeof win.matchMedia === 'function' && win.matchMedia('(display-mode: standalone)').matches) {
      return true;
    }
    return win.navigator?.standalone === true;
  } catch {
    return false;
  }
}

export function isIosSafari(ua = typeof navigator !== 'undefined' ? navigator.userAgent : '') {
  if (!ua || typeof ua !== 'string') return false;
  const isIos = /iPad|iPhone|iPod/i.test(ua);
  const isWebKit = /WebKit/i.test(ua);
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isIos && isWebKit && !isOtherBrowser;
}

export function shouldPrecacheAsset(filename = '') {
  const name = String(filename);
  if (!name || HEAVY_BINARY_EXT.test(name)) return false;
  if (HEAVY_CHUNK_PATTERNS.some((re) => re.test(name))) return false;
  return PRECACHE_OK_EXT.test(name);
}

export function shouldPrecache3dAsset(filename = '') {
  const name = String(filename);
  if (!name || SKIP_3D_EXT.test(name)) return false;
  if (/^(models|draco)\//i.test(name)) return MODEL_DRACO_EXT.test(name);
  if (HEAVY_CHUNK_PATTERNS.some((re) => re.test(name))) return /\.(js|css)$/i.test(name);
  return false;
}

const listeners = new Set();
let initialized = false;
let deferredPrompt = null;

let state = {
  modalOpen: false,
  isOnline: true,
  isStandalone: false,
  isIos: false,
  canInstallPrompt: false,
};

function emit() {
  for (const fn of listeners) {
    fn(state);
  }
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

export function getPwaState() {
  return state;
}

export function subscribePwa(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function openPwaModal() {
  setState({ modalOpen: true });
}

export function closePwaModal() {
  setState({ modalOpen: false });
}

export async function triggerNativeInstall() {
  if (!deferredPrompt) return false;
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  setState({ canInstallPrompt: false });
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    return choice?.outcome === 'accepted';
  } catch {
    return false;
  }
}

export function initPwa() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const isProd = Boolean(import.meta?.env?.PROD);
  const swSupported = 'serviceWorker' in navigator;

  setState({
    isOnline: navigator.onLine !== false,
    isStandalone: isStandaloneMode(window),
    isIos: isIosSafari(navigator.userAgent),
  });

  window.addEventListener('online', () => setState({ isOnline: true }));
  window.addEventListener('offline', () => setState({ isOnline: false }));

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setState({ canInstallPrompt: true });
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    setState({ canInstallPrompt: false, isStandalone: true, modalOpen: false });
  });

  if (!swSupported || !isProd) return;

  // New versions activate silently (sw.js calls skipWaiting); the next normal reload picks them up.
  const register = () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => {
        // Ignore registration errors silently on restricted hosts
      });
  };

  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
  }
}

export function usePwaState() {
  return useSyncExternalStore(subscribePwa, getPwaState, getPwaState);
}
