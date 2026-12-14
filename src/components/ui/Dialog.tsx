"use client";

import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { ICON } from "./icons";
import { useIsClient, useModalLayer } from "./use-layer";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** One or two plain sentences under the title. */
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons, right-aligned. Put the primary action last. */
  footer?: ReactNode;
  /** "md" 480px (default), "lg" 640px. */
  size?: "md" | "lg";
  /** Use "alertdialog" for destructive confirmations. */
  role?: "dialog" | "alertdialog";
  className?: string;
}

/** Centered dialog, 480px, radius 6, L2 elevation with scrim. */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  role = "dialog",
  className,
}: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const isClient = useIsClient();
  useModalLayer(open, onClose, ref, true);

  if (!isClient || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-dialog flex items-start justify-center overflow-y-auto p-4 sm:items-center">
      <div className="fixed inset-0 bg-scrim animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          "relative my-8 w-full rounded-r7 bg-surface shadow-l2 animate-dialog-in outline-none",
          size === "md" ? "max-w-[30rem]" : "max-w-[40rem]",
          className,
        )}
      >
        <div className="flex items-start gap-3 px-5 pt-5">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="type-title-m text-heading">
              {title}
            </h2>
            {description && (
              <p id={descId} className="type-body mt-1 text-text-2">
                {description}
              </p>
            )}
          </div>
          <Button variant="ghost" iconOnly aria-label="Close" onClick={onClose} className="-mt-1 -mr-2">
            <X {...ICON} />
          </Button>
        </div>
        {children && <div className="px-5 py-4">{children}</div>}
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>
        )}
        {!children && !footer && <div className="h-4" />}
      </div>
    </div>,
    document.body,
  );
}
