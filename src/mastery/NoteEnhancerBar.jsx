import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Box,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Download,
  Layers,
  List,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { getNoteBookmarks, loadMasteryStore, saveMasteryStore, toggleNoteBookmark } from './masteryEngine';
import { loadModuleQuizSets, pickTopicMicroQuestions } from './quizBankLoader';
import TopicMasteryGate from './TopicMasteryGate';
import { JtmPdfDownloadCard, JtmPdfDrawer } from '../components/ModuleNoteKit';
import ModuleVisualBoard from '../components/ModuleVisualBoard';
import Module3DStudio from '../components/Module3DStudio';
import TopicFocusCards from '../components/TopicFocusCards';
import { getJtmPdf } from '../data/jtmPdfLinks.js';
import { getModule3dModels } from '../data/module3dCatalog.js';
import { useAdminMode } from './adminMode.js';
import './smart-mastery.css';
import './note-clarity.css';

// Injects an accessible "Salin" button onto every <pre> CLI/code block inside containerRef.
// eslint-disable-next-line react-refresh/only-export-components
export function useCliCopyEnhancer(containerRef, depKey) {
  useEffect(() => {
    const root = containerRef?.current;
    if (!root) return undefined;
    root.classList.add('esl-note-clarity');

    const pointContainers = [];
    root.querySelectorAll('div.space-y-3, div.leading-relaxed, div.text-sm, div.text-base').forEach((div) => {
      if (div.closest('.sms-panel, .esl-lab-root, pre, table, ul, ol')) return;
      if (div.dataset.eslPoints === '1') return;
      const directPs = Array.from(div.children).filter(
        (el) => el.tagName === 'P' && el.textContent.trim().length > 24,
      );
      if (directPs.length >= 2) {
        div.dataset.eslPoints = '1';
        pointContainers.push(div);
      }
    });

    const subcardNodes = [];
    const pickCategory = (txt) => {
      const t = txt.toLowerCase();
      if (/\b(data|maklumat|fail|paket|frame|bit)\b/.test(t)) return 'data';
      if (/\b(sumber|server|pelayan|storan|raid|nas|cloud|backup|sandaran)\b/.test(t)) return 'server';
      if (/\b(peranti|router|suis|switch|ap|antena|wifi|wireless|komputer|pc)\b/.test(t)) return 'device';
      if (/\b(selamat|keselamatan|firewall|acl|vpn|eap|kunci|audit|polisi|privasi)\b/.test(t)) return 'shield';
      if (/\b(kabel|port|fiber|patch|splic|otdr|topologi|connector|rj45)\b/.test(t)) return 'cable';
      if (/\b(fungsi|bahan|saiz|parameter|langkah|proses|ujian|kaedah|formula)\b/.test(t)) return 'layers';
      return 'point';
    };
    root.querySelectorAll('.grid > div').forEach((card) => {
      if (card.closest('.sms-panel, .esl-lab-root, table, pre')) return;
      const cls = String(card.className || '');
      if (!/rounded-(lg|xl|2xl)/.test(cls) || !/\bborder\b/.test(cls)) return;
      if (card.querySelector('svg')) return;
      if (card.textContent.trim().length < 12) return;
      if (card.dataset.eslSubcard) return;
      card.dataset.eslSubcard = pickCategory(card.textContent.slice(0, 80));
      subcardNodes.push(card);
    });

    const pres = root.querySelectorAll('pre');
    const cleanups = [];

    pres.forEach((pre) => {
      if (pre.dataset.smsCopyReady === '1') return;
      pre.dataset.smsCopyReady = '1';
      pre.classList.add('sms-pre-wrap');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sms-copy-btn';
      btn.textContent = 'Salin';
      btn.setAttribute('aria-label', 'Salin arahan kod');

      let timer = 0;
      const onClick = async () => {
        const codeEl = pre.querySelector('code');
        const text = (codeEl ? codeEl.innerText : pre.innerText).replace(/Salin$|Disalin$/, '').trim();
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          btn.textContent = 'Disalin';
          btn.classList.add('is-copied');
        } catch {
          btn.textContent = 'Gagal';
        }
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          btn.textContent = 'Salin';
          btn.classList.remove('is-copied');
        }, 1600);
      };

      btn.addEventListener('click', onClick);
      pre.appendChild(btn);
      cleanups.push(() => {
        window.clearTimeout(timer);
        btn.removeEventListener('click', onClick);
        btn.remove();
        delete pre.dataset.smsCopyReady;
      });
    });

    return () => {
      root.classList.remove('esl-note-clarity');
      pointContainers.forEach((el) => {
        delete el.dataset.eslPoints;
      });
      subcardNodes.forEach((el) => {
        delete el.dataset.eslSubcard;
      });
      cleanups.forEach((fn) => fn());
    };
  }, [containerRef, depKey]);
}

function NoteScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setPct(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="esl-read-progress" aria-hidden="true">
      <div className="esl-read-progress-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function NoteToolbar({
  moduleCode,
  sections,
  activeId,
  readState,
  onSelectSection,
  onOpenMastery,
}) {
  const [open, setOpen] = useState(false);
  const [showVisual, setShowVisual] = useState(true);
  const [show3D, setShow3D] = useState(false);
  const [bookmarkState, setBookmarkState] = useState(() => ({
    code: moduleCode,
    items: getNoteBookmarks(loadMasteryStore(), moduleCode),
  }));
  const jtmPdf = getJtmPdf(moduleCode);
  const has3D = getModule3dModels(moduleCode).length > 0;
  const { isAdmin } = useAdminMode();
  const bookmarks = bookmarkState.code === moduleCode
    ? bookmarkState.items
    : getNoteBookmarks(loadMasteryStore(), moduleCode);

  const idx = sections.findIndex((s) => s.id === activeId);
  const safeIdx = idx < 0 ? 0 : idx;
  const activeSec = sections[safeIdx];
  const isBookmarked = bookmarks.includes(activeId);

  const handleBookmark = () => {
    const next = toggleNoteBookmark(loadMasteryStore(), moduleCode, activeId);
    saveMasteryStore(next);
    setBookmarkState({ code: moduleCode, items: getNoteBookmarks(next, moduleCode) });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-4 space-y-4 sms-panel">
      <NoteScrollProgress />
      <div className="sms-card p-3 sm:p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="sms-btn sms-btn-secondary text-xs"
            >
              <List size={15} aria-hidden="true" />
              <span>Topik {safeIdx + 1}/{sections.length}</span>
              {open ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={handleBookmark}
              aria-pressed={isBookmarked}
              className={`sms-btn text-xs ${isBookmarked ? 'sms-badge-amber' : 'sms-btn-secondary'}`}
            >
              <Bookmark size={15} aria-hidden="true" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Ditanda' : 'Tanda Nota'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVisual((v) => !v)}
              aria-pressed={showVisual}
              className={`sms-btn text-xs ${showVisual ? 'sms-badge-cyan' : 'sms-btn-secondary'}`}
            >
              <Layers size={15} aria-hidden="true" />
              <span>Infografik &amp; Foto</span>
            </button>

            {jtmPdf && (
              <a
                href={jtmPdf.downloadUrl}
                download={jtmPdf.file}
                target="_blank"
                rel="noopener noreferrer"
                className="sms-btn sms-btn-good text-xs"
              >
                <Download size={15} aria-hidden="true" />
                <span>Muat Turun PDF</span>
              </a>
            )}

            {has3D && (
              <button
                type="button"
                onClick={() => setShow3D((v) => !v)}
                aria-pressed={show3D}
                className={`sms-btn text-xs ${show3D ? 'sms-badge-cyan' : 'sms-btn-secondary'}`}
              >
                <Box size={15} aria-hidden="true" />
                <span>Model 3D &amp; AR</span>
              </button>
            )}
          </div>

          {onOpenMastery && (
            <button
              type="button"
              onClick={onOpenMastery}
              className="sms-btn sms-btn-secondary text-xs"
            >
              <TrendingUp size={15} aria-hidden="true" />
              <span>Smart Mastery</span>
            </button>
          )}
        </div>

        {activeSec?.desc && (
          <div className="sms-focus-pill">
            <strong>Fokus topik:</strong> {activeSec.desc}
          </div>
        )}

        {open && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/60">
            {sections.map((sec, i) => {
              const locked = !isAdmin && i > 0 && !readState[i - 1];
              const done = Boolean(readState[i]);
              const isCurr = sec.id === activeId;
              const isBm = bookmarks.includes(sec.id);
              return (
                <button
                  key={sec.id}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setOpen(false);
                    onSelectSection(sec.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`text-left px-3 py-2.5 min-h-[44px] rounded-lg border text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                    isCurr
                      ? 'border-sky-400 bg-sky-500/15 text-sky-900 dark:text-sky-100'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                  } ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span className="min-w-0 truncate">{i + 1}. {sec.title}</span>
                  <span className="shrink-0 inline-flex items-center gap-1">
                    {isBm && <Bookmark size={12} className="text-amber-500" fill="currentColor" aria-label="Ditanda" />}
                    {locked ? <Lock size={13} aria-hidden="true" /> : done ? <CheckCircle size={14} className="text-emerald-500" aria-hidden="true" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {show3D && has3D && (
        <Module3DStudio moduleCode={moduleCode} onClose={() => setShow3D(false)} />
      )}

      {showVisual && (
        <ModuleVisualBoard
          key={`${moduleCode}-${activeId}`}
          moduleCode={moduleCode}
          sectionIdx={safeIdx}
          sectionTitle={activeSec?.title || ''}
        />
      )}
    </div>
  );
}

export function NoteBottomNav({
  moduleCode,
  sections,
  activeId,
  readState,
  quizUnlocked,
  onMarkComplete,
  onSelectSection,
  onBackToMenu,
  onOpenQuiz,
}) {
  const idx = sections.findIndex((s) => s.id === activeId);
  const { isAdmin } = useAdminMode();
  const [quizSets, setQuizSets] = useState([]);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  useEffect(() => {
    let active = true;
    if (!moduleCode) return undefined;
    loadModuleQuizSets(moduleCode).then((sets) => {
      if (active) setQuizSets(sets);
    });
    return () => { active = false; };
  }, [moduleCode]);

  if (idx < 0) return null;
  const isRead = Boolean(readState[idx]);
  const prev = sections[idx - 1];
  const next = sections[idx + 1];
  const isLast = idx === sections.length - 1;
  const activeSection = sections[idx];
  const effectiveQuizSets = moduleCode ? quizSets : [];
  const micro = moduleCode
    ? pickTopicMicroQuestions(moduleCode, activeId, idx, sections.length, effectiveQuizSets)
    : null;
  const hasGate = Boolean(micro && micro.rawQuestions.length > 0);
  const scrollToGate = () => {
    const el = document.getElementById('topic-mastery-gate');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-4 sms-panel">
      <TopicFocusCards
        moduleCode={moduleCode}
        topicTitle={activeSection?.title || ''}
        sectionId={activeId}
      />

      <JtmPdfDownloadCard
        moduleCode={moduleCode}
        compact
        onPreview={() => setShowPdfPreview((v) => !v)}
      />
      {showPdfPreview && (
        <JtmPdfDrawer moduleCode={moduleCode} onClose={() => setShowPdfPreview(false)} />
      )}

      {hasGate && (
        <TopicMasteryGate
          key={`${moduleCode}-${activeId}-${micro.kpId}`}
          moduleCode={moduleCode}
          topicTitle={activeSection?.title || activeId}
          kpId={micro.kpId}
          kpCode={micro.kpCode}
          noteSectionId={activeId}
          rawQuestions={micro.rawQuestions}
          isCompleted={isRead}
          isLast={isLast}
          nextTopicTitle={next?.title || ''}
          onUnlock={() => onMarkComplete(activeId)}
          onContinue={() => {
            if (next) onSelectSection(next.id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenFullQuiz={() => {
            onOpenQuiz();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      <div className="sms-card p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {!isRead && !hasGate ? (
              <button
                type="button"
                onClick={() => {
                  onMarkComplete(activeId);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="sms-btn sms-btn-good"
              >
                <CheckCircle size={17} aria-hidden="true" />
                <span>{isLast ? 'Selesai Baca & Buka Kuiz' : 'Selesai Baca'}</span>
              </button>
            ) : isRead ? (
              <span className="sms-badge sms-badge-emerald py-2 px-3">
                <CheckCircle size={15} aria-hidden="true" /> Lulus &amp; Dibuka
              </span>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Lulus kuiz 5 soalan di atas (minimum 3/5 betul) untuk membuka {isLast ? 'Kuiz Penilaian' : 'Nota Seterusnya'}.
              </span>
            )}
            {isLast && (isRead || quizUnlocked || isAdmin) && (
              <button
                type="button"
                onClick={() => {
                  onOpenQuiz();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="sms-btn sms-btn-primary"
              >
                <Award size={17} aria-hidden="true" />
                <span>Buka Kuiz Penilaian</span>
              </button>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 sms-tabular">
            Bahagian {idx + 1} / {sections.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700/60">
          <button
            type="button"
            onClick={() => {
              if (prev) onSelectSection(prev.id);
              else onBackToMenu();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="sms-btn sms-btn-secondary"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{prev ? 'Sebelumnya' : 'Menu Modul'}</span>
          </button>

          {next ? (
            isRead || isAdmin ? (
              <button
                type="button"
                onClick={() => {
                  if (!isRead && isAdmin) onMarkComplete(activeId);
                  onSelectSection(next.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="sms-btn sms-btn-good"
              >
                <span>Nota Seterusnya: {next.title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={scrollToGate}
                className="sms-btn sms-btn-secondary opacity-85"
              >
                <Lock size={15} aria-hidden="true" />
                <span>Nota Seterusnya (Lulus 3/5 dahulu)</span>
              </button>
            )
          ) : isRead || quizUnlocked || isAdmin ? (
            <button
              type="button"
              onClick={() => {
                if (!isRead && isAdmin) onMarkComplete(activeId);
                onOpenQuiz();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="sms-btn sms-btn-primary"
            >
              <span>Ke Kuiz Penilaian</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={scrollToGate}
              className="sms-btn sms-btn-secondary opacity-85"
            >
              <Lock size={15} aria-hidden="true" />
              <span>Kuiz Penilaian (Lulus 3/5 dahulu)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
