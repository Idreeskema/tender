"use client";

import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { ALL_NAV, PALETTE_EVENT } from "./nav";
import { OPPORTUNITY_COMMANDS } from "./palette-data";

type Command = { id: string; group: string; label: string; hint?: string; href: string; keywords?: string };

const ACTIONS: Command[] = [
  { id: "a-new-alert", group: "Actions", label: "Create alert from current search", href: "/alerts", keywords: "saved search new" },
  { id: "a-filter-sb", group: "Actions", label: "Opportunities: small business set-aside only", href: "/opportunities?setAside=SB", keywords: "filter" },
  { id: "a-closing", group: "Actions", label: "Opportunities: closing in 7 days", href: "/opportunities?due=7", keywords: "filter due" },
  { id: "a-strong", group: "Actions", label: "Opportunities: winnability 75 and above", href: "/opportunities?minScore=75", keywords: "filter score strong" },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const list = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      ...ALL_NAV.map((n) => ({ id: `n-${n.href}`, group: "Go to", label: n.label, href: n.href })),
      ...ACTIONS,
      ...OPPORTUNITY_COMMANDS,
    ],
    [],
  );

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return commands.filter((c) => c.group !== "Opportunities").concat(commands.filter((c) => c.group === "Opportunities").slice(0, 4));
    const words = t.split(/\s+/);
    return commands
      .filter((c) => {
        const hay = `${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      })
      .slice(0, 30);
  }, [q, commands]);

  useEffect(() => {
    const show = () => {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setQ("");
      setActive(0);
      setOpen(true);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener(PALETTE_EVENT, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(PALETTE_EVENT, show);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const close = () => {
    setOpen(false);
    returnFocus.current?.focus();
  };
  const run = (c: Command | undefined) => {
    if (!c) return;
    setOpen(false);
    router.push(c.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  let lastGroup = "";
  // Portal to body so the palette stays interactive above an open (modal, page-inert) drawer.
  return createPortal(
    <div className="fixed inset-0 z-dialog flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKey}>
      <button type="button" tabIndex={-1} aria-label="Close command palette" className="absolute inset-0 animate-fade-in bg-scrim" onClick={close} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-[560px] animate-dialog-in overflow-hidden rounded-r5 bg-surface shadow-l2"
      >
        <div className="flex h-14 items-center gap-2.5 border-b border-border px-4">
          <Search size={16} strokeWidth={1.5} absoluteStrokeWidth className="text-text-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[active] ? `pal-${results[active].id}` : undefined}
            aria-label="Search commands, pages and opportunities"
            placeholder="Search pages, opportunities, actions"
            className="type-body h-full flex-1 bg-transparent text-text-1 outline-none"
          />
          <kbd className="type-num-s rounded-r1 border border-border-strong px-1.5 text-text-3">Esc</kbd>
        </div>
        <ul ref={list} id="palette-list" role="listbox" className="max-h-[360px] overflow-y-auto px-2 py-2">
          {results.length === 0 && (
            <li className="type-body-s px-2 py-4 text-text-2">
              Nothing matches &ldquo;{q}&rdquo;. Try an agency, solicitation number, or NAICS code.
            </li>
          )}
          {results.map((c, i) => {
            const head = c.group !== lastGroup;
            lastGroup = c.group;
            return (
              <li key={c.id} role="presentation">
                {head && <div className="type-caption px-2 pb-1 pt-2 font-semibold text-text-3">{c.group}</div>}
                <div
                  id={`pal-${c.id}`}
                  data-idx={i}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(c)}
                  className={cn(
                    "type-body-s flex h-9 cursor-pointer items-center gap-3 rounded-r2 px-2",
                    i === active ? "bg-accent-tint text-accent" : "text-text-1",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{c.label}</span>
                  {c.hint && <span className="type-num-s truncate text-text-3">{c.hint}</span>}
                  {i === active && <CornerDownLeft size={14} strokeWidth={1.5} absoluteStrokeWidth className="text-text-3" />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="type-caption flex h-10 items-center gap-4 border-t border-border bg-surface-2 px-4 text-text-3">
          <span><kbd className="type-num-s">Up/Down</kbd> move</span>
          <span><kbd className="type-num-s">Enter</kbd> open</span>
          <span><kbd className="type-num-s">Esc</kbd> close</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
