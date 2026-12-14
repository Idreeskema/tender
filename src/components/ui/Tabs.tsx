"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: ReactNode;
  /** Mono count after the label. */
  count?: number | string;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name for the tablist. */
  "aria-label": string;
  /** Prefix shared with <TabPanel idBase>. Default "tabs". */
  idBase?: string;
  className?: string;
}

/** Segmented pill tabs. Roving tabindex; arrows, Home, End move and activate. */
export function Tabs({ tabs, value, onChange, idBase = "tabs", className, ...aria }: TabsProps) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((t) => !t.disabled);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = enabled.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const t = enabled[next];
    onChange(t.id);
    refs.current[t.id]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={aria["aria-label"]}
      onKeyDown={onKeyDown}
      className={cn("inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-white/70 p-1", className)}
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            aria-selected={active}
            aria-controls={`${idBase}-panel-${t.id}`}
            tabIndex={active ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.id)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 type-label transition-[background-color,box-shadow,color] duration-[150ms]",
              active ? "bg-surface text-heading shadow-raise" : "text-text-2 hover:bg-white/60 hover:text-text-1",
              "disabled:text-text-3 disabled:hover:text-text-3",
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="type-num-s text-text-3">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export interface TabPanelProps {
  id: string;
  /** The active tab id (same `value` you give Tabs). Renders nothing unless it matches `id`. */
  value: string;
  idBase?: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ id, value, idBase = "tabs", children, className }: TabPanelProps) {
  if (id !== value) return null;
  return (
    <div role="tabpanel" id={`${idBase}-panel-${id}`} aria-labelledby={`${idBase}-tab-${id}`} tabIndex={0} className={className}>
      {children}
    </div>
  );
}
