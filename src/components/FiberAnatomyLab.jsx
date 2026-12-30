import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Award,
  CheckCircle,
  Eye,
  HelpCircle,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  RotateCcw,
  Shield,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';

const FIBER_LAYERS = [
  {
    id: 'jacket',
    order: 1,
    name: 'Outer Jacket (Jaket Luar)',
    short: 'Outer Jacket',
    size: 'Lapisan luar',
    color: '#64748b',
    ringStroke: '#94a3b8',
    fillDark: '#334155',
    textColor: '#f1f5f9',
    icon: Shield,
    role: 'Lapisan paling luar. Melindungi kabel daripada kelembapan, haba dan kerosakan fizikal.',
    clue: 'Lapisan paling luar berwarna kelabu yang melindungi keseluruhan kabel.',
    radius: 86,
    sliceW: 44,
    sliceH: 132,
  },
  {
    id: 'kevlar',
    order: 2,
    name: 'Kevlar / Penguat',
    short: 'Kevlar / Penguat',
    size: 'Aramid yarn',
    color: '#f59e0b',
    ringStroke: '#fbbf24',
    fillDark: '#92400e',
    textColor: '#fef3c7',
    icon: Zap,
    role: 'Gentian aramid tahan tarikan supaya kaca di dalam tidak putus semasa kerja tarik kabel.',
    clue: 'Lapisan kedua berwarna kuning-amber yang menahan daya tarikan.',
    radius: 68,
    sliceW: 36,
    sliceH: 106,
  },
  {
    id: 'buffer',
    order: 3,
    name: 'Coating / Buffer',
    short: 'Coating / Buffer',
    size: '250 - 900 um',
    color: '#a855f7',
    ringStroke: '#c084fc',
    fillDark: '#6b21a8',
    textColor: '#f3e8ff',
    icon: Layers,
    role: 'Salutan pelindung lembut (250 hingga 900 um) mengelakkan calar mikro dan hentakan pada kaca.',
    clue: 'Lapisan ungu tepat di luar cladding yang menyerap hentakan.',
    radius: 51,
    sliceW: 30,
    sliceH: 82,
  },
  {
    id: 'cladding',
    order: 4,
    name: 'Cladding (125 um)',
    short: 'Cladding',
    size: '125 um',
    color: '#22d3ee',
    ringStroke: '#67e8f9',
    fillDark: '#0e7490',
    textColor: '#cffafe',
    icon: Eye,
    role: 'Kaca berindeks biasan lebih rendah untuk memantulkan cahaya semula ke dalam core (TIR).',
    clue: 'Lapisan biru-cyan (125 um) yang memantulkan cahaya kembali ke teras.',
    radius: 34,
    sliceW: 26,
    sliceH: 58,
  },
  {
    id: 'core',
    order: 5,
    name: 'Core / Teras (9 / 50 um)',
    short: 'Core',
    size: '9 atau 50 um',
    color: '#fde047',
    ringStroke: '#fef08a',
    fillDark: '#ca8a04',
    textColor: '#1e293b',
    icon: Lightbulb,
    role: 'Laluan kaca paling tengah tempat denyutan cahaya laser atau LED bergerak membawa data.',
    clue: 'Teras paling tengah berwarna kuning cerah tempat cahaya melaluinya.',
    radius: 17,
    sliceW: 22,
    sliceH: 30,
  },
];

const QUIZ_ORDER = ['buffer', 'core', 'jacket', 'cladding', 'kevlar'];

const CELEBRATION_DOTS = [
  { x: -58, y: -38, color: '#38bdf8' },
  { x: -34, y: -56, color: '#fde047' },
  { x: 0, y: -62, color: '#a855f7' },
  { x: 36, y: -54, color: '#34d399' },
  { x: 58, y: -34, color: '#f59e0b' },
  { x: -54, y: 22, color: '#c084fc' },
  { x: 52, y: 20, color: '#22d3ee' },
  { x: 0, y: 38, color: '#34d399' },
];

const PRAISE_LINES = [
  'Tepat sekali!',
  'Mantap, tepat!',
  'Bagus! Anda cam lapisan ini.',
  'Betul! Teruskan momentum.',
  'Cemerlang!',
];

export default function FiberAnatomyLab({ compact = false }) {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState('explore'); // 'explore' | 'quiz'
  const [exploded, setExploded] = useState(false);
  const [selectedId, setSelectedId] = useState('core');

  const [matched, setMatched] = useState({});
  const [targetId, setTargetId] = useState(FIBER_LAYERS[0].id);
  const [feedback, setFeedback] = useState(null); // { type: 'ok' | 'err', msg }
  const [shakeChipId, setShakeChipId] = useState(null);

  const spring = useMemo(
    () => (reduced ? { duration: 0.14 } : { type: 'spring', duration: 0.48, bounce: 0.2 }),
    [reduced],
  );
  const fastEase = useMemo(() => [0.23, 1, 0.32, 1], []);

  const isQuiz = mode === 'quiz';
  const showExploded = isQuiz || exploded;
  const matchedCount = Object.keys(matched).length;
  const allSolved = matchedCount === FIBER_LAYERS.length;

  const selectedLayer = FIBER_LAYERS.find((l) => l.id === selectedId) || FIBER_LAYERS[4];
  const targetLayer = FIBER_LAYERS.find((l) => l.id === targetId) || FIBER_LAYERS[0];

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    setShakeChipId(null);
    if (nextMode === 'quiz') {
      setExploded(true);
      const firstOpen = FIBER_LAYERS.find((l) => !matched[l.id]);
      if (firstOpen) setTargetId(firstOpen.id);
    }
  };

  const resetQuiz = () => {
    setMatched({});
    setTargetId(FIBER_LAYERS[0].id);
    setFeedback(null);
    setShakeChipId(null);
  };

  const handleAnswer = (choiceId) => {
    if (allSolved || matched[choiceId]) return;
    const chosenLayer = FIBER_LAYERS.find((l) => l.id === choiceId);
    if (!chosenLayer || !targetLayer) return;

    if (choiceId === targetLayer.id) {
      const nextMatched = { ...matched, [targetLayer.id]: true };
      const praise = PRAISE_LINES[Object.keys(nextMatched).length - 1] || 'Tepat!';
      setMatched(nextMatched);
      setShakeChipId(null);
      setFeedback({
        type: 'ok',
        msg: `${praise} Lapisan ${targetLayer.order} ialah ${targetLayer.name}.`,
      });
      const nextOpen = FIBER_LAYERS.find((l) => !nextMatched[l.id]);
      if (nextOpen) setTargetId(nextOpen.id);
    } else {
      setShakeChipId(choiceId);
      setFeedback({
        type: 'err',
        msg: `Belum tepat (${chosenLayer.short}). Petunjuk untuk Lapisan ${targetLayer.order}: ${targetLayer.clue}`,
      });
      window.setTimeout(() => setShakeChipId((prev) => (prev === choiceId ? null : prev)), 420);
    }
  };

  const chips = useMemo(
    () => QUIZ_ORDER.map((id) => FIBER_LAYERS.find((l) => l.id === id)).filter(Boolean),
    [],
  );

  // Horizontal coordinates for exploded cutaway slices in viewBox="0 0 420 190"
  const slicePositions = [26, 98, 174, 248, 326];

  return (
    <div
      className={`esl-lab-root rounded-2xl border overflow-hidden relative shadow-xl ${compact ? 'p-4' : 'p-5'}`}
      style={{
        backgroundColor: '#0b1327',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        color: '#e2e8f0',
      }}
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 w-44 h-44 rounded-full blur-3xl opacity-30"
        style={{ backgroundColor: '#22d3ee' }}
        aria-hidden="true"
      />

      {/* Header + Mode Switch */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p
            className="text-[11px] uppercase tracking-[0.18em] font-black"
            style={{ color: '#67e8f9' }}
          >
            Anatomi Interaktif Kabel
          </p>
          <h3 className="text-lg sm:text-xl font-black mt-0.5" style={{ color: '#f8fafc' }}>
            Lapisan Gentian Optik
          </h3>
        </div>

        <div
          className="inline-flex rounded-xl p-1 border gap-1"
          style={{ backgroundColor: '#0f172a', borderColor: 'rgba(148, 163, 184, 0.25)' }}
          role="tablist"
          aria-label="Mod makmal gentian optik"
        >
          {[
            { id: 'explore', label: 'Teroka & Lerai', icon: Layers },
            { id: 'quiz', label: 'Uji: Namakan!', icon: HelpCircle },
          ].map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchMode(id)}
                className="relative inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg text-[11px] sm:text-xs font-extrabold cursor-pointer transition-colors"
                style={{ color: active ? '#0f172a' : '#cbd5e1' }}
              >
                {active && (
                  <motion.span
                    layoutId={compact ? 'fiber-mode-compact' : 'fiber-mode-main'}
                    transition={reduced ? { duration: 0.1 } : { type: 'spring', duration: 0.35, bounce: 0.18 }}
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: id === 'quiz' ? '#fbbf24' : '#38bdf8' }}
                  />
                )}
                <Icon size={13} className="relative z-10" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls bar */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2">
        {!isQuiz ? (
          <>
            <p className="text-xs" style={{ color: '#94a3b8' }}>
              Tekan mana-mana warna lapisan atau lerai untuk lihat struktur dalam.
            </p>
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.96 }}
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg border text-xs font-extrabold cursor-pointer transition-colors"
              style={{
                backgroundColor: exploded ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.9)',
                borderColor: exploded ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)',
                color: exploded ? '#e0f2fe' : '#e2e8f0',
              }}
            >
              {exploded ? <Minimize2 size={13} aria-hidden="true" /> : <Maximize2 size={13} aria-hidden="true" />}
              <span>{exploded ? 'Gabung Semula' : 'Lerai Lapisan'}</span>
            </motion.button>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-black"
              style={{
                backgroundColor: allSolved ? 'rgba(16, 185, 129, 0.2)' : 'rgba(251, 191, 36, 0.16)',
                borderColor: allSolved ? '#34d399' : '#fbbf24',
                color: allSolved ? '#a7f3d0' : '#fde68a',
              }}
            >
              {allSolved ? <CheckCircle size={13} aria-hidden="true" /> : <Target size={13} aria-hidden="true" />}
              <span>
                {allSolved ? 'Skor 5/5 Lengkap!' : `Pilih nama untuk Lapisan ${targetLayer.order} (${matchedCount}/5 tepat)`}
              </span>
            </span>
            <motion.button
              type="button"
              whileTap={reduced ? undefined : { scale: 0.96 }}
              onClick={resetQuiz}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg border text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                borderColor: 'rgba(148, 163, 184, 0.3)',
                color: '#cbd5e1',
              }}
            >
              <RotateCcw size={12} aria-hidden="true" />
              <span>Mula Semula</span>
            </motion.button>
          </div>
        )}
      </div>

      {/* Visual SVG Stage */}
      <div
        className="relative z-10 mt-3 rounded-xl border px-2 py-3 overflow-hidden"
        style={{
          backgroundColor: '#070d1c',
          borderColor: 'rgba(51, 65, 85, 0.85)',
        }}
      >
        <AnimatePresence mode="wait">
          {!showExploded ? (
            <motion.div
              key="concentric"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22, ease: fastEase }}
              className="flex items-center justify-center"
            >
              <svg
                viewBox="0 0 280 206"
                className="w-full max-w-[300px] h-auto"
                role="img"
                aria-label="Keratan rentas 5 lapisan gentian optik berwarna"
              >
                {FIBER_LAYERS.map((layer) => {
                  const active = selectedId === layer.id;
                  return (
                    <motion.g
                      key={layer.id}
                      onClick={() => setSelectedId(layer.id)}
                      style={{ cursor: 'pointer', transformOrigin: '140px 103px' }}
                      animate={reduced ? undefined : { scale: active ? 1.03 : 1 }}
                      transition={spring}
                    >
                      <circle
                        cx="140"
                        cy="103"
                        r={layer.radius}
                        fill={layer.color}
                        stroke={active ? '#ffffff' : layer.ringStroke}
                        strokeWidth={active ? 3.5 : 1.5}
                      />
                    </motion.g>
                  );
                })}
                <text
                  x="140"
                  y="107"
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="9"
                  fontWeight="900"
                  style={{ pointerEvents: 'none' }}
                >
                  CORE
                </text>
              </svg>
            </motion.div>
          ) : (
            <motion.div
              key="exploded"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: fastEase }}
              className="w-full"
            >
              <svg
                viewBox="0 0 420 186"
                className="w-full h-auto"
                role="img"
                aria-label="Gambar rajah lapisan gentian optik yang dilerai dari luar ke teras"
              >
                {/* Center axis line */}
                <line
                  x1="14"
                  y1="92"
                  x2="406"
                  y2="92"
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {FIBER_LAYERS.map((layer, idx) => {
                  const x = slicePositions[idx];
                  const y = 92 - layer.sliceH / 2;
                  const solved = Boolean(matched[layer.id]);
                  const active = isQuiz ? targetId === layer.id && !allSolved : selectedId === layer.id;
                  const isInteractive = !isQuiz || !solved;

                  return (
                    <motion.g
                      key={layer.id}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, x: (2 - idx) * 28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={spring}
                      onClick={() => {
                        if (isQuiz) {
                          if (!solved) setTargetId(layer.id);
                        } else {
                          setSelectedId(layer.id);
                        }
                      }}
                      style={{ cursor: isInteractive ? 'pointer' : 'default' }}
                    >
                      {/* Main telescopic cylinder slice */}
                      <rect
                        x={x}
                        y={y}
                        width={layer.sliceW}
                        height={layer.sliceH}
                        rx="9"
                        fill={layer.color}
                        stroke={
                          solved && isQuiz
                            ? '#34d399'
                            : active
                              ? '#ffffff'
                              : layer.ringStroke
                        }
                        strokeWidth={active || (solved && isQuiz) ? 3.2 : 1.4}
                      />
                      {/* 3D highlight rim */}
                      <rect
                        x={x + 4}
                        y={y + 6}
                        width={layer.sliceW - 8}
                        height={Math.max(8, layer.sliceH * 0.2)}
                        rx="4"
                        fill="rgba(255,255,255,0.22)"
                        style={{ pointerEvents: 'none' }}
                      />
                      {/* End-cap ellipse on right side */}
                      <ellipse
                        cx={x + layer.sliceW}
                        cy="92"
                        rx="6"
                        ry={layer.sliceH / 2 - 2}
                        fill={layer.fillDark}
                        stroke={layer.ringStroke}
                        strokeWidth="1"
                        style={{ pointerEvents: 'none' }}
                      />

                      {/* Callout number badge above each slice */}
                      <circle
                        cx={x + layer.sliceW / 2}
                        cy="18"
                        r="11"
                        fill={
                          solved && isQuiz
                            ? '#10b981'
                            : active
                              ? '#ffffff'
                              : layer.fillDark
                        }
                        stroke={active ? layer.color : layer.ringStroke}
                        strokeWidth="1.8"
                      />
                      <text
                        x={x + layer.sliceW / 2}
                        y="22"
                        textAnchor="middle"
                        fill={active && !(solved && isQuiz) ? '#0f172a' : '#f8fafc'}
                        fontSize="10"
                        fontWeight="900"
                        style={{ pointerEvents: 'none' }}
                      >
                        {solved && isQuiz ? 'OK' : layer.order}
                      </text>
                      {/* Connector stem */}
                      <line
                        x1={x + layer.sliceW / 2}
                        y1="29"
                        x2={x + layer.sliceW / 2}
                        y2={y}
                        stroke={active ? '#ffffff' : layer.ringStroke}
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                      />

                      {/* Label below slice */}
                      <text
                        x={x + layer.sliceW / 2}
                        y="174"
                        textAnchor="middle"
                        fill={
                          isQuiz
                            ? solved
                              ? '#6ee7b7'
                              : active
                                ? '#fde68a'
                                : '#94a3b8'
                            : active
                              ? '#f8fafc'
                              : '#cbd5e1'
                        }
                        fontSize="9.5"
                        fontWeight="800"
                        style={{ pointerEvents: 'none' }}
                      >
                        {isQuiz && !solved ? `Lapisan ${layer.order}?` : layer.short.split(' ')[0]}
                      </text>
                    </motion.g>
                  );
                })}
                <text x="16" y="185" fill="#64748b" fontSize="8" fontWeight="700">
                  LUAR
                </text>
                <text x="366" y="185" fill="#64748b" fontSize="8" fontWeight="700">
                  DALAM
                </text>
              </svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mode 1: Color-Swatched Legend + Active Layer Callout */}
      {!isQuiz ? (
        <div className="relative z-10 mt-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FIBER_LAYERS.map((layer) => {
              const Icon = layer.icon;
              const active = selectedId === layer.id;
              return (
                <motion.button
                  key={layer.id}
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.97 }}
                  onClick={() => setSelectedId(layer.id)}
                  aria-pressed={active}
                  className="text-left rounded-xl border px-3 py-2 flex items-center gap-2.5 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'rgba(30, 41, 59, 0.96)' : 'rgba(15, 23, 42, 0.72)',
                    borderColor: active ? layer.color : 'rgba(148, 163, 184, 0.22)',
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border"
                    style={{ backgroundColor: layer.color, borderColor: '#ffffff' }}
                    aria-hidden="true"
                  />
                  <Icon
                    size={14}
                    className="shrink-0"
                    style={{ color: layer.ringStroke }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-black leading-tight truncate" style={{ color: '#f1f5f9' }}>
                      {layer.order}. {layer.short}
                    </span>
                    <span className="block text-[10px] truncate" style={{ color: '#94a3b8' }}>
                      {layer.size}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedLayer.id}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: fastEase }}
              className="rounded-xl border p-3 flex items-start gap-2.5"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                borderColor: selectedLayer.color,
              }}
            >
              <span
                className="w-4 h-4 rounded-full shrink-0 mt-0.5 border border-white/80"
                style={{ backgroundColor: selectedLayer.color }}
                aria-hidden="true"
              />
              <div className="min-w-0 text-xs leading-relaxed">
                <p className="font-black" style={{ color: '#f8fafc' }}>
                  {selectedLayer.name}
                </p>
                <p style={{ color: '#cbd5e1' }}>{selectedLayer.role}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        /* Mode 2: Interactive Name-the-Layer Game */
        <div className="relative z-10 mt-3 space-y-3">
          {!allSolved ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {FIBER_LAYERS.map((layer) => {
                  const solved = Boolean(matched[layer.id]);
                  const active = targetId === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      disabled={solved}
                      onClick={() => setTargetId(layer.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer disabled:cursor-default"
                      style={{
                        backgroundColor: solved
                          ? 'rgba(16, 185, 129, 0.18)'
                          : active
                            ? 'rgba(251, 191, 36, 0.18)'
                            : 'rgba(15, 23, 42, 0.75)',
                        borderColor: solved
                          ? '#34d399'
                          : active
                            ? '#fbbf24'
                            : 'rgba(148, 163, 184, 0.28)',
                        color: solved ? '#a7f3d0' : active ? '#fef3c7' : '#cbd5e1',
                      }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/80"
                        style={{ backgroundColor: layer.color }}
                        aria-hidden="true"
                      />
                      <span>{solved ? `${layer.order}. ${layer.short}` : `Lapisan ${layer.order}`}</span>
                      {solved && <CheckCircle size={11} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border p-3" style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)', borderColor: 'rgba(251, 191, 36, 0.4)' }}>
                <p className="text-xs font-bold mb-2 flex items-center gap-1.5" style={{ color: '#fde68a' }}>
                  <span
                    className="w-3 h-3 rounded-full border border-white"
                    style={{ backgroundColor: targetLayer.color }}
                    aria-hidden="true"
                  />
                  <span>Namakan Lapisan {targetLayer.order} (ditanda warna ini):</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {chips.map((chip) => {
                    const used = Boolean(matched[chip.id]);
                    const isShaking = shakeChipId === chip.id;
                    return (
                      <motion.button
                        key={chip.id}
                        type="button"
                        disabled={used}
                        whileTap={reduced || used ? undefined : { scale: 0.96 }}
                        animate={
                          !reduced && isShaking
                            ? { x: [0, -7, 7, -4, 4, 0] }
                            : { x: 0 }
                        }
                        transition={{ duration: 0.32 }}
                        onClick={() => handleAnswer(chip.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-default transition-colors"
                        style={{
                          backgroundColor: used ? 'rgba(16, 185, 129, 0.14)' : '#1e293b',
                          borderColor: isShaking
                            ? '#fb7185'
                            : used
                              ? 'rgba(52, 211, 153, 0.45)'
                              : 'rgba(148, 163, 184, 0.4)',
                          color: used ? '#6ee7b7' : '#f1f5f9',
                        }}
                      >
                        {used && <CheckCircle size={12} aria-hidden="true" />}
                        <span>{chip.short}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={spring}
              className="relative rounded-xl border p-4 text-center overflow-hidden"
              style={{
                backgroundColor: 'rgba(6, 78, 59, 0.45)',
                borderColor: '#34d399',
              }}
            >
              {!reduced && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                  {CELEBRATION_DOTS.map((dot, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.9 }}
                      animate={{ opacity: 0, x: dot.x, y: dot.y, scale: 1.25 }}
                      transition={{ duration: 0.72, ease: fastEase, delay: idx * 0.025 }}
                      className="absolute w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: dot.color }}
                    />
                  ))}
                </div>
              )}
              <motion.div
                animate={reduced ? undefined : { scale: [0.92, 1.08, 1] }}
                transition={{ duration: 0.45, ease: fastEase }}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full mb-2"
                style={{ backgroundColor: 'rgba(52, 211, 153, 0.22)', color: '#6ee7b7' }}
              >
                <Award size={24} aria-hidden="true" />
              </motion.div>
              <p className="text-sm font-black" style={{ color: '#ecfdf5' }}>
                Cemerlang! Semua 5 lapisan gentian optik berjaya dinamakan.
              </p>
              <p className="text-xs mt-1" style={{ color: '#a7f3d0' }}>
                Dari luar ke dalam: Jacket, Kevlar, Buffer, Cladding, dan Core.
              </p>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {feedback && !allSolved && (
              <motion.div
                key={feedback.msg}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: fastEase }}
                className="rounded-lg border px-3 py-2 text-xs font-semibold flex items-start gap-2"
                style={{
                  backgroundColor:
                    feedback.type === 'ok' ? 'rgba(6, 78, 59, 0.42)' : 'rgba(120, 53, 15, 0.45)',
                  borderColor: feedback.type === 'ok' ? '#34d399' : '#fbbf24',
                  color: feedback.type === 'ok' ? '#d1fae5' : '#fef3c7',
                }}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#34d399' }} aria-hidden="true" />
                ) : (
                  <XCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#fbbf24' }} aria-hidden="true" />
                )}
                <span>{feedback.msg}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <p className="relative z-10 mt-3 text-[11px]" style={{ color: '#94a3b8' }}>
        Gentian optik <strong style={{ color: '#e2e8f0' }}>tidak</strong> membawa isyarat elektrik, sebaliknya membawa denyutan cahaya.
      </p>
    </div>
  );
}
