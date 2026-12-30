import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ClipboardCheck, Layers, Search, TrendingUp } from 'lucide-react';
import { ReuiDialog, ReuiProgress } from './MasteryReui';

const TONE_CLASS = {
  emerald: 'sms-badge-emerald',
  cyan: 'sms-badge-cyan',
  amber: 'sms-badge-amber',
  rose: 'sms-badge-rose',
  neutral: 'sms-badge-neutral',
};

function SearchDialogBody({ onClose, modules, onOpenModule }) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, []);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hits = [];

    for (const mod of modules) {
      const modMatch = !q
        || mod.code.toLowerCase().includes(q)
        || mod.title.toLowerCase().includes(q)
        || `semester ${mod.semester}`.includes(q)
        || `sem ${mod.semester}`.includes(q);

      if (modMatch) {
        hits.push({ kind: 'module', key: `mod:${mod.code}`, mod });
      }

      for (const topic of mod.topics || []) {
        const topicMatch = q && (
          topic.title.toLowerCase().includes(q)
          || topic.kpCode.toLowerCase().includes(q)
          || mod.code.toLowerCase().includes(q)
          || mod.title.toLowerCase().includes(q)
        );
        if (topicMatch) {
          hits.push({ kind: 'topic', key: `topic:${topic.topicId}`, mod, topic });
        }
      }
    }

    if (!q) {
      return hits.slice(0, 16);
    }
    return hits.slice(0, 28);
  }, [modules, query]);

  const safeCursor = entries.length > 0 ? Math.min(cursor, entries.length - 1) : 0;

  const openEntry = (entry) => {
    if (!entry) return;
    onClose();
    if (entry.kind === 'module') {
      onOpenModule(entry.mod.code, { view: 'menu' });
    } else {
      onOpenModule(entry.mod.code, { view: entry.topic.noteSectionId || 'menu' });
    }
  };

  const handleKeyDown = (e) => {
    if (entries.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => (c + 1) % entries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => (c - 1 + entries.length) % entries.length);
    } else if (e.key === 'Enter' && e.target === inputRef.current) {
      e.preventDefault();
      openEntry(entries[safeCursor]);
    }
  };

  return (
      <div onKeyDown={handleKeyDown} className="flex min-h-0 flex-1 flex-col">
        <div className="px-5 py-3 border-b border-[rgba(139,92,246,0.22)]">
          <label htmlFor="sms-global-search" className="sr-only">
            Cari modul atau topik KP
          </label>
          <div className="relative flex items-center">
            <Search size={16} className="sms-muted pointer-events-none absolute left-3" aria-hidden="true" />
            <input
              ref={inputRef}
              id="sms-global-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              placeholder="Contoh: VLAN, IKR3063, fiber, wireless, KP 2/2"
              className="sms-reui-search-input"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {entries.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-1.5">
              <Search size={26} className="mx-auto sms-muted" aria-hidden="true" />
              <p className="text-sm font-bold">Tiada padanan untuk &quot;{query.trim()}&quot;</p>
              <p className="text-xs sms-muted">Cuba kata kunci lain seperti VLAN, IKR3063, router, atau kabel.</p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Hasil carian" className="space-y-2">
              {entries.map((entry, idx) => {
                const isSelected = idx === safeCursor;
                if (entry.kind === 'module') {
                  const { mod } = entry;
                  const pct = mod.overallPct;
                  return (
                    <li key={entry.key} role="option" aria-selected={isSelected}>
                      <div className={`sms-reui-search-row ${isSelected ? 'is-active' : ''}`}>
                        <button
                          type="button"
                          onClick={() => openEntry(entry)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span className="sms-reui-icon-box is-violet" aria-hidden="true">
                            <Layers size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-[#67e8f9]">
                              {mod.code} · Sem {mod.semester}
                            </span>
                            <span className="block truncate text-sm font-semibold">{mod.title}</span>
                          </span>
                        </button>
                        <span className={`sms-badge sms-tabular ${pct !== null ? 'sms-badge-cyan' : 'sms-badge-neutral'}`}>
                          {pct !== null ? `${pct}%` : 'Belum Dinilai'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenModule(mod.code, { view: 'quiz', quizMode: 'learn' });
                          }}
                          className="sms-btn sms-btn-outline !min-h-[36px] !px-3 text-xs"
                        >
                          Uji
                        </button>
                      </div>
                    </li>
                  );
                }

                const { mod, topic } = entry;
                return (
                  <li key={entry.key} role="option" aria-selected={isSelected}>
                    <div className={`sms-reui-search-row ${isSelected ? 'is-active' : ''}`}>
                      <button
                        type="button"
                        onClick={() => openEntry(entry)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span className="sms-reui-icon-box is-cyan" aria-hidden="true">
                          <BookOpen size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold sms-muted">
                            {mod.code} · {topic.kpCode}
                          </span>
                          <span className="block truncate text-sm font-semibold">{topic.title}</span>
                        </span>
                      </button>
                      <span className={`sms-badge sms-tabular ${TONE_CLASS[topic.classification.tone]}`}>
                        {topic.assessed ? `${topic.pct}%` : 'Belum Dinilai'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenModule(mod.code, { view: topic.noteSectionId || 'menu' });
                        }}
                        className="sms-btn sms-btn-outline !min-h-[36px] !px-3 text-xs"
                      >
                        Nota
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenModule(mod.code, { view: 'quiz', quizMode: 'learn', kpId: topic.kpId });
                        }}
                        className="sms-btn sms-btn-primary !min-h-[36px] !px-3 text-xs"
                      >
                        Uji
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="sms-reui-dialog-foot">
          <span>Guna kekunci atas/bawah dan Enter untuk buka</span>
          <span>Esc untuk tutup</span>
        </div>
      </div>
  );
}

export function SmartSearchDialog({ open, onClose, modules = [], onOpenModule }) {
  return (
    <ReuiDialog
      open={open}
      onClose={onClose}
      title="Cari modul atau topik KP"
      description="Tapis kesemua 16 modul dan topik KP eSL-IKR secara langsung."
      maxWidthClass="max-w-2xl"
    >
      {open && <SearchDialogBody onClose={onClose} modules={modules} onOpenModule={onOpenModule} />}
    </ReuiDialog>
  );
}

export function QuickQuizDialog({ open, onClose, modules = [], recommendations = [], onOpenModule }) {
  const defaultSem = recommendations.length > 0 ? recommendations[0].semester : 1;
  const [selectedSem, setSelectedSem] = useState(null);
  const sem = open ? (selectedSem ?? defaultSem) : defaultSem;

  const handleClose = () => {
    setSelectedSem(null);
    onClose();
  };

  const semModules = useMemo(
    () => modules.filter((m) => m.semester === sem),
    [modules, sem],
  );

  const topRec = recommendations[0] || null;

  return (
    <ReuiDialog
      open={open}
      onClose={handleClose}
      title="Pilih Kuiz & Uji Kefahaman"
      description="Mulakan latihan pemulihan topik lemah atau pilih mana-mana modul."
      maxWidthClass="max-w-2xl"
    >
      <div className="min-h-0 flex-1 overflow-y-auto p-5 space-y-5">
        {topRec && (
          <div className="sms-reui-callout">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wide text-[#c4b5fd]">
                Keutamaan Pemulihan
              </p>
              <p className="text-sm font-bold leading-snug">
                {topRec.moduleCode} · {topRec.kpCode}: {topRec.title} ({topRec.pct}%)
              </p>
              <p className="text-xs sms-muted">{topRec.classification.action}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onOpenModule(topRec.moduleCode, { view: 'quiz', quizMode: 'learn', kpId: topRec.kpId });
              }}
              className="sms-btn sms-btn-primary text-sm shrink-0"
            >
              <TrendingUp size={15} aria-hidden="true" />
              <span>Latih Topik Ini</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="sms-seg-group" role="group" aria-label="Pilih semester untuk kuiz">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={sem === n}
                onClick={() => setSelectedSem(n)}
                className={`sms-seg-btn !min-h-[38px] !py-1.5 ${sem === n ? 'is-active' : ''}`}
              >
                Semester {n}
              </button>
            ))}
          </div>
          <span className="text-xs sms-muted sms-tabular">
            {semModules.length} modul tersedia
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {semModules.map((mod) => {
            const pct = mod.overallPct;
            const tone = pct === null ? 'neutral' : pct >= 80 ? 'emerald' : pct >= 60 ? 'cyan' : pct >= 40 ? 'amber' : 'rose';
            return (
              <div key={mod.code} className="sms-reui-module-pick sms-reui-hover">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#67e8f9]">{mod.code}</span>
                  <span className={`sms-badge sms-tabular ${TONE_CLASS[tone]}`}>
                    {pct !== null ? `${pct}%` : 'Belum Dinilai'}
                  </span>
                </div>
                <h3 className="text-sm font-bold leading-snug">{mod.title}</h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] sms-muted sms-tabular">
                    <span>KP Dikuasai</span>
                    <span>{mod.masteredCount}/{mod.topics.length}</span>
                  </div>
                  <ReuiProgress
                    value={mod.topics.length ? Math.round((mod.masteredCount / mod.topics.length) * 100) : 0}
                    tone={mod.masteredCount === mod.topics.length && mod.topics.length > 0 ? 'emerald' : 'violet'}
                    label={`Kemajuan penguasaan ${mod.code}`}
                    heightClass="h-1.5"
                  />
                </div>
                <div className="flex gap-2 pt-1 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenModule(mod.code, { view: 'menu' });
                    }}
                    className="sms-btn sms-btn-outline !min-h-[38px] flex-1 text-xs"
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    <span>Nota</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenModule(mod.code, { view: 'quiz', quizMode: 'learn' });
                    }}
                    className="sms-btn sms-btn-primary !min-h-[38px] flex-1 text-xs"
                  >
                    <ClipboardCheck size={14} aria-hidden="true" />
                    <span>Uji Modul</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ReuiDialog>
  );
}
