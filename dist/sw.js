/* eSL-IKR Progressive Web App Service Worker (automatic background offline cache) */
/* Build-time placeholders stamped by vite.config.js */
const CACHE_VERSION = 'v20261231-081134';
const CORE_CACHE = `esl-ikr-core-${CACHE_VERSION}`;
const RUNTIME_CACHE = `esl-ikr-runtime-${CACHE_VERSION}`;

const CORE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './eSL-IKR-favicon-192.png',
  './eSL-IKR-favicon-512.png',
];

const OFFLINE_ASSETS = ["./assets/IKR3013-ZXQQx8M2.js","./assets/IKR3023-D_EEnpUI.js","./assets/IKR3033-DM-F1GLL.js","./assets/IKR3033QuizData-ClB6m_F4.js","./assets/IKR3043-CtTz2W4e.js","./assets/IKR3043QuizData-CAgk4bpM.js","./assets/IKR3053-Bn7uXQ6Z.js","./assets/IKR3053QuizData-Cl4vpa77.js","./assets/IKR3063-BlSNez8J.js","./assets/IKR3063QuizData-CtNCvr0K.js","./assets/IKR3073-DLnh9nbP.js","./assets/IKR3073QuizData-BN4KV2ZQ.js","./assets/IKR3082-BVquogG1.js","./assets/IKR3082QuizData-URN6-ZFr.js","./assets/IKR3093-6HcjCxRS.js","./assets/IKR3093QuizData-Bn_fkU2y.js","./assets/IKR3103-DvTDnn-N.js","./assets/IKR3103QuizData-Cw_x3wb9.js","./assets/IKR3113-CtvUjaYS.js","./assets/IKR3113QuizData-BPoT5UV4.js","./assets/IKR3122-flhFdtT3.js","./assets/IKR3122QuizData-D-ZrflXV.js","./assets/IKR3133-DIcmQjeY.js","./assets/IKR3133QuizData-0Fyt8Xl1.js","./assets/IKR3143-Dhrx76Si.js","./assets/IKR3143QuizData-D7rqcjPB.js","./assets/IKR3153-D6KHtdbI.js","./assets/IKR3153QuizData-DwXtz6XK.js","./assets/IKR3163-YYg77okC.js","./assets/IKR3163QuizData-D6iXRxvS.js","./assets/ModulSem3-6LAtedta.js","./assets/NoteEnhancerBar-BzhfAx0u.js","./assets/NoteEnhancerBar-CxdIfpKc.css","./assets/SmartMasteryDashboard-CPEiqzzt.js","./assets/TopicMasteryGate-B4ZBjyrV.css","./assets/TopicMasteryGate-WsDQpcKX.js","./assets/add-dom-event-BOBMufoW.js","./assets/arrow-down-usCbC4Hl.js","./assets/arrow-right-left-BI5PUWv1.js","./assets/badge-check-DRv7AEId.js","./assets/bug-wPtTgTwt.js","./assets/check-Bjx41xbB.js","./assets/circle-dot-DnSPQQ-U.js","./assets/circle-play-kgtSd_ot.js","./assets/circuit-board-DOGGTFNJ.js","./assets/cloud-sBLRoQPk.js","./assets/createLucideIcon-DBu2Ovxj.js","./assets/crimping-tool-DTOiywst.webp","./assets/database-Dn1RrG4D.js","./assets/drag-measure-Cr6eXoSK.js","./assets/early-press-CNC2QYXB.js","./assets/external-link-CRg6DVdO.js","./assets/fingerprint-pattern-CY431eZd.js","./assets/headingIcons-XJ7BSa9l.js","./assets/index-C3mXEwVb.css","./assets/index-t-kTydtP.js","./assets/ink-orbit-features-C_mQujL5.js","./assets/jacket-stripper-DnMNgwq7.webp","./assets/jsx-runtime-Dk72oS4N.js","./assets/laptop-Bm8ryb0I.js","./assets/layout-fetched-6BFWQYMq.js","./assets/list-checks-BeJdfMhu.js","./assets/list-ordered-BnqTvs2u.js","./assets/long-nose-pliers-DTT2T-Bz.webp","./assets/makmal-pc-3d.webp","./assets/map-BuUUHYsT.js","./assets/measure-BjJhocLp.js","./assets/memory-stick-Cmm2XZNT.js","./assets/monitor-BC81bvXu.js","./assets/motherboard-board-W8qA8zFP.webp","./assets/motherboard-rear-io-CJfOUdWN.webp","./assets/pen-tool-DTtHpGPS.js","./assets/plug-zap-CR8MFoKX.js","./assets/preload-helper-uBIymjUX.js","./assets/printer-Pu0GfSsS.js","./assets/punch-down-tool-DPacq5Qv.webp","./assets/repeat-B7C4hwYc.js","./assets/root-YDOFa7Mi.js","./assets/ruler-DPAwrFKU.js","./assets/screwdriver-1wmoRRpt.webp","./assets/scroll-text-DqHX_nOh.js","./assets/settings-CzkxlgFG.js","./assets/share-2-BZPWIpQv.js","./assets/sliders-vertical-CYby0UeN.js","./assets/smart-mastery-BS56sB8y.js","./assets/smart-mastery-Cnjo1qHF.css","./assets/split-BzylOHrC.js","./assets/star-DpnQgptP.js","./assets/structured-cabling-3d.webp","./assets/table-2-BAuFJG-J.js","./assets/target-BFGdnxyx.js","./assets/triangle-alert-MRn5uMB1.js","./assets/users-Bwd6Yt1F.js","./assets/waypoints-DhWevQQF.js","./assets/wifi-DRliVEo2.js","./assets/wire-cutter-Df8cIaQ8.webp","./concept-art/eap-radius.jpg","./concept-art/fiber-tir.jpg","./concept-art/ipv4-ipv6-endnode.jpg","./concept-art/otdr-vfl.jpg","./concept-art/raid-storage.jpg","./concept-art/router-path.jpg","./concept-art/site-survey-heatmap.jpg","./concept-art/vlan-switch.jpg","./concept-art/wifi-bands.jpg"];
const OFFLINE_3D_ASSETS = ["./assets/GLTFLoader-C8-DK8lt.js","./assets/HeroModel3D-DS-kHW3T.js","./assets/HeroModel3D-nOARXA_u.css","./assets/OrbitControls-COWFKYgO.js","./assets/PCLab3D-SkEeH6iR.js","./assets/RoomEnvironment-DPM9jNYH.js","./assets/three.module-CpxfkOpo.js","./models/Rack_Server_3_Semester_Pintu.glb","./models/asus-z170p.glb","./models/gaming-pc-preview.png","./models/gaming-pc.glb","./models/rack-server-preview.png","./models/semester-1-poster.webp","./models/semester-1.glb","./models/semester-2-poster.webp","./models/semester-2.glb","./models/semester-3-poster.webp","./models/semester-3.glb","./models/semester-rack.glb","./draco/draco_decoder.js","./draco/draco_decoder.wasm","./draco/draco_wasm_wrapper.js"];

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
