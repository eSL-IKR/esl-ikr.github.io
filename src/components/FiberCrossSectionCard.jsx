import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Crosshair, Eye, Layers, Lightbulb, Shield, ShieldCheck } from 'lucide-react';

const LAYERS = [
  {
    key: 'core',
    order: 1,
    label: 'Core (Teras)',
    size: '9 / 50 um',
    c1: '#fef08a',
    c2: '#f59e0b',
    glow: 'rgba(250, 204, 21, 0.55)',
    border: '#fde047',
    radius: 26,
    icon: Lightbulb,
    role: 'Saluran kaca paling tengah (sehalus rambut) tempat cahaya laser atau LED bergerak membawa data internet.',
  },
  {
    key: 'cladding',
    order: 2,
    label: 'Cladding (Salutan)',
    size: '125 um',
    c1: '#22d3ee',
    c2: '#0284c7',
    glow: 'rgba(34, 211, 238, 0.5)',
    border: '#67e8f9',
    radius: 48,
    icon: Eye,
    role: 'Lapisan kaca yang membalut Core. Ia bertindak macam dinding cermin untuk pantulkan cahaya balik ke dalam Core supaya data tak bocor keluar (Pantulan Dalaman Menyeluruh / TIR).',
  },
  {
    key: 'coating',
    order: 3,
    label: 'Primary Coating',
    size: '250 um',
    c1: '#c084fc',
    c2: '#7e22ce',
    glow: 'rgba(192, 132, 252, 0.48)',
    border: '#d8b4fe',
    radius: 69,
    icon: Layers,
    role: 'Salutan plastik lembut di luar kaca untuk melindungi gentian daripada calar halus dan air lembap.',
  },
  {
    key: 'buffer',
    order: 4,
    label: 'Buffer / Penebat',
    size: '900 um',
    c1: '#fb923c',
    c2: '#c2410c',
    glow: 'rgba(251, 146, 60, 0.45)',
    border: '#fdba74',
    radius: 89,
    icon: Shield,
    role: 'Penebat kedua yang menyerap hentakan dan memudahkan juruteknik memegang kabel semasa pemasangan.',
  },
  {
    key: 'jacket',
    order: 5,
    label: 'Outer Jacket',
    size: '2 - 3 mm',
    c1: '#34d399',
    c2: '#0f766e',
    glow: 'rgba(52, 211, 153, 0.42)',
    border: '#6ee7b7',
    radius: 109,
    icon: ShieldCheck,
    role: 'Kulit luar paling keras yang melindungi kabel daripada hujan, panas, geseran dan tarikan.',
  },
];

export default function FiberCrossSectionCard() {
  const reduced = useReducedMotion();
  const [activeKey, setActiveKey] = useState('core');
  const activeLayer = LAYERS.find((l) => l.key === activeKey) || LAYERS[0];
  const fastEase = [0.23, 1, 0.32, 1];

  return (
    <div
      className="esl-lab-root rounded-2xl border p-5 md:p-7 shadow-xl relative overflow-hidden"
      style={{
        backgroundColor: '#0b1327',
        borderColor: 'rgba(56, 189, 248, 0.38)',
        color: '#e2e8f0',
      }}
    >
      <div
        className="pointer-events-none absolute -left-20 -bottom-20 w-56 h-56 rounded-full blur-3xl opacity-25"
        style={{ backgroundColor: activeLayer.c1 }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2 mb-5">
        <div>
          <h3
            className="font-bold text-lg sm:text-xl flex items-center gap-2.5"
            style={{ color: '#f8fafc', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}
          >
            <span
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: 'rgba(34, 211, 238, 0.14)',
                borderColor: 'rgba(103, 232, 249, 0.35)',
                color: '#22d3ee',
              }}
              aria-hidden="true"
            >
              <Crosshair size={18} />
            </span>
            <span>Rajah Potongan Rentas Kabel Fiber Optik</span>
          </h3>
          <p className="text-[13px] sm:text-sm mt-1" style={{ color: '#94a3b8' }}>
            Klik mana-mana cincin atau baris warna untuk teroka struktur dari dalam ke luar.
          </p>
        </div>
        <span
          className="px-2.5 py-1 rounded-full border text-xs font-semibold"
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            borderColor: activeLayer.border,
            color: activeLayer.c1,
            fontFamily: 'var(--font-mono)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          Aktif: {activeLayer.order}. {activeLayer.label.split(' ')[0]}
        </span>
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
        {/* Luminous Gradient SVG Cross-Section */}
        <div
          className="rounded-2xl border p-3 shrink-0 flex items-center justify-center"
          style={{
            backgroundColor: '#070d1c',
            borderColor: 'rgba(51, 65, 85, 0.8)',
          }}
        >
          <svg
            viewBox="0 0 260 260"
            className="w-56 h-56 sm:w-64 sm:h-64 block"
            role="img"
            aria-label="Rajah potongan rentas 5 lapisan gentian optik berwarna terang"
          >
            <defs>
              {LAYERS.map((layer) => (
                <radialGradient
                  key={layer.key}
                  id={`fcs-grad-${layer.key}`}
                  cx="38%"
                  cy="36%"
                  r="70%"
                >
                  <stop offset="0%" stopColor={layer.c1} />
                  <stop offset="100%" stopColor={layer.c2} />
                </radialGradient>
              ))}
            </defs>

            {/* Draw outside-in so inner circles sit cleanly on top */}
            {[...LAYERS].reverse().map((layer) => {
              const isActive = activeKey === layer.key;
              return (
                <motion.circle
                  key={layer.key}
                  cx="130"
                  cy="130"
                  r={layer.radius}
                  fill={`url(#fcs-grad-${layer.key})`}
                  stroke={isActive ? '#ffffff' : layer.border}
                  strokeWidth={isActive ? 3.4 : 1.2}
                  opacity={activeKey && !isActive ? 0.78 : 1}
                  style={{
                    cursor: 'pointer',
                    transformOrigin: '130px 130px',
                    filter: isActive ? `drop-shadow(0 0 10px ${layer.glow})` : 'none',
                  }}
                  animate={reduced ? undefined : { scale: isActive ? 1.025 : 1 }}
                  transition={reduced ? { duration: 0.1 } : { type: 'spring', duration: 0.35, bounce: 0.18 }}
                  onClick={() => setActiveKey(layer.key)}
                  onMouseEnter={() => setActiveKey(layer.key)}
                />
              );
            })}

            {/* Crisp center core text */}
            <text
              x="130"
              y="134"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="10"
              fontWeight="900"
              style={{ pointerEvents: 'none' }}
            >
              CORE
            </text>

            {/* Indicator ring dot on outer edge of active layer */}
            <circle
              cx={130 + activeLayer.radius * 0.707}
              cy={130 - activeLayer.radius * 0.707}
              r="4.5"
              fill="#ffffff"
              stroke={activeLayer.c2}
              strokeWidth="2"
              style={{ pointerEvents: 'none' }}
            />
          </svg>
        </div>

        {/* Interactive Legend + Active Role Callout */}
        <div className="flex-1 w-full space-y-2.5">
          {LAYERS.map((layer) => {
            const Icon = layer.icon;
            const isActive = activeKey === layer.key;
            return (
              <motion.button
                key={layer.key}
                type="button"
                whileTap={reduced ? undefined : { scale: 0.985 }}
                onClick={() => setActiveKey(layer.key)}
                onMouseEnter={() => setActiveKey(layer.key)}
                aria-pressed={isActive}
                className="w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center gap-3 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isActive ? 'rgba(30, 41, 59, 0.95)' : 'rgba(15, 23, 42, 0.72)',
                  borderColor: isActive ? layer.c1 : 'rgba(148, 163, 184, 0.22)',
                  boxShadow: isActive ? `0 0 16px -6px ${layer.glow}` : 'none',
                }}
              >
                <span
                  className="w-4 h-4 rounded-full shrink-0 border"
                  style={{
                    background: `linear-gradient(135deg, ${layer.c1}, ${layer.c2})`,
                    borderColor: '#ffffff',
                  }}
                  aria-hidden="true"
                />
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    color: layer.c1,
                  }}
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className="block text-sm font-semibold leading-tight"
                    style={{ color: '#f8fafc', fontFamily: 'var(--font-display)' }}
                  >
                    {layer.order}. {layer.label}
                  </span>
                </div>
                <span
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0"
                  style={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    color: layer.c1,
                    border: `1px solid ${layer.border}55`,
                    fontFamily: 'var(--font-mono)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {layer.size}
                </span>
              </motion.button>
            );
          })}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer.key}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
              transition={{ duration: 0.16, ease: fastEase }}
              className="mt-3 rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.92)',
                borderColor: activeLayer.c1,
                color: '#e2e8f0',
              }}
            >
              <strong style={{ color: activeLayer.c1 }}>
                {activeLayer.order}. {activeLayer.label} ({activeLayer.size}):
              </strong>{' '}
              {activeLayer.role}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
