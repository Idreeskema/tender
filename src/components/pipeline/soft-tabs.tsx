"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SoftTabItem {
  id: string;
  label: ReactNode;
  /** Mono count after the label. */
  count?: number | string;
}

/**
 * Pill tabs in a soft gray track: the selected tab is a white pill. Same contract as the shared
 * <Tabs> (roving tabindex, arrows, Home and End move and activate, ids `${idBase}-tab-${id}` and
 * `${idBase}-panel-${id}`). With `wrap`, the pills wrap onto a second row so every label stays visible
 * in a narrow pane instead of being clipped.
 */
export function SoftTabs({
  tabs,
  value,
  onChange,
  idBase = "tabs",
  wrap = false,
  className,
  ...aria
}: {
  tabs: SoftTabItem[];
  value: string;
  onChange: (id: string) => void;
  "aria-label": string;
  idBase?: string;
  wrap?: boolean;
  className?: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={aria["aria-label"]}
      onKeyDown={onKeyDown}
      className={cn(
        "gap-1 p-1",
        wrap ? "flex flex-wrap rounded-[20px] bg-bg" : "inline-flex max-w-full overflow-x-auto rounded-full bg-bg",
        className,
      )}
    >
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`${idBase}-tab-${t.id}`}
            aria-selected={on}
            aria-controls={`${idBase}-panel-${t.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium leading-5 whitespace-nowrap transition-colors duration-[120ms]",
              on ? "bg-surface text-heading [box-shadow:var(--shadow-raise)]" : "text-text-2 hover:text-text-1",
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
