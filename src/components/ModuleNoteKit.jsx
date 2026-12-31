import { createElement, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CheckCircle,
  Download,
  ExternalLink,
  FileText,
  ImageOff,
  X,
  ZoomIn,
} from 'lucide-react';
import { photoModules, photoSources } from '../module-photo-data.js';
import { getJtmPdf } from '../data/jtmPdfLinks.js';
import ConceptArtworkSvg, { SVG_ART_KEYS } from './ConceptArtworkSvg.jsx';

const ICON_TONE = {
  blue: 'bg-blue-100 text-blue-600',
  cyan: 'bg-cyan-100 text-cyan-700',
  emerald: 'bg-emerald-100 text-emerald-600',
  teal: 'bg-teal-100 text-teal-700',
  indigo: 'bg-indigo-100 text-indigo-600',
  violet: 'bg-violet-100 text-violet-600',
  purple: 'bg-purple-100 text-purple-600',
  amber: 'bg-amber-100 text-amber-700',
  orange: 'bg-orange-100 text-orange-600',
  rose: 'bg-rose-100 text-rose-600',
};

const ICON_SOLID = {
  blue: 'bg-blue-600 text-white',
  cyan: 'bg-cyan-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  teal: 'bg-teal-600 text-white',
  indigo: 'bg-indigo-600 text-white',
  violet: 'bg-violet-600 text-white',
  purple: 'bg-purple-600 text-white',
  amber: 'bg-amber-600 text-white',
  orange: 'bg-orange-600 text-white',
  rose: 'bg-rose-600 text-white',
};

const BORDER_TONE = {
  blue: 'border-blue-200 hover:border-blue-400',
  cyan: 'border-cyan-200 hover:border-cyan-400',
  emerald: 'border-emerald-200 hover:border-emerald-400',
  teal: 'border-teal-200 hover:border-teal-400',
  indigo: 'border-indigo-200 hover:border-indigo-400',
  violet: 'border-violet-200 hover:border-violet-400',
  purple: 'border-purple-200 hover:border-purple-400',
  amber: 'border-amber-200 hover:border-amber-400',
  orange: 'border-orange-200 hover:border-orange-400',
  rose: 'border-rose-200 hover:border-rose-400',
};

const RIBBON_TONE = {
  blue: 'bg-blue-600 text-white',
  cyan: 'bg-cyan-700 text-white',
  emerald: 'bg-emerald-600 text-white',
  teal: 'bg-teal-700 text-white',
  indigo: 'bg-indigo-600 text-white',
  violet: 'bg-violet-600 text-white',
  purple: 'bg-purple-600 text-white',
  amber: 'bg-amber-600 text-white',
  orange: 'bg-orange-600 text-white',
  rose: 'bg-rose-600 text-white',
};

const TAG_TONE = {
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  cyan: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  violet: 'bg-violet-50 text-violet-700 border-violet-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  orange: 'bg-orange-50 text-orange-700 border-orange-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

function resolveVisualMedia({ art, photoKey }) {
  if (art && SVG_ART_KEYS.has(art)) {
    return {
      key: art,
      kind: 'svg-art',
      src: null,
      remoteSrc: null,
      subject: 'Ilustrasi konsep teknikal',
      sourcePage: null,
      credit: 'Ilustrasi Vektor eSL-IKR',
    };
  }
  if (art) {
    return {
      key: art,
      kind: 'art',
      src: `${import.meta.env.BASE_URL}concept-art/${art}.jpg`,
      remoteSrc: null,
      subject: 'Ilustrasi konsep teknikal',
      sourcePage: null,
      credit: 'Ilustrasi Visual eSL-IKR',
    };
  }
  if (!photoKey) return null;
  const entry = photoSources[photoKey];
  if (!entry) return null;
  if (entry.conceptArt) {
    return {
      key: entry.conceptArt,
      kind: 'art',
      src: `${import.meta.env.BASE_URL}concept-art/${entry.conceptArt}.jpg`,
      remoteSrc: null,
      subject: entry.subject,
      sourcePage: null,
      credit: 'Ilustrasi Visual eSL-IKR',
    };
  }
  const slug = encodeURIComponent(entry.filename.replace(/ /g, '_'));
  return {
    key: photoKey,
    kind: 'photo',
    src: `${import.meta.env.BASE_URL}topic-photos/${photoKey}.jpg`,
    remoteSrc: `https://commons.wikimedia.org/wiki/Special:FilePath/${slug}?width=960`,
    subject: entry.subject,
    sourcePage: `https://commons.wikimedia.org/wiki/File:${slug}`,
    credit: 'Foto Perkakasan · Wikimedia Commons',
  };
}

export function PhotoLightbox({ photo, onClose }) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!photo) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photo, onClose]);

  const fastEase = [0.23, 1, 0.32, 1];

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: fastEase }}
          className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Paparan besar: ${photo.title || photo.subject}`}
          onClick={onClose}
        >
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: fastEase }}
            className="w-full max-w-3xl rounded-2xl border border-slate-700 bg-[#0d152a] text-slate-100 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-700/80">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {photo.kind === 'art' || photo.kind === 'svg-art' ? 'Ilustrasi Visual Konsep' : 'Foto Perkakasan Sebenar'}
                </p>
                <h4 className="text-sm sm:text-base font-black text-white truncate">{photo.title || photo.subject}</h4>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup paparan foto"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-100 cursor-pointer shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[65vh] overflow-hidden p-3">
              {photo.kind === 'svg-art' ? (
                <div className="w-full max-w-2xl aspect-[16/9] rounded-lg overflow-hidden">
                  <ConceptArtworkSvg artKey={photo.key} className="w-full h-full block" />
                </div>
              ) : (
                <img
                  src={photo.src}
                  alt={photo.subject || photo.title}
                  className="max-h-[60vh] w-auto max-w-full object-contain rounded-lg"
                />
              )}
            </div>
            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 border-t border-slate-700/80">
              <span>{photo.caption || photo.subject}{photo.credit ? ` · ${photo.credit}` : ''}</span>
              {photo.sourcePage && (
                <a
                  href={photo.sourcePage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-cyan-300 hover:underline"
                >
                  <span>Lihat sumber asal</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PointPhotoHeader({ art, photoKey, title, caption, badgeIcon, tone = 'cyan', onZoom }) {
  const [stage, setStage] = useState('local'); // local | remote | failed
  const media = resolveVisualMedia({ art, photoKey });
  if (!media || (media.kind !== 'svg-art' && stage === 'failed')) return null;

  const currentSrc = stage === 'local' || !media.remoteSrc ? media.src : media.remoteSrc;

  return (
    <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#0b1224] group">
      {media.kind === 'svg-art' ? (
        <ConceptArtworkSvg artKey={media.key} className="w-full h-full block transition-transform duration-300 group-hover:scale-[1.03]" />
      ) : (
        <img
          src={currentSrc}
          alt={`${media.kind === 'art' ? 'Ilustrasi konsep' : media.subject}: ${title}`}
          width={640}
          height={360}
          loading="lazy"
          referrerPolicy={stage === 'remote' ? 'no-referrer' : undefined}
          onError={() => setStage((s) => (s === 'local' && media.remoteSrc ? 'remote' : 'failed'))}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
      <button
        type="button"
        onClick={() => onZoom?.({ ...media, src: currentSrc, title, caption })}
        aria-label={`Zum visual ${title}`}
        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-white/25 text-white text-[11px] font-bold backdrop-blur-sm cursor-pointer transition-colors"
      >
        <ZoomIn size={12} aria-hidden="true" />
        <span>Zum</span>
      </button>
      {badgeIcon && (
        <span
          className={`absolute ${media.kind === 'svg-art' ? 'top-2.5 left-3 w-8 h-8' : 'bottom-2.5 left-3 w-10 h-10'} rounded-xl inline-flex items-center justify-center shadow-lg border border-white/25 ${ICON_SOLID[tone] || ICON_SOLID.cyan}`}
          aria-hidden="true"
        >
          {createElement(badgeIcon, { size: media.kind === 'svg-art' ? 16 : 20 })}
        </span>
      )}
    </div>
  );
}

export function SectionBanner({ title, subtitle, icon, tone = 'blue' }) {
  return (
    <div className="text-center mb-5">
      <h3 className="font-black text-slate-900 text-xl md:text-2xl flex items-center justify-center gap-2.5 flex-wrap text-balance">
        {icon && (
          <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 ${ICON_TONE[tone] || ICON_TONE.blue}`}>
            {createElement(icon, { size: 20, 'aria-hidden': 'true' })}
          </span>
        )}
        <span>{title}</span>
      </h3>
      {subtitle && <p className="text-slate-600 text-xs sm:text-sm mt-2 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>}
    </div>
  );
}

export function ConceptCardGrid({ items = [] }) {
  const [zoomPhoto, setZoomPhoto] = useState(null);
  if (!items.length) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((item) => {
          const tone = item.tone || 'blue';
          const hasVisual = Boolean(resolveVisualMedia(item));
          return (
            <article
              key={item.title}
              className={`rounded-2xl border bg-white overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col ${BORDER_TONE[tone] || BORDER_TONE.blue}`}
            >
              {hasVisual ? (
                <PointPhotoHeader
                  art={item.art}
                  photoKey={item.photoKey}
                  title={item.title}
                  caption={item.desc}
                  badgeIcon={item.icon}
                  tone={tone}
                  onZoom={setZoomPhoto}
                />
              ) : (
                <div className="pt-5 flex justify-center">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${ICON_TONE[tone] || ICON_TONE.blue}`}>
                    {createElement(item.icon, { size: 26, 'aria-hidden': 'true' })}
                  </div>
                </div>
              )}

              <div className="p-4 sm:p-5 flex flex-col flex-1 gap-2">
                <div>
                  <h4 className="font-black text-slate-900 text-base leading-snug">{item.title}</h4>
                  {item.sub && (
                    <p className="text-[11px] text-slate-500 font-bold mt-0.5 uppercase tracking-wide">{item.sub}</p>
                  )}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">{item.desc}</p>
                {item.tag && (
                  <span className={`mt-1 self-start inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-md border ${TAG_TONE[tone] || TAG_TONE.blue}`}>
                    {item.tag}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <PhotoLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
    </>
  );
}

export function CompareCardGrid({ items = [] }) {
  const [zoomPhoto, setZoomPhoto] = useState(null);
  if (!items.length) return null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((item) => {
          const tone = item.tone || 'blue';
          const hasVisual = Boolean(resolveVisualMedia(item));
          return (
            <article
              key={item.title}
              className={`bg-white rounded-2xl border-2 relative overflow-hidden transition-all shadow-sm flex flex-col ${BORDER_TONE[tone] || BORDER_TONE.blue}`}
            >
              {hasVisual && (
                <PointPhotoHeader
                  art={item.art}
                  photoKey={item.photoKey}
                  title={item.title}
                  caption={item.sub}
                  badgeIcon={item.icon}
                  tone={tone}
                  onZoom={setZoomPhoto}
                />
              )}
              {item.badge && (
                <div className={`absolute top-2.5 left-2.5 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${RIBBON_TONE[tone] || RIBBON_TONE.blue}`}>
                  {item.badge}
                </div>
              )}
              <div className="p-5 flex-1">
                <div className="flex items-center gap-3 mb-3.5">
                  {!hasVisual && (
                    <div className={`p-2.5 rounded-xl shrink-0 ${ICON_TONE[tone] || ICON_TONE.blue}`}>
                      {createElement(item.icon, { size: 24, 'aria-hidden': 'true' })}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-black text-lg text-slate-900 leading-tight">{item.title}</h4>
                    {item.sub && (
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide mt-0.5">{item.sub}</p>
                    )}
                  </div>
                </div>
                <ul className="space-y-2.5">
                  {(item.points || []).map((pt, i) => {
                    const warn = typeof pt === 'object' && pt.warn;
                    const text = typeof pt === 'string' ? pt : pt.text;
                    return (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                        {warn ? (
                          <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <CheckCircle size={16} className="text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span>{text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
      <PhotoLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
    </>
  );
}

export function StepFlowGrid({ steps = [], tone = 'emerald' }) {
  const [zoomPhoto, setZoomPhoto] = useState(null);
  if (!steps.length) return null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3">
        {steps.map((step, i) => {
          const hasVisual = Boolean(resolveVisualMedia(step));
          return (
            <article
              key={step.title}
              className={`bg-white rounded-2xl border border-slate-200 shadow-sm relative hover:shadow-md transition-all flex flex-col ${BORDER_TONE[tone] || BORDER_TONE.emerald}`}
            >
              <div className={`absolute -top-3.5 left-3 z-10 w-8 h-8 rounded-full flex items-center justify-center font-black text-xs border-2 border-white shadow-md ${RIBBON_TONE[tone] || RIBBON_TONE.emerald}`}>
                {i + 1}
              </div>
              {hasVisual ? (
                <div className="rounded-t-2xl overflow-hidden">
                  <PointPhotoHeader
                    art={step.art}
                    photoKey={step.photoKey}
                    title={`Langkah ${i + 1}: ${step.title}`}
                    caption={step.desc}
                    badgeIcon={step.icon}
                    tone={tone}
                    onZoom={setZoomPhoto}
                  />
                </div>
              ) : (
                <div className="pt-7 flex justify-center">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${ICON_TONE[tone] || ICON_TONE.emerald}`}>
                    {createElement(step.icon, { size: 22, 'aria-hidden': 'true' })}
                  </div>
                </div>
              )}
              <div className="p-4 flex-1">
                <h4 className="font-bold text-slate-900 text-sm mb-1 leading-snug">{step.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            </article>
          );
        })}
      </div>
      <PhotoLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
    </>
  );
}

export function ModulePhotoStripGrid({ moduleCode, activeIdx = 0 }) {
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const keys = photoModules[moduleCode] || [];
  if (!keys.length) return null;

  const uniqueKeys = Array.from(new Set(keys));
  const picked = [];
  const count = Math.min(4, uniqueKeys.length);
  for (let i = 0; i < count; i += 1) {
    picked.push(uniqueKeys[(activeIdx + i) % uniqueKeys.length]);
  }

  return (
    <div className="pt-4 border-t border-slate-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Camera size={14} className="text-cyan-600" aria-hidden="true" />
          <span>Galeri Foto Perkakasan {moduleCode}</span>
        </p>
        <span className="text-[11px] font-semibold text-slate-400">Klik butang Zum untuk lihat gambar besar</span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {picked.map((k) => {
          const info = resolveVisualMedia({ photoKey: k });
          if (!info) return null;
          return (
            <figure key={k} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <PointPhotoHeader
                photoKey={k}
                title={info.subject}
                caption={`Foto rujukan topik bagi modul ${moduleCode}`}
                onZoom={setZoomPhoto}
              />
              <figcaption className="px-2.5 py-2 text-[11px] font-bold text-slate-700 leading-snug line-clamp-2">
                {info.subject}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <PhotoLightbox photo={zoomPhoto} onClose={() => setZoomPhoto(null)} />
    </div>
  );
}

export function TopicPhotoStrip({ moduleCode, sectionIdx = 0, topicTitle = '', topicDesc = '' }) {
  const [stage, setStage] = useState('local'); // local | remote | failed
  const keys = photoModules[moduleCode] || [];
  if (!keys.length) return null;
  const key = keys[sectionIdx % keys.length];
  const entry = photoSources[key];
  if (!entry) return null;

  const slug = encodeURIComponent(entry.filename.replace(/ /g, '_'));
  const localSrc = `${import.meta.env.BASE_URL}topic-photos/${key}.jpg`;
  const remoteSrc = `https://commons.wikimedia.org/wiki/Special:FilePath/${slug}?width=960`;
  const page = `https://commons.wikimedia.org/wiki/File:${slug}`;
  const currentSrc = stage === 'local' ? localSrc : remoteSrc;

  return (
    <figure className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-[240px_1fr]">
      <div className="relative bg-slate-900 min-h-[160px] flex items-center justify-center overflow-hidden">
        {stage === 'failed' ? (
          <div className="p-4 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
            <ImageOff size={24} aria-hidden="true" />
            <span>Gambar tidak dapat dimuat buat masa ini.</span>
          </div>
        ) : (
          <img
            src={currentSrc}
            alt={`${entry.subject}: foto rujukan bagi ${topicTitle || moduleCode}`}
            loading="lazy"
            width={240}
            height={170}
            referrerPolicy={stage === 'remote' ? 'no-referrer' : undefined}
            onError={() => setStage((s) => (s === 'local' ? 'remote' : 'failed'))}
            className="w-full h-full max-h-[210px] object-cover"
          />
        )}
      </div>
      <figcaption className="p-4 md:p-5 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-700">
            <Camera size={13} aria-hidden="true" /> Foto Rujukan Topik
          </span>
          <h4 className="font-black text-slate-900 text-base">{entry.subject}</h4>
          <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
            {topicDesc || `Rujukan visual berkaitan ${topicTitle || moduleCode} bagi membantu gambaran sebenar perkakasan atau persekitaran kerja.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500">
            {stage === 'local'
              ? 'Foto rujukan (tersedia luar talian) · Sumber: Wikimedia Commons'
              : 'Sumber: Wikimedia Commons (rujukan internet)'}
          </span>
          <a
            href={page}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
          >
            <span>Lihat sumber</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </figcaption>
    </figure>
  );
}

export function JtmPdfDownloadCard({ moduleCode, onPreview, compact = false }) {
  const pdf = getJtmPdf(moduleCode);
  if (!pdf) return null;

  return (
    <section
      className={`rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#0e1b35] via-[#111e3a] to-[#171636] text-slate-100 shadow-lg ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
      aria-label={`Muat turun PDF rasmi ${pdf.code}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 inline-flex items-center justify-center shrink-0">
            <FileText size={21} aria-hidden="true" />
          </span>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-black uppercase tracking-widest text-cyan-300">
              Rujukan Rasmi JTM · SIKR03
            </p>
            <h3 className={`font-black text-white leading-snug ${compact ? 'text-base' : 'text-lg'}`}>
              Masih kurang jelas atau mahu rujukan penuh?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              Muat turun Kertas Penerangan rasmi JTM (PDF) untuk penerangan lengkap, rajah asal dan latihan tambahan modul <strong>{pdf.code}</strong> ({pdf.title}).
            </p>
            <p className="text-[11px] text-slate-400 truncate">Fail: {pdf.file}</p>
          </div>
        </div>

        <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
          <a
            href={pdf.downloadUrl}
            download={pdf.file}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors shadow-sm"
          >
            <Download size={16} aria-hidden="true" />
            <span>Muat Turun Nota PDF Penuh</span>
          </a>
          <div className="flex flex-wrap gap-2">
            {onPreview && (
              <button
                type="button"
                onClick={onPreview}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-800/70 hover:bg-slate-700 text-slate-100 font-bold text-xs transition-colors cursor-pointer"
              >
                <FileText size={14} aria-hidden="true" />
                <span>Pratonton PDF</span>
              </button>
            )}
            <a
              href={pdf.viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-800/50 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>Google Drive</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JtmPdfDrawer({ moduleCode, onClose }) {
  const pdf = getJtmPdf(moduleCode);
  if (!pdf) return null;

  return (
    <section
      className="rounded-2xl border border-indigo-200 bg-white overflow-hidden shadow-sm"
      aria-label={`PDF Rasmi JTM ${pdf.code}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 inline-flex items-center justify-center shrink-0">
            <FileText size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black text-indigo-700 uppercase tracking-wide">Kertas Penerangan Rasmi JTM</p>
            <p className="text-sm font-bold text-slate-800 truncate">{pdf.file}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={pdf.downloadUrl}
            download={pdf.file}
            target="_blank"
            rel="noopener noreferrer"
            className="sms-btn sms-btn-good text-xs !min-h-[38px] !px-3"
          >
            <Download size={14} aria-hidden="true" />
            <span>Muat Turun Terus (PDF)</span>
          </a>
          <a
            href={pdf.viewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sms-btn sms-btn-primary text-xs !min-h-[38px] !px-3"
          >
            <ExternalLink size={14} aria-hidden="true" />
            <span>Buka di Google Drive</span>
          </a>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratonton PDF"
              className="sms-btn sms-btn-secondary text-xs !min-h-[38px] !px-2.5"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="bg-slate-900">
        <iframe
          src={pdf.previewUrl}
          title={`Pratonton PDF ${pdf.code} ${pdf.title}`}
          loading="lazy"
          className="w-full h-[460px] md:h-[560px] border-0"
          allow="autoplay"
        />
      </div>
      <p className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50 border-t border-slate-200">
        Klik <b>Muat Turun Terus (PDF)</b> untuk simpan terus ke peranti anda, atau <b>Buka di Google Drive</b> jika pratonton disekat oleh pelayar.
      </p>
    </section>
  );
}
