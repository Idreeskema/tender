"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";

export interface ToastItem {
  id: number;
  message: string;
  undo?: () => void;
  /** A link shown after the message, such as "View pipeline". */
  link?: { label: string; href: string };
}

/** Confirmations only. aria-live polite, auto-dismiss after 6s (5s minimum per brief), does not steal focus. */
export function useToasts() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);
  const push = useCallback(
    (message: string, undo?: () => void, link?: { label: string; href: string }) => {
      const id = ++seq.current;
      setItems((l) => [...l.slice(-2), { id, message, undo, link }]);
      setTimeout(() => dismiss(id), 6000);
    },
    [dismiss],
  );
  return { items, push, dismiss };
}

export function Toaster({ items, dismiss }: { items: ToastItem[]; dismiss: (id: number) => void }) {
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-4 z-toast flex flex-col items-center gap-2 px-4 md:inset-x-auto md:left-[calc(50%+110px)] md:-translate-x-1/2">
      {items.map((t) => (
        <div key={t.id} className="type-body-s pointer-events-auto flex animate-popover-in items-center gap-4 rounded-r3 bg-text-1 py-2 pl-4 pr-2 text-white shadow-l1">
          <span>{t.message}</span>
          {t.link && (
            <Link href={t.link.href} className="type-label whitespace-nowrap rounded-r2 px-2 py-1 text-white underline underline-offset-2 hover:bg-text-2 hover:text-white">
              {t.link.label}
            </Link>
          )}
          {t.undo && (
            <button
              type="button"
              onClick={() => {
                t.undo?.();
                dismiss(t.id);
              }}
              className="type-label whitespace-nowrap rounded-r2 px-2 py-1 text-white underline underline-offset-2 hover:bg-text-2"
            >
              Undo
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
