"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_12, ICON_14, ICON } from "./icons";
import { useOutsideClick } from "./use-layer";

export interface ChipOption {
  value: string;
  label: string;
  /** Optional mono hint after the label, e.g. a NAICS code or count. */
  hint?: string;
  /** Group name (region, category). Enables "Select all in <group>" shortcuts. */
  group?: string;
}

export interface ChipMultiSelectProps {
  options: ChipOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** "popover" (default): chips plus filter input with a checkbox list. "grid": visible toggle chips (use for all 50 states). */
  variant?: "popover" | "grid";
  placeholder?: string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** Popover variant: chips shown before collapsing to "+N more". Default 6. */
  maxVisibleChips?: number;
  /** Maximum selectable (e.g. 15 NAICS codes). */
  max?: number;
  /** Grid variant: show a ghost button per group that selects the whole group. Default true. */
  groupShortcuts?: boolean;
  /** What chips display. "value" shows option.value (e.g. TX) instead of the label. */
  chipText?: "label" | "value";
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/** Helper for labels: withCount("States", 7) -> "States (7)". */
export function withCount(label: string, n: number): string {
  return n > 0 ? `${label} (${n})` : label;
}

export function ChipMultiSelect({
  options,
  value,
  onChange,
  variant = "popover",
  placeholder = "Search",
  id,
  invalid,
  disabled,
  maxVisibleChips = 6,
  max,
  groupShortcuts = true,
  chipText = "label",
  className,
  ...aria
}: ChipMultiSelectProps) {
  const uid = useId();
  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
  const atMax = max !== undefined && value.length >= max;

  function toggle(v: string) {
    if (disabled) return;
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    else if (!atMax) onChange([...value, v]);
  }

  /* ----------------------------------------------------------- grid variant */
  if (variant === "grid") {
    const groups = groupShortcuts ? Array.from(new Set(options.map((o) => o.group).filter(Boolean) as string[])) : [];
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        {groups.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            <span className="type-caption text-text-3 mr-1">Select a region</span>
            {groups.map((g) => {
              const inGroup = options.filter((o) => o.group === g).map((o) => o.value);
              const all = inGroup.every((v) => value.includes(v));
              return (
                <button
                  key={g}
                  type="button"
                  disabled={disabled}
                  aria-pressed={all}
                  onClick={() =>
                    onChange(all ? value.filter((v) => !inGroup.includes(v)) : Array.from(new Set([...value, ...inGroup])))
                  }
                  className="type-caption h-6 rounded-r1 px-2 text-accent hover:bg-surface-2 aria-pressed:bg-accent-tint"
                >
                  {g}
                </button>
              );
            })}
            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="type-caption h-6 rounded-r1 px-2 text-text-2 hover:bg-surface-2 hover:text-text-1"
              >
                Clear
              </button>
            )}
          </div>
        )}
        <div
          id={id}
          role="group"
          aria-label={aria["aria-label"]}
          aria-describedby={aria["aria-describedby"]}
          className="flex flex-wrap gap-2"
        >
          {options.map((o) => {
            const on = value.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                disabled={disabled || (!on && atMax)}
                onClick={() => toggle(o.value)}
                title={o.label}
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-r3 border px-3 type-label transition-colors duration-[150ms]",
                  on
                    ? "border-accent-solid bg-accent-tint text-accent"
                    : "border-border-strong bg-surface text-text-1 hover:bg-surface-2",
                  "disabled:border-border disabled:bg-surface-2 disabled:text-text-3",
                )}
              >
                {on && <Check {...ICON_14} aria-hidden="true" />}
                {chipText === "value" ? o.value : o.label}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------- popover variant */
  return (
    <PopoverMulti
      {...{ uid, options, byValue, value, onChange, placeholder, id, invalid, disabled, maxVisibleChips, atMax, chipText, className, toggle }}
      aria-label={aria["aria-label"]}
      aria-describedby={aria["aria-describedby"]}
    />
  );
}

interface PopoverMultiProps {
  uid: string;
  options: ChipOption[];
  byValue: Map<string, ChipOption>;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
  maxVisibleChips: number;
  atMax: boolean;
  chipText: "label" | "value";
  className?: string;
  toggle: (v: string) => void;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

function PopoverMulti({
  uid, options, byValue, value, onChange, placeholder, id, invalid, disabled,
  maxVisibleChips, atMax, chipText, className, toggle, ...aria
}: PopoverMultiProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = `${uid}-list`;

  useOutsideClick(wrapRef, () => setOpen(false), open);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter((o) => `${o.label} ${o.value} ${o.hint ?? ""}`.toLowerCase().includes(q))
    : options;
  const safeActive = Math.min(active, Math.max(filtered.length - 1, 0));

  const chips = value.map((v) => byValue.get(v)).filter(Boolean) as ChipOption[];
  const shown = expanded ? chips : chips.slice(0, maxVisibleChips);
  const hidden = chips.length - shown.length;

  function moveActive(delta: number) {
    if (filtered.length === 0) return;
    const i = (safeActive + delta + filtered.length) % filtered.length;
    setActive(i);
    queueMicrotask(() => listRef.current?.children[i]?.scrollIntoView({ block: "nearest" }));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) setOpen(true);
        else moveActive(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) setOpen(true);
        else moveActive(-1);
        break;
      case "Enter":
        if (open && filtered[safeActive]) {
          e.preventDefault();
          toggle(filtered[safeActive].value);
        }
        break;
      case "Escape":
        if (open) {
          e.stopPropagation();
          setOpen(false);
        }
        break;
      case "Backspace":
        if (query === "" && value.length > 0) onChange(value.slice(0, -1));
        break;
    }
  }

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)}>
      <div
        onClick={() => {
          if (disabled) return;
          inputRef.current?.focus();
          setOpen(true);
        }}
        className={cn(
          "flex min-h-10 w-full cursor-text flex-wrap items-center gap-1 rounded-r2 border bg-surface px-[6px] py-[5px]",
          "transition-colors duration-[120ms] has-[input:focus]:border-focus-ring has-[input:focus]:shadow-glow",
          invalid ? "border-danger" : "border-border-strong hover:border-text-3",
          disabled && "cursor-not-allowed bg-surface-2",
        )}
      >
        {shown.map((c) => (
          <span
            key={c.value}
            className="inline-flex h-6 items-center rounded-r1 bg-accent-tint pl-2 type-caption font-medium text-accent"
          >
            {chipText === "value" ? c.value : c.label}
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${c.label}`}
              onClick={(e) => {
                e.stopPropagation();
                toggle(c.value);
              }}
              className="ml-1 flex h-6 w-6 items-center justify-center rounded-r1 hover:bg-white/60"
            >
              <X {...ICON_12} aria-hidden="true" />
            </button>
          </span>
        ))}
        {hidden > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
            }}
            className="type-caption h-6 rounded-r1 px-2 text-text-2 hover:bg-surface-2 hover:text-text-1"
          >
            +{hidden} more
          </button>
        )}
        {expanded && chips.length > maxVisibleChips && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(false);
            }}
            className="type-caption h-6 rounded-r1 px-2 text-text-2 hover:bg-surface-2 hover:text-text-1"
          >
            Show fewer
          </button>
        )}
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && filtered[safeActive] ? `${uid}-opt-${safeActive}` : undefined}
          aria-invalid={invalid || undefined}
          aria-label={aria["aria-label"]}
          aria-describedby={aria["aria-describedby"]}
          disabled={disabled}
          value={query}
          placeholder={chips.length === 0 ? placeholder : ""}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="type-body h-6 min-w-24 flex-1 bg-transparent px-1 text-text-1 outline-none! focus-visible:outline-none!"
        />
      </div>
      {open && (
        <div className="absolute left-0 top-full z-popover mt-1 w-full rounded-r3 bg-surface shadow-l1 animate-popover-in">
          <div className="flex items-center justify-between border-b border-border px-3 py-1">
            <span className="type-caption text-text-3" aria-live="polite">
              {value.length} selected{atMax ? " (maximum reached)" : ""}
            </span>
            <span className="flex gap-1">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  const next = new Set(value);
                  for (const o of filtered) next.add(o.value);
                  onChange(Array.from(next));
                }}
                className="type-caption h-6 rounded-r1 px-2 text-accent hover:bg-surface-2"
              >
                {q ? "Select all matches" : "Select all"}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChange([])}
                className="type-caption h-6 rounded-r1 px-2 text-accent hover:bg-surface-2"
              >
                Clear
              </button>
            </span>
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            className="max-h-64 overflow-auto py-1"
          >
            {filtered.length === 0 && (
              <li className="px-3 py-2 type-body-s text-text-3">No match for &ldquo;{query}&rdquo;.</li>
            )}
            {filtered.map((o, i) => {
              const on = value.includes(o.value);
              return (
                <li
                  key={o.value}
                  id={`${uid}-opt-${i}`}
                  role="option"
                  aria-selected={on}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => setActive(i)}
                  onClick={() => toggle(o.value)}
                  className={cn(
                    "flex min-h-8 cursor-pointer items-center gap-2 px-3 type-body-s text-text-1",
                    i === safeActive && "bg-surface-2",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-r1 border-2",
                      on ? "border-accent-solid bg-accent-solid text-white" : "border-border-strong bg-surface",
                    )}
                  >
                    {on && <Check {...ICON} size={12} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="type-num-s text-text-3">{o.hint}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
