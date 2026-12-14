"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useIsClient } from "@/components/ui";

/**
 * Local floating layers (the shared set has no menu or popover).
 * - RowMenu: portaled, fixed-position menu so it is not clipped by a scrolling table.
 * - InlinePopover: absolutely positioned panel for toolbars that are not inside a scroll container.
 */

interface Pos {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

export function RowMenu({
  label,
  trigger,
  children,
  width = 224,
}: {
  label: string;
  /** Render the trigger button. Spread `props` onto it. */
  trigger: (p: { ref: React.RefObject<HTMLButtonElement | null>; props: React.ButtonHTMLAttributes<HTMLButtonElement>; open: boolean }) => ReactNode;
  children: (close: () => void) => ReactNode;
  width?: number;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const isClient = useIsClient();
  const open = pos !== null;

  const close = useCallback(() => setPos(null), []);

  const toggle = () => {
    if (open) return close();
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    // The app renders under CSS zoom (see globals.css), and fixed offsets are scaled by it, so convert on-screen px to CSS px.
    const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const below = window.innerHeight - r.bottom;
    const horiz: Pos = r.right - width * z < 8 ? { left: Math.max(8, r.left) / z } : { right: Math.max(8, window.innerWidth - r.right) / z };
    setPos(below < 260 && r.top > below ? { ...horiz, bottom: (window.innerHeight - r.top) / z + 4 } : { ...horiz, top: r.bottom / z + 4 });
  };

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || btn.current?.contains(t)) return;
      close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
        btn.current?.focus();
      } else if (e.key === "Tab") close();
    };
    const away = () => close();
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key, true);
    window.addEventListener("resize", away);
    window.addEventListener("scroll", away, true);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("resize", away);
      window.removeEventListener("scroll", away, true);
    };
  }, [open, close]);

  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  return (
    <>
      {trigger({
        ref: btn,
        open,
        props: {
          "aria-haspopup": "menu",
          "aria-expanded": open,
          onClick: (e) => {
            e.stopPropagation();
            toggle();
          },
        },
      })}
      {isClient &&
        open &&
        createPortal(
          <div
            ref={panel}
            role="menu"
            aria-label={label}
            onKeyDown={onPanelKey}
            onClick={(e) => e.stopPropagation()}
            style={{ ...pos, width }}
            className="fixed z-popover animate-popover-in rounded-r3 bg-surface p-1 shadow-l1"
          >
            {children(close)}
          </div>,
          document.body,
        )}
    </>
  );
}

export function MenuItem({
  children,
  onClick,
  href,
  icon,
  pressed,
  tone,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  pressed?: boolean;
  tone?: "danger";
}) {
  const cls = cn(
    "type-body-s flex h-9 w-full items-center gap-2 rounded-r2 px-2 text-left transition-colors duration-[120ms] hover:bg-surface-2 hover:no-underline focus-visible:bg-surface-2 focus-visible:outline-none",
    tone === "danger" ? "text-danger hover:text-danger" : "text-text-1 hover:text-text-1",
  );
  const inner = (
    <>
      {icon && <span className="flex w-4 shrink-0 justify-center text-text-2">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </>
  );
  if (href)
    return (
      <Link href={href} role="menuitem" className={cls} onClick={onClick}>
        {inner}
      </Link>
    );
  return (
    <button type="button" role={pressed === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={pressed} className={cls} onClick={onClick}>
      {inner}
    </button>
  );
}

export function MenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-border" />;
}

/** A button that toggles an absolutely positioned panel below it. Esc and outside click close it. */
export function InlinePopover({
  label,
  trigger,
  children,
  align = "end",
  className,
}: {
  label: string;
  trigger: (p: { props: React.ButtonHTMLAttributes<HTMLButtonElement>; open: boolean }) => ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        wrap.current?.querySelector<HTMLElement>("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key, true);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative max-sm:static">
      {trigger({ open, props: { "aria-haspopup": "dialog", "aria-expanded": open, onClick: () => setOpen((o) => !o) } })}
      {open && (
        <div
          role="dialog"
          aria-label={label}
          className={cn(
            "absolute top-full z-popover mt-1 animate-popover-in rounded-r3 bg-surface shadow-l1",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
