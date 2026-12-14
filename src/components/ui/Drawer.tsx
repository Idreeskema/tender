"use client";

import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { ICON } from "./icons";
import { useIsClient, useModalLayer } from "./use-layer";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /** Header title (also the accessible name). */
  title: ReactNode;
  /** Small mono line above the title, e.g. a solicitation ID. */
  eyebrow?: ReactNode;
  /** Header actions placed left of the close button (e.g. Watch, Open full page). */
  actions?: ReactNode;
  /** Sticky footer (e.g. Move to Bid / No-bid). */
  footer?: ReactNode;
  children: ReactNode;
  /** Modal drawers trap focus, show a scrim, and make the page inert. Default true. */
  modal?: boolean;
  className?: string;
}

/** Right drawer, 560px min, L2 elevation, radius 0. Esc closes, focus is trapped and restored. */
export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  actions,
  footer,
  children,
  modal = true,
  className,
}: DrawerProps) {
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  const isClient = useIsClient();
  useModalLayer(open, onClose, ref, modal);

  if (!isClient || !open) return null;

  return createPortal(
    <div>
      {modal && (
        <div
          className="fixed inset-0 z-drawer bg-scrim animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        ref={ref}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "fixed inset-y-0 right-0 z-drawer flex w-[min(100vw,36rem)] min-w-[min(100vw,35rem)] flex-col",
          "bg-surface shadow-l2 rounded-l-r7 animate-drawer-in outline-none",
          className,
        )}
      >
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <div className="min-w-0 flex-1">
            {eyebrow && <div className="type-num-s text-text-3 truncate">{eyebrow}</div>}
            <h2 id={titleId} className="type-title-m truncate text-text-1">
              {title}
            </h2>
          </div>
          {actions}
          <Button variant="ghost" iconOnly aria-label="Close" onClick={onClose} data-autofocus>
            <X {...ICON} />
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="shrink-0 border-t border-border bg-surface px-4 py-3">{footer}</footer>}
      </aside>
    </div>,
    document.body,
  );
}
