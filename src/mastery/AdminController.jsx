import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  ADMIN_OPEN_EVENT,
  activateAdminInstant,
  checkSecretAdminUrl,
  logoutAdmin,
  resetAllModulesToStudent,
  setAdminShowAnswers,
  unlockAllModulesForAdmin,
  useAdminMode,
} from './adminMode.js';

export default function AdminController() {
  const reduced = useReducedMotion();
  const { isAdmin, showAnswers } = useAdminMode();
  const [dockOpen, setDockOpen] = useState(false);
  const [toast, setToast] = useState('');

  const fastEase = [0.23, 1, 0.32, 1];

  const notify = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 2800);
  }, []);

  const activateAndOpen = useCallback(() => {
    activateAdminInstant();
    setDockOpen(true);
    notify('Mod Admin aktif. Semua 16 modul, bacaan, kuiz dan graf naik 100%!');
  }, [notify]);

  useEffect(() => {
    if (checkSecretAdminUrl()) {
      const id = window.setTimeout(() => {
        setDockOpen(true);
        notify('Mod Admin aktif. Semua 16 modul, bacaan, kuiz dan graf naik 100%!');
      }, 0);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [notify]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.altKey && String(e.key).toLowerCase() === 'a') {
        e.preventDefault();
        if (isAdmin) {
          setDockOpen((v) => !v);
        } else {
          activateAndOpen();
        }
      }
    };

    const onOpenEvent = () => {
      if (isAdmin) {
        setDockOpen(true);
      } else {
        activateAndOpen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(ADMIN_OPEN_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(ADMIN_OPEN_EVENT, onOpenEvent);
    };
  }, [isAdmin, activateAndOpen]);

  const handleUnlockAll = () => {
    unlockAllModulesForAdmin();
    notify('Semua 16 modul, bacaan, kuiz dan graf naik 100%!');
  };

  const handleResetStay = () => {
    resetAllModulesToStudent();
    notify('Semua nota & graf dikunci semula ke 0% (kekal Mod Admin).');
  };

  const handleResetAndExit = () => {
    resetAllModulesToStudent();
    setDockOpen(false);
    logoutAdmin();
  };

  const handleLogout = () => {
    setDockOpen(false);
    logoutAdmin();
  };

  return (
    <AnimatePresence>
      {isAdmin && (
        <motion.div
          key="admin-dock"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2, ease: fastEase }}
          className="fixed bottom-4 right-4 z-[130] flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
        >
          <AnimatePresence>
            {toast && (
              <motion.div
                key="admin-toast"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: fastEase }}
                className="rounded-xl border px-3 py-2 text-xs font-bold flex items-center gap-2 shadow-lg"
                style={{
                  backgroundColor: '#064e3b',
                  borderColor: '#34d399',
                  color: '#ecfdf5',
                }}
              >
                <CheckCircle size={14} aria-hidden="true" />
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {dockOpen && (
              <motion.aside
                key="admin-panel"
                aria-label="Panel Kawalan Admin eSL-IKR"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: fastEase }}
                className="w-[300px] max-w-[calc(100vw-2rem)] rounded-2xl border p-4 shadow-2xl space-y-2.5"
                style={{
                  backgroundColor: '#0b1327',
                  borderColor: 'rgba(251, 191, 36, 0.5)',
                  color: '#f1f5f9',
                }}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b" style={{ borderColor: 'rgba(148, 163, 184, 0.2)' }}>
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} style={{ color: '#fbbf24' }} aria-hidden="true" />
                    <span className="text-xs font-black uppercase tracking-wider" style={{ color: '#fde68a' }}>
                      Kuasa Admin Aktif
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDockOpen(false)}
                    aria-label="Kecilkan panel admin"
                    className="cursor-pointer"
                    style={{ color: '#94a3b8' }}
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleUnlockAll}
                  className="w-full min-h-[38px] rounded-xl border px-3 py-2 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.16)',
                    borderColor: 'rgba(52, 211, 153, 0.45)',
                    color: '#a7f3d0',
                  }}
                >
                  <Unlock size={14} aria-hidden="true" />
                  <span>Semua Lulus &amp; Graf 100% (16 Modul)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showAnswers;
                    setAdminShowAnswers(next);
                    notify(next ? 'Jawapan betul dipaparkan.' : 'Jawapan betul disembunyikan.');
                  }}
                  aria-pressed={showAnswers}
                  className="w-full min-h-[38px] rounded-xl border px-3 py-2 text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: showAnswers ? 'rgba(56, 189, 248, 0.16)' : 'rgba(15, 23, 42, 0.85)',
                    borderColor: showAnswers ? '#38bdf8' : 'rgba(148, 163, 184, 0.3)',
                    color: showAnswers ? '#e0f2fe' : '#cbd5e1',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    {showAnswers ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                    <span>Tunjuk Jawapan Betul</span>
                  </span>
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded" style={{ backgroundColor: showAnswers ? '#0284c7' : '#334155', color: '#f8fafc' }}>
                    {showAnswers ? 'ON' : 'OFF'}
                  </span>
                </button>

                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={handleResetAndExit}
                    className="w-full min-h-[38px] rounded-xl border px-3 py-2 text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(244, 63, 94, 0.15)',
                      borderColor: 'rgba(251, 113, 133, 0.45)',
                      color: '#fecdd3',
                    }}
                  >
                    <Lock size={14} aria-hidden="true" />
                    <span>Kunci Semula &amp; Keluar (Uji Pelajar)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStay}
                    className="w-full min-h-[34px] rounded-xl border px-3 py-1.5 text-[11px] font-bold flex items-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.8)',
                      borderColor: 'rgba(148, 163, 184, 0.25)',
                      color: '#cbd5e1',
                    }}
                  >
                    <Lock size={12} aria-hidden="true" />
                    <span>Kunci Semula Sahaja (Kekal Admin)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(30, 41, 59, 0.8)',
                    borderColor: 'rgba(148, 163, 184, 0.28)',
                    color: '#cbd5e1',
                  }}
                >
                  <LogOut size={13} aria-hidden="true" />
                  <span>Log Keluar Mod Admin</span>
                </button>
              </motion.aside>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => setDockOpen((v) => !v)}
            aria-expanded={dockOpen}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-full border text-xs font-black shadow-xl cursor-pointer"
            style={{
              backgroundColor: '#0b1327',
              borderColor: '#fbbf24',
              color: '#fde68a',
            }}
          >
            <ShieldCheck size={15} style={{ color: '#fbbf24' }} aria-hidden="true" />
            <span>MOD ADMIN</span>
            {dockOpen ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronUp size={14} aria-hidden="true" />}
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
