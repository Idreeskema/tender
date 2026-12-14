"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";

export interface ToastOptions {
  message: ReactNode;
  /** e.g. "Undo". Actions must also exist elsewhere in the UI. */
  actionLabel?: string;
  onAction?: () => void;
  /** ms before auto-dismiss. Default 5000 (6000 when there is an action). */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

const ToastContext = createContext<{ toast: (t: ToastOptions) => void } | null>(null);

/** Wrap the app (or a layout) once. Toasts are confirmations only; aria-live polite; never steal focus. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((cur) => cur.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (t: ToastOptions) => {
      const id = ++counter.current;
      setItems((cur) => [...cur, { ...t, id }]);
      timers.current.set(id, setTimeout(() => dismiss(id), t.duration ?? (t.actionLabel ? 6000 : 5000)));
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((h) => clearTimeout(h));
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed bottom-4 left-4 z-toast flex max-w-[calc(100vw-2rem)] flex-col gap-2"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-3 rounded-r4 bg-surface py-2 pl-4 pr-2 shadow-l1 animate-popover-in"
          >
            <span className="type-body-s text-text-1">{t.message}</span>
            {t.actionLabel && (
              <Button
                variant="ghost"
                size="sm"
                className="text-accent!"
                onClick={() => {
                  t.onAction?.();
                  dismiss(t.id);
                }}
              >
                {t.actionLabel}
              </Button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx.toast;
}
