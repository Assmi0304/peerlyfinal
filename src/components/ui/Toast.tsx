import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils/cn';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

export type ToastFn = {
  (options: Omit<ToastItem, 'id'>): void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
};

interface ToastContextType {
  toast: ToastFn;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const baseToast = useCallback(({ type, title, description, duration = 4000 }: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { id, type, title, description, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        dismiss(id);
      }, duration);
    }
  }, [dismiss]);

  const success = useCallback((title: string, description?: string) => {
    baseToast({ type: 'success', title, description });
  }, [baseToast]);

  const error = useCallback((title: string, description?: string) => {
    baseToast({ type: 'error', title, description });
  }, [baseToast]);

  const warning = useCallback((title: string, description?: string) => {
    baseToast({ type: 'warning', title, description });
  }, [baseToast]);

  const info = useCallback((title: string, description?: string) => {
    baseToast({ type: 'info', title, description });
  }, [baseToast]);

  const toast: ToastFn = Object.assign(
    (options: Omit<ToastItem, 'id'>) => baseToast(options),
    { success, error, warning, info }
  );

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info, dismiss }}>
      {children}
      {/* Toast Container Floating */}
      <div 
        aria-live="assertive"
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastCard key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastCard: React.FC<{ item: ToastItem; onDismiss: () => void }> = ({ item, onDismiss }) => {
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    info: <Info className="w-4 h-4 text-[#3B82FF]" />,
  };

  const borders = {
    success: 'border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]',
    error: 'border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.1)]',
    warning: 'border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)]',
    info: 'border-[#2563FF]/30 shadow-[0_0_15px_rgba(37,99,255,0.1)]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-[#0B0D10] border text-white shadow-xl',
        borders[item.type]
      )}
    >
      <div className="shrink-0 mt-0.5">{icons[item.type]}</div>
      <div className="flex-1 min-w-0">
        <h5 className="text-xs font-semibold tracking-tight text-white">{item.title}</h5>
        {item.description && (
          <p className="text-[11px] text-[#A7ADB5] mt-0.5 leading-relaxed">{item.description}</p>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="shrink-0 p-1 -mr-1 rounded-md text-[#8E97A4] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};
