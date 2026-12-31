import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  Plug,
  Scissors,
  TrendingUp,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { PhotoLightbox } from './ModuleNoteKit';

const OTDR_EVENTS = [
  {
    id: 'connector',
    step: 1,
    km: '1.5 km',
    title: 'Penyambung (Connector)',
    shape: 'Puncak naik + turun ~0.4 dB',
    color: '#22d3ee',
    cx: 120,
    cy: 42,
    icon: Plug,
    photoKey: 'fiberpatch',
    photoTitle: 'Penyambung Kabel Fiber (Connector SC/LC)',
    desc: 'Nampak puncak tajam naik ke atas? Itu tanda cahaya melantun balik sedikit kerana ada celah udara halus di kepala penyambung (Pantulan Fresnel). Bacaan ini normal asalkan kehilangan kuasa tidak melebihi 0.5 dB.',
  },
  {
    id: 'splice',
    step: 2,
    km: '4.2 km',
    title: 'Fusion Splice (Cantuman Baik)',
    shape: 'Turun halus tanpa puncak (~0.08 dB)',
    color: '#34d399',
    cx: 266,
    cy: 72,
    icon: Zap,
    photoKey: 'splicing',
    photoTitle: 'Proses Fusion Splicing Arka Elektrik',
    desc: 'Cantuman arka elektrik mencairkan hujung kaca sampai bercantum rapat tanpa celah udara. Sebab itu graf cuma turun sedikit seperti anak tangga kecil tanpa puncak pantulan.',
  },
  {
    id: 'loss',
    step: 3,
    km: '6.8 km',
    title: 'Kerosakan / Bengkok Tajam (Loss Event)',
    shape: 'Jatuh mendadak (~2.8 dB)',
    color: '#fb7185',
    cx: 400,
    cy: 118,
    icon: AlertTriangle,
    photoKey: 'fiber2',
    photoTitle: 'Contoh Kerosakan & Kabel Gentian Terlipat',
    desc: 'Apabila kabel fiber terlipat tajam atau tersepit (macrobend), banyak cahaya terlepas keluar dan graf terus jatuh mengejut. OTDR tunjuk jarak tepat 6.8 km supaya juruteknik tahu lokasi sebenar kerosakan.',
  },
  {
    id: 'end',
    step: 4,
    km: '9.5 km',
    title: 'Hujung Fiber / Kabel Putus',
    shape: 'Puncak akhir + jatuh ke dasar hingar',
    color: '#c084fc',
    cx: 536,
    cy: 146,
    icon: Scissors,
    photoKey: 'splicer2',
    photoTitle: 'Titik Hujung Kabel / Semakan Putus Fiber',
    desc: 'Cahaya sudah sampai ke hujung kabel atau kabel putus sepenuhnya. Graf terus jatuh ke garisan paling bawah (aras bunyi latar / noise floor).',
  },
];

// Authentic OTDR trace path in viewBox="0 0 620 220"
// Plot area: x=48..590 (0..10 km), y=24..186 (0..-30 dB)
const TRACE_POINTS = [
  '48,50',
  '56,28',
  '62,52', // Launch peak / dead zone
  '118,62',
  '120,30', // Connector Fresnel spike
  '125,68', // Small ~0.4 dB loss
  '264,86',
  '268,91', // Clean fusion splice step (NO spike)
  '398,108',
  '404,142', // Macrobend / big loss event drop
  '534,158',
  '537,102', // End-of-fiber Fresnel peak
  '543,182', // Drop to noise floor
  '590,183',
].join(' ');

export default function OtdrTraceLab() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState('connector');
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const activeEvent = OTDR_EVENTS.find((ev) => ev.id === activeId) || OTDR_EVENTS[0];
  const fastEase = [0.23, 1, 0.32, 1];

  const conceptArtSrc = `${import.meta.env.BASE_URL}concept-art/otdr-vfl.jpg`;
  const eventPhotoSrc = `${import.meta.env.BASE_URL}topic-photos/${activeEvent.photoKey}.jpg`;

  return (
    <div
      className="esl-lab-root rounded-2xl border p-3.5 sm:p-5 shadow-xl space-y-4"
      style={{
        backgroundColor: '#0b1327',
        borderColor: 'rgba(56, 189, 248, 0.38)',
        color: '#e2e8f0',
      }}
    >
      {/* Title + Step Picker */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4
            className="font-bold text-lg sm:text-xl flex items-center gap-2"
            style={{ color: '#f8fafc', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}
          >
            <Activity size={20} style={{ color: '#38bdf8' }} aria-hidden="true" />
            <span>Cara Baca Trace OTDR (dB vs Jarak)</span>
          </h4>
          <p className="text-[13px] sm:text-sm mt-1" style={{ color: '#94a3b8' }}>
            Klik nombor <strong style={{ color: '#e2e8f0', fontWeight: 600 }}>1 hingga 4</strong> pada graf untuk lihat maksud bentuk garis serta gambar perkakasan sebenar.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih event OTDR">
          {OTDR_EVENTS.map((ev) => {
            const active = ev.id === activeId;
            return (
              <button
                key={ev.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(ev.id)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? ev.color : 'rgba(15, 23, 42, 0.85)',
                  borderColor: ev.color,
                  color: active ? '#0f172a' : '#e2e8f0',
                  fontFamily: 'var(--font-mono)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <span>{ev.step}.</span>
                <span className="hidden sm:inline">{ev.km}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Instrument SVG Graph */}
      <div
        className="rounded-xl border p-2.5 sm:p-4 overflow-x-auto"
        style={{ backgroundColor: '#070d1c', borderColor: 'rgba(148, 163, 184, 0.2)' }}
      >
        <svg
          viewBox="0 0 620 226"
          className="w-full min-w-[500px] h-auto block"
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          role="img"
          aria-label="Graf OTDR menunjukkan puncak connector, tangga fusion splice, kejatuhan loss event, dan hujung fiber"
        >
          {/* Grid lines */}
          {[
            { y: 24, label: '0 dB' },
            { y: 78, label: '-10 dB' },
            { y: 132, label: '-20 dB' },
            { y: 186, label: '-30 dB' },
          ].map((g) => (
            <g key={g.label}>
              <line x1="48" y1={g.y} x2="590" y2={g.y} stroke="rgba(148,163,184,0.18)" strokeDasharray="3 4" />
              <text x="42" y={g.y + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontWeight="700">
                {g.label}
              </text>
            </g>
          ))}
          {[
            { x: 48, label: '0 km' },
            { x: 156, label: '2 km' },
            { x: 265, label: '4 km' },
            { x: 373, label: '6 km' },
            { x: 482, label: '8 km' },
            { x: 590, label: '10 km' },
          ].map((g) => (
            <g key={g.label}>
              <line x1={g.x} y1="24" x2={g.x} y2="186" stroke="rgba(148,163,184,0.14)" strokeDasharray="3 4" />
              <text x={g.x} y="204" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700">
                {g.label}
              </text>
            </g>
          ))}

          {/* Axes titles */}
          <text x="319" y="220" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="600">
            Jarak Sepanjang Kabel Fiber (km)
          </text>
          <text x="48" y="14" textAnchor="start" fill="#cbd5e1" fontSize="9.5" fontWeight="600">
            Kuasa Isyarat (dB)
          </text>

          {/* Noise floor band */}
          <rect x="542" y="175" width="48" height="11" fill="rgba(192,132,252,0.14)" />
          <text x="566" y="170" textAnchor="middle" fill="#c084fc" fontSize="8.5" fontWeight="600">
            Noise floor
          </text>

          {/* Dead zone indicator */}
          <rect x="48" y="24" width="22" height="162" fill="rgba(251,191,36,0.08)" />
          <text x="52" y="177" fill="#fbbf24" fontSize="8.5" fontWeight="600">
            Dead Zone
          </text>

          {/* Main OTDR Trace Line */}
          <polyline
            points={TRACE_POINTS}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinejoin="round"
            style={{ filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.55))' }}
          />

          {/* Interactive Event Callouts */}
          {OTDR_EVENTS.map((ev) => {
            const active = ev.id === activeId;
            return (
              <g
                key={ev.id}
                onClick={() => setActiveId(ev.id)}
                style={{ cursor: 'pointer' }}
              >
                <line
                  x1={ev.cx}
                  y1={ev.cy}
                  x2={ev.cx}
                  y2={186}
                  stroke={ev.color}
                  strokeOpacity={active ? 0.85 : 0.25}
                  strokeWidth={active ? 1.8 : 1}
                  strokeDasharray="3 3"
                />
                <motion.circle
                  cx={ev.cx}
                  cy={ev.cy}
                  r={active ? 13 : 10.5}
                  fill={ev.color}
                  stroke="#ffffff"
                  strokeWidth={active ? 3 : 1.5}
                  animate={reduced ? undefined : { scale: active ? 1.08 : 1 }}
                  transition={{ duration: 0.2 }}
                  style={{ transformOrigin: `${ev.cx}px ${ev.cy}px` }}
                />
                <text
                  x={ev.cx}
                  y={ev.cy + 4}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="11"
                  fontWeight="900"
                  style={{ pointerEvents: 'none' }}
                >
                  {ev.step}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Event Explanation + Real Hardware Photos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeEvent.id}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
            transition={{ duration: 0.16, ease: fastEase }}
            className="rounded-xl border p-3.5 flex flex-col justify-between gap-2.5"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              borderColor: activeEvent.color,
            }}
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: activeEvent.color, color: '#0f172a' }}
                    aria-hidden="true"
                  >
                    <activeEvent.icon size={18} />
                  </span>
                  <div>
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: activeEvent.color, fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                    >
                      Titik #{activeEvent.step} · {activeEvent.km}
                    </p>
                    <h5
                      className="font-bold text-[15px] sm:text-base"
                      style={{ color: '#f8fafc', fontFamily: 'var(--font-display)' }}
                    >
                      {activeEvent.title}
                    </h5>
                  </div>
                </div>
              </div>

              <p
                className="inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-1 rounded-md border"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  borderColor: `${activeEvent.color}66`,
                  color: activeEvent.color,
                }}
              >
                Bentuk graf: {activeEvent.shape}
              </p>

              <p className="text-sm leading-relaxed" style={{ color: '#cbd5e1' }}>
                {activeEvent.desc}
              </p>
            </div>

            {/* Concept illustration preview */}
            <div
              className="rounded-lg border overflow-hidden relative group cursor-pointer"
              style={{ borderColor: 'rgba(148, 163, 184, 0.25)', backgroundColor: '#070d1c' }}
              onClick={() =>
                setZoomPhoto({
                  kind: 'art',
                  src: conceptArtSrc,
                  title: 'Ilustrasi Alat Ujian OTDR & VFL',
                  caption: 'OTDR menghantar denyut cahaya dan membaca graf jarak serta kehilangan isyarat (dB).',
                  credit: 'Ilustrasi Visual eSL-IKR',
                })
              }
            >
              <img
                src={conceptArtSrc}
                alt="Ilustrasi alat ujian OTDR dan VFL"
                className="w-full h-24 object-cover block opacity-90 group-hover:opacity-100 transition-opacity"
                loading="lazy"
              />
              <span
                className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold"
                style={{ backgroundColor: 'rgba(7, 13, 28, 0.85)', color: '#67e8f9' }}
              >
                Ilustrasi Alat OTDR &amp; VFL (Klik zum)
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Live Hardware Photo matching the selected event */}
        <figure
          className="rounded-xl border overflow-hidden flex flex-col justify-between relative group"
          style={{
            backgroundColor: '#0f172a',
            borderColor: 'rgba(148, 163, 184, 0.28)',
          }}
        >
          <div className="relative w-full h-44 sm:h-48 md:h-52 bg-slate-950 overflow-hidden shrink-0">
            <img
              key={activeEvent.photoKey}
              src={eventPhotoSrc}
              alt={activeEvent.photoTitle}
              className="w-full h-full object-cover block"
              loading="lazy"
            />
            <button
              type="button"
              onClick={() =>
                setZoomPhoto({
                  kind: 'photo',
                  src: eventPhotoSrc,
                  title: activeEvent.photoTitle,
                  caption: activeEvent.desc,
                  credit: 'Foto Perkakasan · Wikimedia Commons',
                })
              }
              aria-label={`Zum foto ${activeEvent.photoTitle}`}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'rgba(2, 6, 23, 0.82)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#f8fafc',
              }}
            >
              <ZoomIn size={12} aria-hidden="true" />
              <span>Zum</span>
            </button>
          </div>
          <figcaption className="px-3 py-2.5 border-t" style={{ borderColor: 'rgba(148, 163, 184, 0.2)' }}>
            <p className="text-[11px] font-semibold" style={{ color: activeEvent.color }}>
              Foto Sebenar · Titik #{activeEvent.step}
            </p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: '#f1f5f9' }}>
              {activeEvent.photoTitle}
            </p>
          </figcaption>
        </figure>
      </div>

      {/* 3-pill Cheat Sheet */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl border p-3 flex items-start gap-2.5" style={{ backgroundColor: '#0f172a', borderColor: 'rgba(148, 163, 184, 0.2)' }}>
          <ArrowDownRight size={17} className="shrink-0 mt-0.5" style={{ color: '#38bdf8' }} aria-hidden="true" />
          <div>
            <strong className="block font-semibold" style={{ color: '#f1f5f9' }}>Garis Turun Perlahan</strong>
            <span className="leading-relaxed" style={{ color: '#cbd5e1' }}>Normal. Makin jauh cahaya jalan dalam kabel, makin perlahan kuasanya berkurang (pengecilan dB/km).</span>
          </div>
        </div>
        <div className="rounded-xl border p-3 flex items-start gap-2.5" style={{ backgroundColor: '#0f172a', borderColor: 'rgba(148, 163, 184, 0.2)' }}>
          <TrendingUp size={17} className="shrink-0 mt-0.5" style={{ color: '#22d3ee' }} aria-hidden="true" />
          <div>
            <strong className="block font-semibold" style={{ color: '#f1f5f9' }}>Puncak Tajam Naik</strong>
            <span className="leading-relaxed" style={{ color: '#cbd5e1' }}>Cahaya melantun balik bila jumpa celah udara (penyambung SC/LC atau hujung kabel).</span>
          </div>
        </div>
        <div className="rounded-xl border p-3 flex items-start gap-2.5" style={{ backgroundColor: '#0f172a', borderColor: 'rgba(148, 163, 184, 0.2)' }}>
          <AlertTriangle size={17} className="shrink-0 mt-0.5" style={{ color: '#fb7185' }} aria-hidden="true" />
          <div>
            <strong className="block font-semibold" style={{ color: '#f1f5f9' }}>Tangga Jatuh Tanpa Puncak</strong>
            <span className="leading-relaxed" style={{ color: '#cbd5e1' }}>Titik cantuman fusion splice (jatuh sikit) atau kabel terlipat tajam (jatuh banyak).</span>
          </div>
        </div>
      </div>

      <PhotoLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
    </div>
  );
}
