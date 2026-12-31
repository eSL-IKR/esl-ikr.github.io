import { useEffect } from 'react';
import {
  CheckCircle,
  Download,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import {
  closePwaModal,
  initPwa,
  triggerNativeInstall,
  usePwaState,
} from './pwaManager';

export default function PwaController() {
  const pwa = usePwaState();

  useEffect(() => {
    initPwa();
  }, []);

  useEffect(() => {
    if (!pwa.modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closePwaModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pwa.modalOpen]);

  return (
    <>
      {!pwa.isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-5 left-3 sm:left-5 z-[90] max-w-[calc(100vw-24px)] sm:max-w-sm rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 shadow-xl"
          style={{
            backgroundColor: '#1e293b',
            borderColor: 'rgba(251, 191, 36, 0.5)',
            color: '#fef3c7',
          }}
        >
          <WifiOff size={16} className="shrink-0" style={{ color: '#fbbf24' }} aria-hidden="true" />
          <span className="text-xs font-medium leading-snug">
            Mod Luar Talian · Nota dan kuiz yang sudah disimpan masih boleh dibuka.
          </span>
        </div>
      )}

      {pwa.modalOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(4px)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="esl-pwa-title"
          onClick={closePwaModal}
        >
          <div
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4 shadow-2xl"
            style={{
              backgroundColor: '#0b1327',
              borderColor: 'rgba(148, 163, 184, 0.25)',
              color: '#e2e8f0',
              fontFamily: 'var(--font-sans)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: 'rgba(56, 189, 248, 0.14)',
                    borderColor: 'rgba(56, 189, 248, 0.35)',
                    color: '#38bdf8',
                  }}
                  aria-hidden="true"
                >
                  <Smartphone size={20} />
                </span>
                <h2
                  id="esl-pwa-title"
                  className="text-base font-bold leading-snug"
                  style={{ color: '#f8fafc', fontFamily: 'var(--font-display)' }}
                >
                  Pasang eSL-IKR ke Telefon
                </h2>
              </div>
              <button
                type="button"
                onClick={closePwaModal}
                aria-label="Tutup tetingkap pasang aplikasi"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer shrink-0"
                style={{
                  backgroundColor: '#0f172a',
                  borderColor: 'rgba(148, 163, 184, 0.25)',
                  color: '#cbd5e1',
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div
              className="rounded-xl border p-4 space-y-3"
              style={{
                backgroundColor: '#0f172a',
                borderColor: 'rgba(148, 163, 184, 0.18)',
              }}
            >
              {pwa.canInstallPrompt ? (
                <button
                  type="button"
                  onClick={triggerNativeInstall}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold cursor-pointer"
                  style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Pasang Aplikasi eSL-IKR</span>
                </button>
              ) : pwa.isIos ? (
                <ol className="space-y-2.5 text-xs leading-relaxed" style={{ color: '#cbd5e1' }}>
                  <li className="flex items-center gap-2.5">
                    <Share size={15} className="shrink-0" style={{ color: '#38bdf8' }} aria-hidden="true" />
                    <span>1. Tekan ikon <strong>Kongsi (Share)</strong> di bar bawah Safari.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <PlusSquare size={15} className="shrink-0" style={{ color: '#38bdf8' }} aria-hidden="true" />
                    <span>2. Pilih <strong>Tambah ke Skrin Utama (Add to Home Screen)</strong>.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle size={15} className="shrink-0" style={{ color: '#34d399' }} aria-hidden="true" />
                    <span>3. Tekan <strong>Tambah</strong> di penjuru atas kanan.</span>
                  </li>
                </ol>
              ) : (
                <p className="text-xs leading-relaxed" style={{ color: '#cbd5e1' }}>
                  Buka menu pelayar (Chrome / Edge) dan pilih{' '}
                  <strong style={{ color: '#f8fafc' }}>Install app</strong> atau{' '}
                  <strong style={{ color: '#f8fafc' }}>Add to Home Screen</strong> untuk letakkan ikon eSL-IKR di skrin utama.
                </p>
              )}
            </div>

            <p className="text-xs leading-relaxed" style={{ color: '#94a3b8' }}>
              Nota, kuiz dan model 3D disimpan secara automatik di latar belakang supaya masih boleh dibuka walaupun Wi-Fi makmal perlahan.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
