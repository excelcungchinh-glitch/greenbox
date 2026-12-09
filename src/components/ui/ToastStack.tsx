import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, Siren, X } from 'lucide-react';
import { useGreenboxStore } from '../../store/useGreenboxStore';

export function ToastStack() {
  const toasts = useGreenboxStore((s) => s.toasts);
  const dismissToast = useGreenboxStore((s) => s.dismissToast);

  const styles = {
    success: 'bg-[#0B2416] text-white border-[#16A34A]/50',
    info: 'bg-[#0F7C39] text-white border-white/20',
    warning: 'bg-[#EA580C] text-white border-orange-300/50',
    danger: 'bg-[#E11D48] text-white border-rose-300/50',
  };

  const icons = {
    success: CheckCircle2,
    info: Info,
    warning: AlertCircle,
    danger: Siren,
  };

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => {
          const Icon = icons[t.type];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-2xl border shadow-2xl ${styles[t.type]}`}
            >
              <Icon className="w-4 h-4 shrink-0 mt-0.5 text-[#84CC16]" />
              <span className="text-xs sm:text-sm font-medium leading-snug flex-1">{t.text}</span>
              <button
                onClick={() => dismissToast(t.id)}
                aria-label="Đóng thông báo"
                className="opacity-70 hover:opacity-100 transition p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
