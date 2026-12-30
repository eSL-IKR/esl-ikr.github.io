import { useEffect, useId, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';

const SMS_EASE = [0.25, 1, 0.5, 1];

const RING_COLOR = {
  emerald: '#34d399',
  cyan: '#38bdf8',
  violet: '#8b5cf6',
  amber: '#fbbf24',
  rose: '#fb7185',
  neutral: '#64748b',
};

export function AnimatedNumber({ value, suffix = '', className = '' }) {
  const safe = Number.isFinite(value) ? value : 0;
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    const controls = animate(mv, safe, { duration: 0.95, ease: SMS_EASE });
    return () => controls.stop();
  }, [mv, safe]);

  return <motion.span className={`sms-tabular ${className}`}>{rounded}</motion.span>;
}

export function AnimatedMasteryRing({ pct, tone = 'cyan', size = 164 }) {
  const hasScore = pct !== null && pct !== undefined && Number.isFinite(pct);
  const clamped = hasScore ? Math.max(0, Math.min(100, Math.round(pct))) : 0;
  const stroke = RING_COLOR[tone] || RING_COLOR.cyan;
  const angle = (clamped / 100) * 360;
  const r = 74;

  return (
    <div
      className="relative shrink-0 flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={hasScore ? `Penguasaan keseluruhan ${clamped} peratus` : 'Penguasaan belum dinilai'}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle cx="100" cy="100" r="52" fill="none" stroke="rgba(139, 92, 246, 0.22)" strokeWidth="1" />
        <circle cx="100" cy="100" r="32" fill="none" stroke="rgba(103, 232, 249, 0.16)" strokeWidth="1" />
        <circle cx="100" cy="100" r={r} fill="none" stroke="#202744" strokeWidth="14" />
        {hasScore && (
          <motion.circle
            cx="100"
            cy="100"
            r={r}
            fill="none"
            stroke={stroke}
            strokeWidth="14"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamped / 100 }}
            transition={{ duration: 1.05, ease: SMS_EASE }}
          />
        )}
      </svg>

      {hasScore && clamped > 0 && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          initial={{ rotate: 0 }}
          animate={{ rotate: angle }}
          transition={{ duration: 1.05, ease: SMS_EASE }}
        >
          <span
            className="absolute left-1/2 top-[13%] -translate-x-1/2 -translate-y-1/2 block rounded-full border-2 border-[#10162c]"
            style={{ width: 13, height: 13, background: '#67e8f9' }}
          />
        </motion.div>
      )}

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
        {hasScore ? (
          <>
            <span className="text-[36px] font-extrabold leading-none tracking-tight">
              <AnimatedNumber value={clamped} suffix="%" />
            </span>
            <span className="text-xs font-semibold sms-muted mt-1.5">Penguasaan</span>
          </>
        ) : (
          <>
            <span className="text-3xl font-extrabold leading-none sms-muted">-</span>
            <span className="text-xs font-semibold sms-muted mt-1.5 leading-tight">Belum Dinilai</span>
          </>
        )}
      </div>
    </div>
  );
}

export function InteractiveProgressChart({ history = [], compact = false }) {
  const gradId = useId();
  const [activeIdx, setActiveIdx] = useState(null);
  const ordered = [...history].reverse().slice(compact ? -10 : -16);

  if (ordered.length === 0) {
    return (
      <div className="sms-subtle p-6 text-center space-y-1.5">
        <p className="text-base font-semibold">Tiada rekod penilaian lagi</p>
        <p className="text-sm sms-muted">
          Graf akan terbentuk secara automatik daripada keputusan ujian sebenar anda.
        </p>
      </div>
    );
  }

  const w = 720;
  const h = compact ? 185 : 240;
  const padL = 48;
  const padR = 22;
  const padT = 20;
  const padB = compact ? 30 : 38;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const stepX = ordered.length > 1 ? innerW / (ordered.length - 1) : 0;

  const pts = ordered.map((item, i) => ({
    x: padL + (ordered.length > 1 ? i * stepX : innerW / 2),
    y: padT + innerH - (Math.max(0, Math.min(100, item.pct)) / 100) * innerH,
    item,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = pts.length > 1
    ? `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(padT + innerH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + innerH).toFixed(1)} Z`
    : '';
  const activePt = activeIdx !== null ? pts[activeIdx] : null;

  return (
    <div className="relative w-full">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className={`w-full h-auto block ${compact ? 'min-w-[340px]' : 'min-w-[440px]'}`}
          role="img"
          aria-label={`Graf trend skor penilaian, ${pts.length} percubaan`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 25, 50, 75, 100].map((v) => {
            const y = padT + innerH - (v / 100) * innerH;
            return (
              <g key={v}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="rgba(148,163,184,0.18)"
                  strokeWidth="1"
                />
                <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="12" fill="#9aa5c0">
                  {v}%
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={padT + innerH * 0.2}
            x2={w - padR}
            y2={padT + innerH * 0.2}
            stroke="#34d399"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text
            x={w - padR}
            y={padT + innerH * 0.2 - 6}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill="#34d399"
          >
            Sasaran 80%
          </text>

          {pts.length > 1 && (
            <>
              <motion.path
                d={areaPath}
                fill={`url(#${gradId})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.65, delay: 0.35 }}
              />
              <motion.path
                d={linePath}
                fill="none"
                stroke="#67e8f9"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: SMS_EASE }}
              />
            </>
          )}

          {pts.map((p, idx) => {
            const isLast = idx === pts.length - 1;
            const isSelected = activeIdx === idx;
            return (
              <g key={p.item.id || idx}>
                <text
                  x={p.x}
                  y={h - 10}
                  textAnchor="middle"
                  fontSize={compact ? '11' : '12'}
                  fill="#9aa5c0"
                >
                  #{idx + 1}
                </text>
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 8 : 5.5}
                  fill="#0b1224"
                  stroke={isLast ? '#a78bfa' : '#67e8f9'}
                  strokeWidth="2.6"
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.item.moduleCode} ${p.item.kpCode || p.item.mode}: ${p.item.pct}%`}
                  className="cursor-pointer outline-none"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.18 + idx * 0.05, type: 'spring', stiffness: 360, damping: 22 }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                  onClick={() => setActiveIdx(idx)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {activePt && (
        <div
          className="sms-reui-chart-tip"
          style={{
            left: `${Math.min(84, Math.max(16, (activePt.x / w) * 100))}%`,
            top: `${(activePt.y / h) * 100}%`,
          }}
        >
          <p className="text-sm font-extrabold sms-tabular text-[#67e8f9]">{activePt.item.pct}%</p>
          <p className="text-xs font-semibold">
            {activePt.item.moduleCode} · {activePt.item.kpCode || activePt.item.mode}
          </p>
          {activePt.item.timestamp && (
            <p className="text-[11px] sms-muted">
              {new Date(activePt.item.timestamp).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short' })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
