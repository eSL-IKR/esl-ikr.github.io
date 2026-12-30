import { createElement, isValidElement, useRef, useState } from 'react';
import { ArrowUpRight, Award, BookOpen, Box, CheckCircle, ChevronRight, Download, Home, Info, Lock, RotateCcw, TrendingUp } from 'lucide-react';
import './module-menu.css';
import ModulePhotoGuide from './ModulePhotoGuide';
import { JtmPdfDownloadCard, JtmPdfDrawer } from './components/ModuleNoteKit';
import Module3DStudio from './components/Module3DStudio';
import { getJtmPdf } from './data/jtmPdfLinks.js';
import { getModule3dModels } from './data/module3dCatalog.js';
import { openAdminModal, useAdminMode } from './mastery/adminMode.js';

function iconNode(icon) {
  return isValidElement(icon) ? icon : createElement(icon, { 'aria-hidden': true });
}

export function ModuleAction({ icon, title, description, accent, locked, available, href, onClick }) {
  const contents = <>
    <span className="course-action-icon" aria-hidden="true">{iconNode(icon)}</span>
    <strong>{title}</strong>
    <span className="course-action-desc">{description}</span>
    {locked && <span className="course-action-state"><Lock size={12} aria-hidden="true" /> Terkunci</span>}
    {available && <span className="course-action-state is-open"><CheckCircle size={12} aria-hidden="true" /> Dibuka</span>}
    {href && <ArrowUpRight className="course-external" size={15} aria-hidden="true" />}
  </>;
  return href
    ? <a className="course-action" data-accent={accent} href={href} target="_blank" rel="noopener noreferrer">{contents}</a>
    : <button className="course-action" data-accent={accent} type="button" disabled={locked} onClick={onClick}>{contents}</button>;
}

export function ModuleActivities({ activities, simulations = [], quizLocked, onOpen }) {
  const { isAdmin } = useAdminMode();
  return <>
    {activities.map(card => (
      <ModuleAction key={card.id} icon={card.icon} title={card.title} description={card.desc}
        accent={card.id === 'quiz' ? 'green' : card.accent} locked={card.id === 'quiz' && quizLocked && !isAdmin}
        available={card.id === 'quiz' && (!quizLocked || isAdmin)}
        onClick={() => onOpen(card.target)} />
    ))}
    {simulations.map(sim => (
      <ModuleAction key={sim.file} icon={sim.icon} title={sim.title} description={sim.desc} accent={sim.accent}
        href={`${import.meta.env.BASE_URL}simulasi/${sim.file}`} />
    ))}
  </>;
}

export function ModuleGuide({ icon, title, description, action, onClick }) {
  return (
    <section className="course-guide">
      <span className="course-guide-icon" aria-hidden="true">{iconNode(icon)}</span>
      <div><h2>{title}</h2><p>{description}</p></div>
      <button type="button" onClick={onClick}>{action}<ChevronRight size={16} aria-hidden="true" /></button>
    </section>
  );
}

export default function ModuleMenu({
  title, icon, secondaryIcon, onBack, download, topics, read, onTopic, onReset,
  progressTitle = 'Prestasi Bacaan Anda', progressIcon: ProgressIcon = Award, description,
  masterySummary, onOpenMastery, children,
}) {
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [show3DStudio, setShow3DStudio] = useState(false);
  const badgeTapRef = useRef({ count: 0, lastAt: 0 });
  const { isAdmin } = useAdminMode();
  const onSecretBadgeTap = () => {
    const now = Date.now();
    if (now - badgeTapRef.current.lastAt > 2500) badgeTapRef.current = { count: 1, lastAt: now };
    else badgeTapRef.current = { count: badgeTapRef.current.count + 1, lastAt: now };
    if (badgeTapRef.current.count >= 5) {
      badgeTapRef.current = { count: 0, lastAt: 0 };
      navigator.vibrate?.(40);
      openAdminModal();
    }
  };
  const moduleCode = title.match(/IKR\d{4}/)?.[0] || '';
  const jtmPdf = getJtmPdf(moduleCode);
  const module3dModels = getModule3dModels(moduleCode);
  const count = read.filter(Boolean).length;
  const percent = Math.round(count / topics.length * 100);
  const nextIndex = read.findIndex(done => !done);
  const currentIndex = nextIndex < 0 ? 0 : nextIndex;
  const noteLabel = count > 0 && nextIndex >= 0 ? 'Sambung bacaan' : 'Buka nota';

  return (
    <main className="course-overview">
      <header className="course-hero">
        <span className="course-hero-icon course-hero-left" aria-hidden="true">{iconNode(secondaryIcon)}</span>
        <span className="course-hero-icon course-hero-right" aria-hidden="true">{iconNode(icon)}</span>
        <button className="course-back" type="button" onClick={onBack}><Home size={16} aria-hidden="true" /> Kembali ke Portal Utama</button>
        <h1>{title}</h1>
        <span className="course-format" onClick={onSecretBadgeTap}>E-Learning Interaktif</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '0.65rem' }}>
          {download
            ? <a className="course-primary" href={download.href} download={download.local || undefined}
                target={download.local ? undefined : '_blank'} rel={download.local ? undefined : 'noopener noreferrer'}>
                <Download size={18} aria-hidden="true" />{download.label}
              </a>
            : <>
                <button className="course-primary" type="button" onClick={() => onTopic(topics[currentIndex], currentIndex)}>
                  <BookOpen size={18} aria-hidden="true" />{noteLabel}
                </button>
                {jtmPdf && (
                  <a
                    className="course-primary"
                    style={{ background: 'rgba(14, 165, 233, 0.16)', border: '1px solid rgba(56, 189, 248, 0.5)', color: '#bae6fd' }}
                    href={jtmPdf.downloadUrl}
                    download={jtmPdf.file}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download size={18} aria-hidden="true" />Muat Turun PDF Rasmi JTM
                  </a>
                )}
              </>}
        </div>
      </header>
      <section className="course-progress" aria-label={progressTitle}>
        <div className="course-progress-head">
          <div>
            <h2><ProgressIcon size={19} aria-hidden="true" />{progressTitle}</h2>
            {nextIndex < 0
              ? <p className="course-finished"><CheckCircle size={14} aria-hidden="true" /> Semua topik selesai. Kuiz penilaian kini dibuka.</p>
              : <p><BookOpen size={14} aria-hidden="true" /><span>Topik seterusnya: <strong>{topics[nextIndex].title}</strong></span></p>}
          </div>
          <strong className="course-percent">{percent}%</strong>
        </div>
        <progress value={count} max={topics.length} aria-label="Kemajuan bacaan">{percent}%</progress>
        <div className="course-progress-meta">
          <span>Mula</span><span>{count} daripada {topics.length} topik dibaca</span>
          {count > 0 && <button type="button" onClick={onReset}><RotateCcw size={13} aria-hidden="true" /> Mula semula</button>}
        </div>
        {(masterySummary || onOpenMastery) && (
          <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(148,163,184,0.22)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', fontSize: '0.8rem' }}>
            <span>
              <strong>Smart Mastery:</strong>{' '}
              {masterySummary && masterySummary.overallPct !== null
                ? `${masterySummary.overallPct}% (${masterySummary.masteredCount}/${masterySummary.topics.length} KP dikuasai, ${masterySummary.passedKpCount} KP lulus)`
                : masterySummary && masterySummary.passedKpCount > 0
                  ? `${masterySummary.passedKpCount}/${masterySummary.topics.length} KP lulus`
                  : 'Belum dinilai'}
            </span>
            {onOpenMastery && (
              <button type="button" onClick={onOpenMastery} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, cursor: 'pointer', minHeight: '36px', padding: '0.25rem 0.65rem', borderRadius: '0.5rem', border: '1px solid rgba(56,189,248,0.45)', background: 'rgba(56,189,248,0.12)', color: '#7dd3fc' }}>
                <TrendingUp size={14} aria-hidden="true" /> Lihat Analisis
              </button>
            )}
          </div>
        )}
      </section>
      <section className="course-topic-grid" aria-label="Topik pembelajaran">
        {topics.map((topic, index) => {
          const locked = !isAdmin && index > 0 && !read[index - 1];
          const state = locked ? 'Selesaikan topik sebelumnya untuk membuka' : read[index] ? 'Selesai dibaca' : 'Buka topik';
          return (
            <button className="course-topic" type="button" key={topic.id} disabled={locked}
              aria-label={`${topic.title}. ${state}`} title={state} onClick={() => onTopic(topic, index)}>
              <span className={`course-topic-icon ${topic.color || ''}`} aria-hidden="true">{iconNode(topic.icon)}</span>
              <span className="course-topic-copy"><strong>{topic.title}</strong><span>{topic.desc || topic.description}</span></span>
              <span className={`course-topic-state${read[index] ? ' is-read' : ''}`} aria-hidden="true">
                {locked ? <Lock size={16} /> : read[index] ? <CheckCircle size={19} /> : <ChevronRight size={19} />}
              </span>
            </button>
          );
        })}
      </section>
      <section className="course-actions" aria-label="Panduan, penilaian dan aktiviti">
        {children}
        {module3dModels.length > 0 && (
          <ModuleAction
            icon={Box}
            title="Studio Model 3D & AR"
            description={`${module3dModels.length} model interaktif 3D/AR untuk memahami struktur dan peranti ${moduleCode}.`}
            accent="violet"
            onClick={() => setShow3DStudio((v) => !v)}
          />
        )}
      </section>
      {show3DStudio && module3dModels.length > 0 && (
        <div style={{ maxWidth: '1180px', width: 'calc(100% - 24px)', margin: '1rem auto' }}>
          <Module3DStudio moduleCode={moduleCode} onClose={() => setShow3DStudio(false)} />
        </div>
      )}
      {jtmPdf && (
        <div style={{ maxWidth: '1180px', width: 'calc(100% - 24px)', margin: '1rem auto', display: 'grid', gap: '0.85rem' }}>
          <JtmPdfDownloadCard
            moduleCode={moduleCode}
            compact
            onPreview={() => setShowPdfPreview((v) => !v)}
          />
          {showPdfPreview && (
            <JtmPdfDrawer moduleCode={moduleCode} onClose={() => setShowPdfPreview(false)} />
          )}
        </div>
      )}
      {description && <details className="course-about"><summary><Info size={16} aria-hidden="true" /> Kandungan modul</summary><p>{description}</p></details>}
      {moduleCode !== 'IKR3023' && <ModulePhotoGuide subject={moduleCode} topics={topics} />}
    </main>
  );
}
