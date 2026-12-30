import { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';

const EASE = [0.25, 1, 0.5, 1];

function masteryColor(pct) {
  if (pct >= 80) return '#34d399';
  if (pct >= 60) return '#38bdf8';
  if (pct >= 40) return '#fbbf24';
  return '#fb7185';
}

function ModulesBarChart({ semester, modules, onSelectModule }) {
  const [hovered, setHovered] = useState(null);
  const count = modules.length || 1;
  const w = 720;
  const h = 232;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 46;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const slotW = innerW / count;
  const barW = Math.min(26, Math.max(14, slotW * 0.28));
  const barGap = 5;

  const activeItem = hovered !== null ? modules[hovered] : null;
  const activeCx = hovered !== null ? padL + hovered * slotW + slotW / 2 : 0;

  return (
    <div className="relative">
      <div className="sms-chart-scroll">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full min-w-[460px] h-auto block"
          role="img"
          aria-label={`Graf penguasaan modul Semester ${semester}`}
        >
          {[0, 25, 50, 75, 100].map((v) => {
            const y = padT + innerH - (v / 100) * innerH;
            return (
              <g key={v}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="rgba(148,163,184,0.22)"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--sms-muted, #94a3b8)"
                >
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
            strokeOpacity="0.68"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {modules.map((mod, idx) => {
            const cx = padL + idx * slotW + slotW / 2;
            const readPct = Math.max(0, Math.min(100, mod.reading?.pct ?? 0));
            const readH = readPct > 0 ? Math.max(3, (readPct / 100) * innerH) : 0;
            const readX = cx - barW - barGap / 2;
            const readY = padT + innerH - readH;

            const hasMastery = mod.overallPct !== null && mod.overallPct !== undefined;
            const mastPct = hasMastery ? Math.max(0, Math.min(100, mod.overallPct)) : 0;
            const mastH = hasMastery ? Math.max(3, (mastPct / 100) * innerH) : 0;
            const mastX = cx + barGap / 2;
            const mastY = padT + innerH - mastH;
            const placeholderH = 26;

            const tooltip = hasMastery
              ? `${mod.code} (${mod.title}): Bacaan ${readPct}% · Penguasaan ${mastPct}% · ${mod.masteredCount}/${mod.topics.length} KP`
              : `${mod.code} (${mod.title}): Bacaan ${readPct}% · Penguasaan Belum Dinilai · ${mod.masteredCount}/${mod.topics.length} KP`;

            const handleActivate = () => {
              if (onSelectModule) onSelectModule(mod.code);
            };

            return (
              <g
                key={mod.code}
                className="sms-chart-bar-group"
                role={onSelectModule ? 'button' : undefined}
                tabIndex={onSelectModule ? 0 : undefined}
                aria-label={`Lihat analisis topik ${mod.code}`}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(idx)}
                onBlur={() => setHovered(null)}
                onClick={handleActivate}
                onKeyDown={(e) => {
                  if (onSelectModule && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleActivate();
                  }
                }}
              >
                <title>{tooltip}</title>
                <rect
                  x={padL + idx * slotW + 2}
                  y={padT - 4}
                  width={Math.max(10, slotW - 4)}
                  height={innerH + padB}
                  rx="6"
                  fill={hovered === idx ? 'rgba(139, 92, 246, 0.08)' : 'transparent'}
                />

                <rect
                  x={readX}
                  y={padT}
                  width={barW}
                  height={innerH}
                  rx="4"
                  fill="rgba(148,163,184,0.08)"
                />
                {readH > 0 && (
                  <motion.rect
                    x={readX}
                    y={readY}
                    width={barW}
                    height={readH}
                    rx="4"
                    fill="#7c3aed"
                    style={{ transformOrigin: `${readX + barW / 2}px ${padT + innerH}px` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.6, delay: idx * 0.05, ease: EASE }}
                  />
                )}
                <text
                  x={readX + barW / 2}
                  y={readH > 0 ? readY - 5 : padT + innerH - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="var(--sms-muted, #94a3b8)"
                >
                  {readPct}%
                </text>

                {hasMastery ? (
                  <>
                    <rect
                      x={mastX}
                      y={padT}
                      width={barW}
                      height={innerH}
                      rx="4"
                      fill="rgba(148,163,184,0.08)"
                    />
                    <motion.rect
                      x={mastX}
                      y={mastY}
                      width={barW}
                      height={mastH}
                      rx="4"
                      fill={masteryColor(mastPct)}
                      style={{ transformOrigin: `${mastX + barW / 2}px ${padT + innerH}px` }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.65, delay: 0.06 + idx * 0.05, ease: EASE }}
                    />
                    <text
                      x={mastX + barW / 2}
                      y={mastY - 5}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={masteryColor(mastPct)}
                    >
                      {mastPct}%
                    </text>
                  </>
                ) : (
                  <>
                    <rect
                      x={mastX}
                      y={padT + innerH - placeholderH}
                      width={barW}
                      height={placeholderH}
                      rx="4"
                      fill="none"
                      stroke="rgba(148,163,184,0.45)"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={mastX + barW / 2}
                      y={padT + innerH - placeholderH - 5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill="var(--sms-muted, #94a3b8)"
                    >
                      Belum
                    </text>
                  </>
                )}

                <text
                  x={cx}
                  y={padT + innerH + 18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="var(--sms-text, #e2e8f0)"
                >
                  {mod.code}
                </text>
                <text
                  x={cx}
                  y={padT + innerH + 33}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--sms-muted, #94a3b8)"
                >
                  {mod.masteredCount}/{mod.topics.length} KP
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeItem && (
        <div
          className="sms-reui-chart-tip hidden sm:block"
          style={{
            left: `${Math.min(82, Math.max(18, (activeCx / w) * 100))}%`,
            top: '22%',
          }}
        >
          <p className="text-xs font-bold text-[#67e8f9]">{activeItem.code}</p>
          <p className="text-xs text-[#f5f6ff]">
            Bacaan {activeItem.reading?.pct ?? 0}% · Penguasaan {activeItem.overallPct !== null ? `${activeItem.overallPct}%` : 'Belum Dinilai'}
          </p>
        </div>
      )}
    </div>
  );
}

function SemesterTrendChart({ semester, history }) {
  const [hovered, setHovered] = useState(null);
  const ordered = [...history].reverse().slice(-16);

  if (ordered.length === 0) {
    return (
      <div className="py-10 px-4 text-center space-y-1">
        <p className="text-sm font-bold">Belum ada rekod penilaian untuk Semester {semester}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Setiap kuiz atau ujian yang dihantar dalam Semester {semester} akan diplot secara automatik di sini.
        </p>
      </div>
    );
  }

  const w = 720;
  const h = 210;
  const padL = 44;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const stepX = ordered.length > 1 ? innerW / (ordered.length - 1) : 0;

  const pts = ordered.map((item, i) => ({
    x: padL + (ordered.length > 1 ? i * stepX : innerW / 2),
    y: padT + innerH - (item.pct / 100) * innerH,
    item,
  }));
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const activePt = hovered !== null ? pts[hovered] : null;

  return (
    <div className="relative">
      <div className="sms-chart-scroll">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full min-w-[400px] h-auto block"
          role="img"
          aria-label={`Graf trend penilaian Semester ${semester}`}
        >
          {[0, 25, 50, 75, 100].map((v) => {
            const y = padT + innerH - (v / 100) * innerH;
            return (
              <g key={v}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="rgba(148,163,184,0.22)"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--sms-muted, #94a3b8)"
                >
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
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />

          {pts.length > 1 && (
            <motion.path
              fill="none"
              stroke="#67e8f9"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              d={pathD}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, ease: EASE }}
            />
          )}

          {pts.map((p, idx) => (
            <g key={p.item.id || idx}>
              <motion.circle
                cx={p.x}
                cy={p.y}
                r={hovered === idx ? 7.5 : 5}
                fill="var(--sms-surface, #111a2e)"
                stroke="#67e8f9"
                strokeWidth="2.5"
                tabIndex={0}
                role="button"
                aria-label={`${p.item.moduleCode} ${p.item.kpCode || p.item.mode}: ${p.item.pct}%`}
                className="cursor-pointer outline-none"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.15 + idx * 0.04, type: 'spring', stiffness: 360, damping: 22 }}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(idx)}
                onBlur={() => setHovered(null)}
              >
                <title>{`${p.item.moduleCode} (${p.item.kpCode || p.item.mode}): ${p.item.pct}%`}</title>
              </motion.circle>
              <text
                x={p.x}
                y={h - 10}
                textAnchor="middle"
                fontSize="10"
                fill="var(--sms-muted, #94a3b8)"
              >
                #{idx + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {activePt && (
        <div
          className="sms-reui-chart-tip hidden sm:block"
          style={{
            left: `${Math.min(82, Math.max(18, (activePt.x / w) * 100))}%`,
            top: `${(activePt.y / h) * 100}%`,
          }}
        >
          <p className="text-xs font-extrabold text-[#67e8f9] sms-tabular">{activePt.item.pct}%</p>
          <p className="text-[11px] text-[#f5f6ff]">
            {activePt.item.moduleCode} · {activePt.item.kpCode || activePt.item.mode}
          </p>
        </div>
      )}
    </div>
  );
}

export default function SemesterMasteryChart({ semester, modules, history, onSelectModule }) {
  const [chartView, setChartView] = useState('modules');

  return (
    <MotionConfig reducedMotion="user">
      <div className="sms-chart-box space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {chartView === 'modules' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: '#7c3aed' }} aria-hidden="true" />
                  Bacaan (%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 rounded-sm" style={{ background: '#38bdf8' }} aria-hidden="true" />
                  Penguasaan (%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 border-t-2 border-dashed border-emerald-500" aria-hidden="true" />
                  Sasaran Mastered (80%)
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 border-t-2 border-sky-400" aria-hidden="true" />
                  Skor Percubaan Semester {semester}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block w-4 border-t-2 border-dashed border-emerald-500" aria-hidden="true" />
                  Sasaran Mastered (80%)
                </span>
              </>
            )}
          </div>

          <div className="sms-seg-group" role="group" aria-label="Pilih paparan graf Smart Mastery">
            <button
              type="button"
              aria-pressed={chartView === 'modules'}
              onClick={() => setChartView('modules')}
              className={`sms-seg-btn ${chartView === 'modules' ? 'is-active' : ''}`}
            >
              Penguasaan Modul
            </button>
            <button
              type="button"
              aria-pressed={chartView === 'trend'}
              onClick={() => setChartView('trend')}
              className={`sms-seg-btn ${chartView === 'trend' ? 'is-active' : ''}`}
            >
              Trend Penilaian
            </button>
          </div>
        </div>

        {chartView === 'modules' ? (
          <ModulesBarChart
            semester={semester}
            modules={modules}
            onSelectModule={onSelectModule}
          />
        ) : (
          <SemesterTrendChart semester={semester} history={history} />
        )}

        {chartView === 'modules' && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Klik mana-mana bar modul untuk terus membuka analisis topik KP di bawah.
          </p>
        )}
      </div>
    </MotionConfig>
  );
}
