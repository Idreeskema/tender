"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON } from "./icons";
import { controlBase, controlHeight, type ControlSize } from "./styles";
import { useOutsideClick } from "./use-layer";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  /** Controlled value. Use "" for no selection. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  size?: ControlSize;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/** Single select with an L1 listbox popover. Arrows, Home/End, Enter/Space, Esc, type-ahead. */
export function Select({
  options,
  value,
  onChange,
  placeholder = "Select",
  id,
  name,
  disabled,
  invalid,
  required,
  size = "md",
  className,
  ...aria
}: SelectProps) {
  const uid = useId();
  const listId = `${uid}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", t: 0 });

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useOutsideClick(wrapRef, () => setOpen(false), open);

  function openList() {
    if (disabled) return;
    setActive(Math.max(0, selectedIndex));
    setOpen(true);
  }

  function move(delta: number) {
    let i = active;
    for (let n = 0; n < options.length; n++) {
      i = (i + delta + options.length) % options.length;
      if (!options[i].disabled) break;
    }
    setActive(i);
    queueMicrotask(() =>
      listRef.current?.children[i]?.scrollIntoView({ block: "nearest" }),
    );
  }

  function choose(i: number) {
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList();
        else move(1);
        return;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList();
        else move(-1);
        return;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        return;
      case "End":
        if (open) { e.preventDefault(); setActive(options.length - 1); }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!open) openList();
        else choose(active);
        return;
      case "Escape":
        if (open) { e.stopPropagation(); setOpen(false); }
        return;
      case "Tab":
        setOpen(false);
        return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now();
      const t = typed.current;
      t.text = now - t.t > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
      t.t = now;
      const from = t.text.length === 1 ? (open ? active : selectedIndex) + 1 : open ? active : Math.max(selectedIndex, 0);
      for (let n = 0; n < options.length; n++) {
        const i = (from + n) % options.length;
        if (!options[i].disabled && options[i].label.toLowerCase().startsWith(t.text)) {
          if (open) setActive(i);
          else onChange(options[i].value);
          break;
        }
      }
    }
  }

  return (
    <div ref={wrapRef} className={cn("relative w-full", className)}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${uid}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        aria-label={aria["aria-label"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(controlBase, controlHeight[size], "flex items-center justify-between gap-2 text-left")}
      >
        <span className={cn("truncate", !selected && "text-text-3")}>{selected?.label ?? placeholder}</span>
        <ChevronDown {...ICON} className="shrink-0 text-text-2" aria-hidden="true" />
      </button>
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          className="absolute left-0 top-full z-popover mt-1 max-h-72 w-full min-w-48 overflow-auto rounded-r3 bg-surface py-1 shadow-l1 animate-popover-in"
        >
          {options.map((o, i) => {
            const isSel = o.value === value;
            return (
              <li
                key={o.value}
                id={`${uid}-opt-${i}`}
                role="option"
                aria-selected={isSel}
                aria-disabled={o.disabled || undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(i)}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 px-2 type-body-s text-text-1",
                  isSel && "bg-accent-tint",
                  i === active && !isSel && "bg-surface-2",
                  o.disabled && "cursor-not-allowed text-text-3",
                )}
              >
                <span className="flex w-4 shrink-0 justify-center text-accent">
                  {isSel && <Check {...ICON} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{o.label}</span>
                  {o.description && <span className="block type-caption text-text-3">{o.description}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
