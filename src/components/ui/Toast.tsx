import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface ToastContextType {
  toast: (options: { title: string; message?: string; type?: 'success' | 'error' | 'info' }) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info' }: { title: string; message?: string; type?: 'success' | 'error' | 'info' }) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { id, title, message, type }]);
      setTimeout(() => removeToast(id), 4200);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider
      value={{
        toast: addToast,
        success: (title, message) => addToast({ title, message, type: 'success' }),
        error: (title, message) => addToast({ title, message, type: 'error' }),
        info: (title, message) => addToast({ title, message, type: 'info' }),
      }}
    >
      {children}
      {/* Toast viewport */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none p-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 p-3.5 rounded-sm border shadow-card text-xs',
                t.type === 'success' && 'bg-moss-bg border-moss-border text-ink',
                t.type === 'error' && 'bg-brick-bg border-brick-border text-ink',
                t.type === 'info' && 'bg-paper-raised border-rule text-ink'
              )}
            >
              {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-moss shrink-0 mt-0.5" />}
              {t.type === 'error' && <AlertCircle className="w-4 h-4 text-brick shrink-0 mt-0.5" />}
              {t.type === 'info' && <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />}

              <div className="flex-1 min-w-0">
                <h5 className="font-serif text-sm font-semibold text-ink leading-tight">{t.title}</h5>
                {t.message && (
                  <p className="font-sans text-xs text-ink-soft mt-0.5 leading-snug">{t.message}</p>
                )}
              </div>

              <button
                onClick={() => removeToast(t.id)}
                className="text-ink-faint hover:text-ink p-0.5 rounded-xs focus-visible:outline-none transition-colors"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
