/* eSL-IKR Progressive Web App Service Worker (automatic background offline cache) */
/* Build-time placeholders stamped by vite.config.js */
const CACHE_VERSION = '__ESL_CACHE_VERSION__';
const CORE_CACHE = `esl-ikr-core-${CACHE_VERSION}`;
const RUNTIME_CACHE = `esl-ikr-runtime-${CACHE_VERSION}`;

const CORE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './eSL-IKR-favicon-192.png',
  './eSL-IKR-favicon-512.png',
];

const OFFLINE_ASSETS = __ESL_OFFLINE_ASSETS__;
const OFFLINE_3D_ASSETS = __ESL_OFFLINE_3D_ASSETS__;

const SKIP_CACHE_EXT = /\.(pdf|mp4|webm|zip)$/i;
const IMAGE_EXT = /\.(png|jpe?g|webp|avif|svg|gif|ico)$/i;
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

function shouldSkipCache(pathname) {
  return SKIP_CACHE_EXT.test(pathname);
}

async function precacheList(urls, batchSize = 6) {
  const total = urls.length;
  if (total === 0) return;
  const cache = await caches.open(RUNTIME_CACHE);

  for (let i = 0; i < total; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    await Promise.allSettled(
      batch.map(async (url) => {
        try {
          const hit = await cache.match(url);
          if (!hit) {
            const res = await fetch(url);
            if (res && res.ok) await cache.put(url, res);
          }
        } catch {
          // Skip individual asset errors so remaining assets still finish caching
        }
      }),
    );
  }
}

async function precacheInBackground() {
  // Stage 1: all 16 module notes, quizzes, CSS, and concept-art first
  await precacheList(OFFLINE_ASSETS, 6);
  // Stage 2: all local 3D GLB models, Draco decoders, and Three.js chunks gently (2 at a time)
  await precacheList(OFFLINE_3D_ASSETS, 2);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_URLS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: 'reload' });
            if (res && res.ok) await cache.put(url, res);
          } catch {
            // Keep install resilient if one optional shell asset fails temporarily
          }
        }),
      );
    }).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith('esl-ikr-') && !name.endsWith(CACHE_VERSION))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
      // Cache Stage 1 (notes/quizzes) then Stage 2 (3D GLB/Draco) silently in the background
      precacheInBackground().catch(() => {});
    })(),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isSameOrigin = url.origin === self.location.origin;
  const isFontHost = FONT_HOSTS.includes(url.hostname);

  // Never cache huge PDFs or video/archive downloads
  if (isSameOrigin && shouldSkipCache(url.pathname)) return;

  // Navigation requests: Network-First with 4.5s timeout for slow/lie-fi workshop Wi-Fi
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const core = await caches.open(CORE_CACHE);
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 4500);
          try {
            const fresh = await fetch(req, { signal: controller.signal });
            if (fresh && fresh.ok) {
              core.put('./index.html', fresh.clone()).catch(() => {});
              return fresh;
            }
            if (fresh && fresh.status !== 404 && fresh.status !== 503) {
              return fresh;
            }
          } finally {
            clearTimeout(timeoutId);
          }
        } catch {
          // Offline, unstable Wi-Fi, or timeout -> serve cached app shell immediately
        }
        return (
          (await core.match('./index.html')) ||
          (await core.match('./')) ||
          (await caches.match('./index.html'))
        );
      })(),
    );
    return;
  }

  // Same-origin hashed Vite assets, 3D GLB models, and Draco decoders: Cache-First
  if (
    isSameOrigin &&
    (url.pathname.includes('/assets/') ||
      url.pathname.includes('/models/') ||
      url.pathname.includes('/draco/'))
  ) {
    event.respondWith(
      (async () => {
        const runtime = await caches.open(RUNTIME_CACHE);
        const cached = await runtime.match(req);
        if (cached) return cached;
        const fresh = await fetch(req);
        if (fresh && fresh.ok) {
          runtime.put(req, fresh.clone()).catch(() => {});
        }
        return fresh;
      })(),
    );
    return;
  }

  // Same-origin images / concept-art / topic-photos and Google Fonts: Stale-While-Revalidate
  if (
    (isSameOrigin &&
      (IMAGE_EXT.test(url.pathname) ||
        url.pathname.includes('/topic-photos/') ||
        url.pathname.includes('/concept-art/'))) ||
    isFontHost
  ) {
    event.respondWith(
      (async () => {
        const runtime = await caches.open(RUNTIME_CACHE);
        const cached = await runtime.match(req);
        const fetchPromise = fetch(req)
          .then((fresh) => {
            if (fresh && (fresh.ok || fresh.type === 'opaque')) {
              runtime.put(req, fresh.clone()).catch(() => {});
            }
            return fresh;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })(),
    );
  }
});
