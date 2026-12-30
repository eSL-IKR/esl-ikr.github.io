import { createContext, useContext, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const SMS_EASE = [0.25, 1, 0.5, 1];

/* ReUI Card anatomy: Card > CardHeader (CardTitle + CardToolbar) > CardContent */
export function ReuiCard({ className = '', interactive = false, children, ...props }) {
  return (
    <motion.section
      data-slot="reui-card"
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: SMS_EASE } },
      }}
      className={`sms-reui-card ${interactive ? 'sms-reui-hover' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.section>
  );
}

export function ReuiCardHeader({ className = '', children }) {
  return <div className={`sms-reui-card-head ${className}`}>{children}</div>;
}

export function ReuiCardTitle({ className = '', children }) {
  return <h2 className={`sms-reui-card-title ${className}`}>{children}</h2>;
}

export function ReuiCardToolbar({ className = '', children }) {
  return <div className={`sms-reui-card-toolbar ${className}`}>{children}</div>;
}

export function ReuiCardContent({ className = '', children }) {
  return <div className={`sms-reui-card-body ${className}`}>{children}</div>;
}

/* ReUI Progress: animates scaleX (transform only, never width) */
const PROGRESS_TONE = {
  emerald: 'var(--sms-good, #34d399)',
  cyan: '#38bdf8',
  violet: '#8b5cf6',
  amber: 'var(--sms-warn, #fbbf24)',
  rose: 'var(--sms-bad, #fb7185)',
  neutral: '#64748b',
};

export function ReuiProgress({ value, tone = 'cyan', label, className = '', heightClass = 'h-2.5' }) {
  const safeVal = value === null || value === undefined ? null : Math.max(0, Math.min(100, Math.round(value)));
  const ratio = safeVal === null ? 0 : safeVal / 100;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeVal ?? undefined}
      aria-valuetext={safeVal === null ? 'Belum Dinilai' : `${safeVal}%`}
      className={`sms-reui-progress-track ${heightClass} ${className}`}
    >
      <motion.div
        className="sms-reui-progress-fill"
        style={{ background: PROGRESS_TONE[tone] || PROGRESS_TONE.cyan }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: ratio }}
        transition={{ duration: 0.75, ease: SMS_EASE, delay: 0.08 }}
      />
    </div>
  );
}

/* ReUI Stepper: active step driven by real learner mastery state */
const StepperCtx = createContext({ value: 1 });
const StepItemCtx = createContext({ step: 1, state: 'inactive', disabled: false });

export function Stepper({ value, className = '', children }) {
  return (
    <StepperCtx.Provider value={{ value }}>
      <div data-slot="reui-stepper" className={className}>
        {children}
      </div>
    </StepperCtx.Provider>
  );
}

export function StepperNav({ className = '', label = 'Aliran pembelajaran', children }) {
  return (
    <ol data-slot="reui-stepper-nav" aria-label={label} className={`sms-reui-stepper-nav ${className}`}>
      {children}
    </ol>
  );
}

export function StepperItem({ step, completed, disabled = false, className = '', children }) {
  const { value } = useContext(StepperCtx);
  const state = completed || step < value ? 'completed' : step === value ? 'active' : 'inactive';
  return (
    <StepItemCtx.Provider value={{ step, state, disabled }}>
      <li data-slot="reui-stepper-item" data-state={state} className={`sms-reui-step-item ${className}`}>
        {children}
      </li>
    </StepItemCtx.Provider>
  );
}

export function StepperTrigger({ onClick, className = '', children }) {
  const { state, disabled } = useContext(StepItemCtx);
  return (
    <button
      type="button"
      data-slot="reui-stepper-trigger"
      aria-current={state === 'active' ? 'step' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`sms-reui-step-trigger ${className}`}
    >
      {children}
    </button>
  );
}

export function StepperIndicator({ children }) {
  const { state } = useContext(StepItemCtx);
  return (
    <span data-slot="reui-stepper-indicator" data-state={state} className="sms-reui-step-indicator">
      {state === 'active' && (
        <motion.span
          aria-hidden="true"
          className="sms-reui-step-pulse"
          animate={{ scale: [1, 1.42], opacity: [0.65, 0] }}
          transition={{ duration: 1.9, repeat: 3, ease: 'easeOut' }}
        />
      )}
      {state === 'completed' ? <Check size={16} aria-hidden="true" /> : children}
    </span>
  );
}

export function StepperTitle({ children, hint }) {
  const { state } = useContext(StepItemCtx);
  return (
    <span className="flex min-w-0 flex-col text-left">
      <span className={`text-sm font-semibold leading-tight ${state === 'inactive' ? 'sms-muted' : ''}`}>
        {children}
      </span>
      {hint && <span className="hidden xl:block text-xs sms-muted leading-tight mt-0.5">{hint}</span>}
    </span>
  );
}

export function StepperSeparator() {
  const { state } = useContext(StepItemCtx);
  return (
    <span aria-hidden="true" className="sms-reui-step-sep">
      <motion.span
        className="sms-reui-step-sep-fill"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: state === 'completed' ? 1 : 0 }}
        transition={{ duration: 0.55, ease: SMS_EASE }}
      />
    </span>
  );
}

/* ReUI Tabs with sliding layoutId pill and keyboard arrow navigation */
export function ReuiTabsList({ label, value, onChange, items, className = '' }) {
  const tabRefs = useRef([]);

  const handleKeyDown = (e, idx) => {
    const count = items.length;
    let nextIdx = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      onChange(items[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div role="tablist" aria-label={label} className={`sms-reui-tablist ${className}`}>
      {items.map((item, idx) => {
        const active = value === item.id;
        return (
          <ReuiTabsTrigger
            key={item.id}
            refEl={(el) => { tabRefs.current[idx] = el; }}
            active={active}
            icon={item.icon}
            count={item.count}
            countTone={item.countTone}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            {item.label}
          </ReuiTabsTrigger>
        );
      })}
    </div>
  );
}

export function ReuiTabsTrigger({ refEl, active, icon, count, countTone = 'neutral', onClick, onKeyDown, children }) {
  return (
    <button
      ref={refEl}
      type="button"
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={`sms-reui-tab ${active ? 'is-active' : ''}`}
    >
      {active && (
        <motion.span
          layoutId="sms-reui-tab-pill"
          className="sms-reui-tab-pill"
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {icon}
        <span>{children}</span>
        {typeof count === 'number' && (
          <span
            className={`sms-reui-tab-count sms-tabular ${
              active ? 'is-active' : countTone === 'rose' && count > 0 ? 'is-rose' : ''
            }`}
          >
            {count}
          </span>
        )}
      </span>
    </button>
  );
}

/* ReUI Alert banner */
export function ReuiAlert({ variant = 'info', icon, title, action, children, className = '' }) {
  return (
    <div role="status" className={`sms-reui-alert is-${variant} ${className}`}>
      {icon && <span className="sms-reui-alert-icon" aria-hidden="true">{icon}</span>}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-bold leading-snug">{title}</p>
        {children && <div className="text-sm sms-text-2 leading-relaxed">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* Accessible ReUI Dialog modal with Escape & backdrop close */
export function ReuiDialog({ open, onClose, title, description, maxWidthClass = 'max-w-xl', children }) {
  const panelRef = useRef(null);
  const lastFocusedRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    lastFocusedRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    const raf = requestAnimationFrame(() => {
      const firstInput = panelRef.current?.querySelector('input, button:not([aria-label="Tutup"])');
      if (firstInput) firstInput.focus();
      else panelRef.current?.focus();
    });

    return () => {
      window.removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      if (lastFocusedRef.current && typeof lastFocusedRef.current.focus === 'function') {
        lastFocusedRef.current.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="sms-reui-dialog-portal">
          <motion.div
            aria-hidden="true"
            className="sms-reui-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={`sms-reui-dialog ${maxWidthClass}`}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: SMS_EASE }}
          >
            <div className="sms-reui-dialog-head">
              <div className="min-w-0">
                <h2 className="text-base font-bold leading-snug">{title}</h2>
                {description && <p className="text-sm sms-muted mt-0.5">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="sms-reui-dialog-close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
