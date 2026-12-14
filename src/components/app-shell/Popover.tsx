"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** Dismissing floating layer (menu, popover). Closes on outside click and Esc. */
export function Popover({
  open,
  onClose,
  anchorRef,
  children,
  className,
  label,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  children: ReactNode;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchorRef.current?.contains(t)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        anchorRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open, onClose, anchorRef]);
  if (!open) return null;
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className={cn(
        "absolute z-popover animate-popover-in rounded-r3 bg-surface p-1 shadow-l1",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  href,
  icon,
  meta,
  selected,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  meta?: ReactNode;
  selected?: boolean;
}) {
  const cls = cn(
    "type-body-s flex h-9 w-full items-center gap-2 rounded-r2 px-2 text-left text-text-1 transition-colors duration-[120ms] hover:bg-surface-2 hover:text-text-1 hover:no-underline",
    selected && "bg-accent-tint text-accent hover:bg-accent-tint hover:text-accent",
  );
  const inner = (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {meta && <span className="type-caption text-text-3">{meta}</span>}
    </>
  );
  if (href)
    return (
      <Link href={href} role="menuitem" className={cls} onClick={onClick}>
        {inner}
      </Link>
    );
  return (
    <button type="button" role="menuitem" className={cls} onClick={onClick}>
      {inner}
    </button>
  );
}
