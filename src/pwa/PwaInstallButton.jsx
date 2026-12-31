import { Smartphone, WifiOff } from 'lucide-react';
import { openPwaModal, triggerNativeInstall, usePwaState } from './pwaManager';

export default function PwaInstallButton() {
  const pwa = usePwaState();

  // Hide cleanly when already installed and online (zero header clutter)
  if (pwa.isStandalone && pwa.isOnline) return null;

  if (!pwa.isOnline) {
    return (
      <span
        role="status"
        aria-label="Mod luar talian aktif"
        className="inline-flex items-center gap-1.5 rounded-full border shrink-0"
        style={{
          minHeight: '34px',
          padding: '0 10px',
          fontSize: '12px',
          fontWeight: 600,
          backgroundColor: 'rgba(245, 158, 11, 0.16)',
          borderColor: 'rgba(251, 191, 36, 0.45)',
          color: '#fde68a',
        }}
      >
        <WifiOff size={14} aria-hidden="true" />
        <span className="hidden sm:inline">Luar Talian</span>
      </span>
    );
  }

  const handleClick = () => {
    if (pwa.canInstallPrompt) {
      triggerNativeInstall();
    } else {
      openPwaModal();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Pasang aplikasi eSL-IKR ke telefon atau komputer"
      aria-label="Pasang aplikasi eSL-IKR"
      className="inline-flex items-center gap-1.5 rounded-full border cursor-pointer shrink-0"
      style={{
        minHeight: '36px',
        padding: '0 11px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: 'rgba(56, 189, 248, 0.12)',
        borderColor: 'rgba(56, 189, 248, 0.35)',
        color: '#bae6fd',
      }}
    >
      <Smartphone size={15} aria-hidden="true" />
      <span className="hidden sm:inline">Pasang</span>
    </button>
  );
}
