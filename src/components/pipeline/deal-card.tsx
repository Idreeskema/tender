"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarClock, Check, GripVertical, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { daysUntil, formatCurrencyCompact, formatDateShort } from "@/lib/format";
import { ICON, ICON_14, ScoreMeter, StatusChip } from "@/components/ui";
import { Avatar } from "./bits";
import { raised } from "./soft";
import { STAGES, type Deal, type Stage } from "./data";

export function DueCell({ deal }: { deal: Deal }) {
  if (deal.stage === "submitted" || deal.stage === "won") {
    return (
      <span className="type-caption whitespace-nowrap text-text-3">
        {deal.stage === "won" ? "Awarded" : "Submitted"}{" "}
        <span className="type-num-s text-text-2">{formatDateShort(deal.closed ?? deal.due)}</span>
      </span>
    );
  }
  const n = daysUntil(deal.due);
  const soon = n >= 0 && n <= 7;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="type-num-s text-text-1">{formatDateShort(deal.due)}</span>
      {n < 0 ? (
        <StatusChip tone="danger">Overdue</StatusChip>
      ) : soon ? (
        <StatusChip tone="warning">Due in {n} {n === 1 ? "day" : "days"}</StatusChip>
      ) : (
        <span className="type-num-s text-text-3">in {n}d</span>
      )}
    </span>
  );
}

/** "More" menu that moves a deal to another stage. Opens upward when the scroll region would clip it. */
export function MoveMenu({
  deal,
  onMove,
  align = "right",
  className,
}: {
  deal: Deal;
  onMove: (to: Stage) => void;
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  function toggle() {
    if (!open && ref.current) {
      const r = ref.current.getBoundingClientRect();
      const clip = ref.current.closest('[role="region"]')?.getBoundingClientRect();
      const bottom = Math.min(window.innerHeight, clip?.bottom ?? Infinity);
      setUp(bottom - r.bottom < 240 && r.top - (clip?.top ?? 0) > 240);
    }
    setOpen((o) => !o);
  }

  return (
    <div
      ref={ref}
      className={cn("relative", className)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          ref.current?.querySelector("button")?.focus();
        }
      }}
    >
      <button
        type="button"
        aria-label={`Move ${deal.title} to another stage`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-r3 text-text-3 transition-colors duration-[120ms] hover:bg-surface-2 hover:text-text-1",
          open && "bg-surface-2 text-text-1",
        )}
      >
        <MoreHorizontal {...ICON} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Move to"
          className={cn(
            "animate-popover-in absolute z-popover w-48 rounded-r3 bg-surface p-1 shadow-l1",
            up ? "bottom-8" : "top-8",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          <p className="type-caption px-2 pt-1 pb-1.5 text-text-3">Move to stage</p>
          {STAGES.map((s) => {
            const current = s.id === deal.stage;
            return (
              <button
                key={s.id}
                role="menuitem"
                type="button"
                disabled={current}
                onClick={() => {
                  setOpen(false);
                  onMove(s.id);
                }}
                className={cn(
                  "type-body-s flex h-8 w-full items-center gap-2 rounded-r2 px-2 text-left text-text-1 hover:bg-surface-2",
                  "disabled:cursor-default disabled:bg-accent-tint disabled:text-chip-accent-fg",
                )}
              >
                <span className="flex w-4 justify-center">{current && <Check {...ICON_14} aria-hidden />}</span>
                {s.label}
                {current && <span className="type-caption ml-auto text-text-3">Current</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DealCard({
  deal,
  selected,
  lifted,
  onOpen,
  onMove,
  onLiftKey,
  onDragStart,
  onDragEnd,
}: {
  deal: Deal;
  selected: boolean;
  lifted: boolean;
  onOpen: () => void;
  onMove: (to: Stage) => void;
  onLiftKey: (e: React.KeyboardEvent) => void;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  return (
    <li
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", deal.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      data-deal={deal.id}
      className={cn(
        "group relative rounded-[16px] bg-surface transition-shadow duration-[120ms]",
        raised,
        selected ? "ring-2 ring-accent-solid" : "hover:shadow-l1",
        lifted && "shadow-l1 ring-2 ring-accent-solid",
      )}
    >
      <button
        type="button"
        data-grip={deal.id}
        aria-label={`Reorder ${deal.title}. Press space to lift, then left and right arrows to choose a column.`}
        aria-pressed={lifted}
        onKeyDown={onLiftKey}
        className="absolute top-2.5 left-0 z-[1] inline-flex h-6 w-3.5 cursor-grab items-center justify-center rounded-r1 text-text-3 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
      >
        <GripVertical {...ICON_14} aria-hidden />
      </button>

      <div className="px-3.5 pt-3 pb-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="type-caption truncate text-text-3" title={deal.agency}>{deal.agency}</p>
            {/* Stretched button: the whole card opens the deal. Grip and menu sit above it. */}
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Open ${deal.title}, ${deal.agency}`}
              className="type-body-s mt-0.5 line-clamp-2 text-left font-semibold text-heading after:absolute after:inset-0 after:rounded-[16px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus-ring"
              title={deal.title}
            >
              {deal.title}
            </button>
          </div>
          <MoveMenu deal={deal} onMove={onMove} className="z-[1] -mt-1 -mr-1.5" />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-text-3">
            <CalendarClock {...ICON_14} aria-hidden className="shrink-0" />
            <DueCell deal={deal} />
          </span>
          <span className="type-num font-semibold text-heading">{formatCurrencyCompact(deal.value)}</span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
          <ScoreMeter score={deal.score} />
          <Avatar name={deal.owner} size={22} />
        </div>
      </div>
    </li>
  );
}
