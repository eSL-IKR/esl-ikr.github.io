import { useEffect, useRef, useState } from 'react';
import {
  Box,
  CheckCircle,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-react';
import { getModule3dModels } from '../data/module3dCatalog.js';

function ThreeGlbViewport({ model }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const controlsRef = useRef(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [errMsg, setErrMsg] = useState('');
  const [autoRotate, setAutoRotate] = useState(true);
  const [showArTip, setShowArTip] = useState(false);
  const autoRotateRef = useRef(true);
  const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    let disposed = false;
    let rafId = 0;
    let renderer = null;
    let scene = null;
    let controls = null;
    let ro = null;

    async function boot() {
      try {
        const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
          import('three'),
          import('three/examples/jsm/loaders/GLTFLoader.js'),
          import('three/examples/jsm/controls/OrbitControls.js'),
        ]);
        if (disposed || !wrapRef.current || !canvasRef.current) return;

        const width = Math.max(200, wrapRef.current.clientWidth || 640);
        const height = Math.max(240, wrapRef.current.clientHeight || 360);

        renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current,
          antialias: true,
          alpha: false,
          powerPreference: 'default',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.setSize(width, height, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene = new THREE.Scene();
        scene.background = new THREE.Color('#070d1f');

        const camera = new THREE.PerspectiveCamera(35, width / height, 0.01, 100);
        camera.position.set(2.2, 1.5, 2.8);

        scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.8));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
        rimLight.position.set(-4, 2, -4);
        scene.add(rimLight);

        const grid = new THREE.GridHelper(6, 12, 0x334155, 0x1e293b);
        grid.position.y = -0.8;
        scene.add(grid);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.autoRotate = autoRotateRef.current;
        controls.autoRotateSpeed = 1.6;
        controls.minDistance = 0.4;
        controls.maxDistance = 12;
        controlsRef.current = controls;

        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(model.src);
        if (disposed) return;

        const root = gltf.scene;
        root.rotation.set(model.rotX || 0, model.rotY || 0, model.rotZ || 0);
        root.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 1.9 / maxDim;

        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));
        root.updateMatrixWorld(true);
        scene.add(root);

        const scaledBox = new THREE.Box3().setFromObject(root);
        grid.position.y = scaledBox.min.y - 0.02;

        camera.position.set(2.3, 1.4, 2.7);
        camera.lookAt(0, 0, 0);
        controls.target.set(0, 0, 0);
        controls.update();

        const handleResize = () => {
          if (disposed || !wrapRef.current || !renderer) return;
          const w = Math.max(200, wrapRef.current.clientWidth || 640);
          const h = Math.max(240, wrapRef.current.clientHeight || 360);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };

        ro = typeof ResizeObserver === 'function' ? new ResizeObserver(handleResize) : null;
        ro?.observe(wrapRef.current);

        setStatus('ready');

        const renderLoop = () => {
          if (disposed) return;
          controls.update();
          renderer.render(scene, camera);
          rafId = requestAnimationFrame(renderLoop);
        };
        rafId = requestAnimationFrame(renderLoop);
      } catch (err) {
        if (disposed) return;
        setErrMsg(err?.message || 'Gagal memuatkan model 3D.');
        setStatus('error');
      }
    }

    boot();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      controls?.dispose();
      controlsRef.current = null;
      if (scene) {
        scene.traverse((obj) => {
          if (obj.isMesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m?.dispose?.());
          }
        });
      }
      renderer?.dispose();
    };
  }, [model.src, model.rotX, model.rotY, model.rotZ]);

  const handleReset = () => {
    controlsRef.current?.reset();
  };

  const fullUrl = typeof window !== 'undefined' ? new URL(model.src, window.location.href).href : model.src;
  const androidArUrl = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(fullUrl)}&mode=ar_preferred#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;end;`;

  return (
    <div className="space-y-2.5">
      <div
        ref={wrapRef}
        className="relative w-full h-[320px] sm:h-[380px] rounded-xl overflow-hidden border border-slate-700 bg-[#070d1f]"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full block touch-none"
          role="img"
          aria-label={`Paparan 3D interaktif ${model.title}. Seret untuk pusing dan skrol untuk zum.`}
        />

        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#070d1f]/90 text-slate-200 text-xs font-semibold">
            <Loader2 size={24} className="animate-spin text-cyan-400" aria-hidden="true" />
            <span>Memuatkan model 3D...</span>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center bg-[#070d1f]/95 text-rose-200 text-xs">
            <p className="font-bold">Model 3D tidak dapat dimuatkan.</p>
            <p className="text-slate-400 max-w-sm">{errMsg}</p>
          </div>
        )}

        {status === 'ready' && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-label={autoRotate ? 'Hentikan putaran automatik' : 'Mulakan putaran automatik'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-slate-600/80 text-slate-100 text-[11px] font-bold cursor-pointer backdrop-blur-sm"
            >
              {autoRotate ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{autoRotate ? 'Henti Pusing' : 'Pusing'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Set semula kamera 3D"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-slate-600/80 text-slate-100 text-[11px] font-bold cursor-pointer backdrop-blur-sm"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span>Seret untuk putar 360 darjah · Skrol / cubit untuk zum · Tersedia luar talian</span>
        <div className="flex flex-wrap items-center gap-2">
          {isAndroid ? (
            <a
              href={androidArUrl}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-[11px] transition-colors"
            >
              <Smartphone size={13} aria-hidden="true" />
              <span>Buka AR (Android Scene Viewer)</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowArTip((v) => !v)}
              aria-expanded={showArTip}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-[11px] transition-colors cursor-pointer"
            >
              <Smartphone size={13} aria-hidden="true" />
              <span>Mod AR (Panduan Telefon)</span>
            </button>
          )}
        </div>
      </div>

      {!isAndroid && showArTip && (
        <div className="rounded-xl border border-violet-500/40 bg-violet-950/50 p-3 text-xs text-violet-100 leading-relaxed">
          Untuk melihat model ini di ruang sebenar menggunakan kamera AR, buka portal ini pada telefon pintar <b>Android</b> (Scene Viewer) atau pilih tab model <b>Sketchfab (3D &amp; AR)</b> di atas yang menyokong WebXR/AR terus pada pelayar telefon.
        </div>
      )}
    </div>
  );
}

export default function Module3DStudio({ moduleCode, onClose }) {
  const models = getModule3dModels(moduleCode);
  const [activeIdx, setActiveIdx] = useState(0);

  if (!models.length) return null;
  const safeIdx = Math.min(activeIdx, models.length - 1);
  const model = models[safeIdx];

  return (
    <section
      className="rounded-2xl border border-violet-500/35 bg-[#0c1428] text-slate-100 p-4 sm:p-5 shadow-lg space-y-4"
      aria-label={`Studio Model 3D dan AR ${moduleCode}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-400/30 text-violet-300 inline-flex items-center justify-center shrink-0">
            <Box size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-widest text-violet-300">
              Studio 3D &amp; AR · {moduleCode}
            </p>
            <h3 className="text-sm sm:text-base font-black text-white truncate">{model.title}</h3>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Studio 3D dan AR"
            className="inline-flex items-center justify-center min-h-[38px] px-2.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {models.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih model 3D">
          {models.map((item, i) => {
            const active = i === safeIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIdx(i)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-violet-600 border-violet-400 text-white'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-violet-400/70'
                }`}
              >
                {i + 1}. {item.title.replace(/\s*\((3D.*)\)$/, '')}
              </button>
            );
          })}
        </div>
      )}

      {model.type === 'glb' ? (
        <ThreeGlbViewport key={model.id} model={model} />
      ) : (
        <div className="space-y-2.5">
          <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-700 bg-black">
            <iframe
              key={model.id}
              title={model.title}
              src={model.embed}
              allow="autoplay; fullscreen; xr-spatial-tracking"
              allowFullScreen
              loading="lazy"
              className="w-full h-full border-0"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>Klik ikon AR di dalam pemapar Sketchfab (memerlukan internet)</span>
            <a
              href={model.page}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-cyan-300 hover:underline"
            >
              <span>Buka di Sketchfab</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-3.5 space-y-2">
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{model.desc}</p>
        {model.highlights?.length > 0 && (
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {model.highlights.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2 text-xs text-slate-300 bg-slate-800/60 border border-slate-700/60 rounded-lg p-2.5"
              >
                <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
