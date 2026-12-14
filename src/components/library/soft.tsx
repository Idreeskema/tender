"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tabs, type TabItem } from "@/components/ui";

/**
 * Soft-UI helpers shared by the Library, FOIA and Settings screens (they live here because those three
 * folders are the only ones this work may touch). cn() is plain clsx, so every override of a shared
 * utility uses the `!` suffix or an arbitrary variant, which sorts after the base utilities.
 */

/** Card with a 16px semibold title row (caption under it, an optional pill or action at right). */
export function SoftCard({
  id,
  title,
  meta,
  action,
  children,
  className,
  flush,
  as: As = "section",
}: {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** No side or bottom padding on the body, for tables that bring their own inset. */
  flush?: boolean;
  as?: "section" | "div" | "aside";
}) {
  return (
    <As aria-labelledby={id} className={cn("min-w-0 rounded-r4 border border-border bg-surface shadow-card", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 md:px-6 md:pt-6">
        <div className="min-w-0 flex-1 basis-56">
          <h2 id={id} className="type-title-m text-heading">
            {title}
          </h2>
          {meta ? <p className="type-caption mt-0.5 text-text-3">{meta}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
      </div>
      <div className={cn("pt-4 md:pt-5", flush ? "pb-0" : "px-5 pb-5 md:px-6 md:pb-6")}>{children}</div>
    </As>
  );
}

/* ------------------------------------------------------------------ tabs */

const TAB_CLASS = [
  "gap-1! border-b-0! p-1",
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "[&>button]:mb-0 [&>button]:h-9 [&>button]:rounded-full [&>button]:border-b-0 [&>button]:px-3 xl:[&>button]:px-3.5 [&>button]:text-[13px]",
  "[&>button]:text-text-2 [&>button:hover]:bg-surface [&>button:hover]:text-text-1",
  "[&>button[aria-selected=true]]:bg-accent-button [&>button[aria-selected=true]]:text-white",
  "[&>button[aria-selected=true]_span]:text-white/75",
].join(" ");

/**
 * Soft pill tabs: the selected tab is a near-black pill. Wraps the shared Tabs (roving tabindex, arrows,
 * Home and End). When the strip overflows (phones) the clipped edge fades out so it reads as scrollable.
 */
export function PillTabs({
  tabs,
  value,
  onChange,
  label,
  idBase,
  className,
  wrap,
}: {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  idBase: string;
  className?: string;
  /** Wrap onto a second row instead of scrolling. For strips that must show every label at tablet width. */
  wrap?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  useEffect(() => {
    const list = ref.current?.querySelector<HTMLElement>('[role="tablist"]');
    if (!list) return;
    const measure = () =>
      setEdge({
        left: list.scrollLeft > 2,
        right: list.scrollLeft + list.clientWidth < list.scrollWidth - 2,
      });
    // The observer fires once on observe, so the initial state is measured without a direct call here.
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    list.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      list.removeEventListener("scroll", measure);
    };
  }, []);

  const mask = wrap ? undefined : `linear-gradient(to right, ${edge.left ? "transparent, #000 36px" : "#000, #000 0"}, ${
    edge.right ? "#000 calc(100% - 36px), transparent" : "#000 100%, #000"
  })`;

  return (
    <div ref={ref} className={className} style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <Tabs tabs={tabs} value={value} onChange={onChange} aria-label={label} idBase={idBase} className={cn(TAB_CLASS, wrap && "flex-wrap!")} />
    </div>
  );
}

/* --------------------------------------------------------------- controls */

/** White pill select: pass as className on <Select>; the trigger button is its first real child. */
export const pillSelect =
  "[&>button]:h-9 [&>button]:rounded-full [&>button]:px-4 [&>button]:text-[13px] [&>button]:font-medium";

/** Pill search input: pass as className on <Input> (with a leftIcon). */
export const pillSearch = "h-9! rounded-full! pl-10! text-[13px]!";

/* ----------------------------------------------------------------- tables */

/** Header cell tint with a rounded top: first and last cells carry the radius. */
export const thSoft = "border-b-0! bg-bg! first:rounded-l-[14px] last:rounded-r-[14px]";

/** Row with faint dividers and a rounded wash on hover. */
export const trSoft = [
  "hover:bg-transparent!",
  "[&>td:first-child]:rounded-l-[14px] [&>td:last-child]:rounded-r-[14px]",
  "hover:[&>td]:bg-bg hover:[&>td]:border-transparent focus-visible:[&>td]:bg-bg",
  "[&:last-child>td]:border-b-0",
].join(" ");

/** Inset for a ui <Table>: the card supplies the padding so the tinted header floats inside it. */
export const tableInset = "px-3 pb-3 md:px-4 md:pb-4";

/** Footer line under a table, aligned with the cell text. */
export const footerSoft = "border-t-0! px-5! pb-5! md:px-6!";
