"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/overview/bits";
import { SoftHeader } from "@/components/overview/soft";

/**
 * Soft-UI helpers shared by Opportunities, Alerts and Pre-bid. Kept local to these routes; the shared
 * pieces (Card, SoftHeader, pillBase) come from the Overview.
 */

/** Page toolbar: caption at the left, actions at the right. Replaces the old title row. */
export function Toolbar({ caption, children, className }: { caption?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-3 pb-4 md:pb-5", className)}>
      {caption ? <p className="type-body-s min-w-0 flex-1 basis-64 text-text-3">{caption}</p> : <span className="flex-1" />}
      {children ? <div className="flex flex-wrap items-center gap-2 max-md:w-full">{children}</div> : null}
    </div>
  );
}

/** Big white card with a soft header row (title left, optional pill or action right). */
export function SoftCard({
  id,
  title,
  meta,
  action,
  children,
  className,
  as = "section",
}: {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  as?: "section" | "div" | "aside" | "article";
}) {
  return (
    <Card as={as} aria-labelledby={id} className={cn("p-5 md:p-6", className)}>
      <SoftHeader id={id} title={title} meta={meta} action={action} />
      {children}
    </Card>
  );
}

/**
 * Table styling for tables that live inside a card: tinted, fully rounded header row, faint row dividers,
 * rounded cells. Cells keep their own `border-b border-border`; this only adds corners and hover.
 */
export const softTable =
  "w-full border-separate border-spacing-0 text-left " +
  "[&_thead_th]:bg-surface-2 [&_thead_th:first-child]:rounded-l-[14px] [&_thead_th:last-child]:rounded-r-[14px] " +
  "[&_tbody_tr:last-child>*]:border-b-transparent";

/** Rounded hover wash for rows of a `softTable`. Add it to the table when rows have no state colour of their own. */
export const softHover =
  "[&_tbody_tr:hover>*]:border-b-transparent [&_tbody_tr:hover>*]:bg-surface-2 " +
  "[&_tbody_tr:hover>*:first-child]:rounded-l-[14px] [&_tbody_tr:hover>*:last-child]:rounded-r-[14px]";

/** Put on a <tr> that carries its own state colour (selected, open): rounded wash and no divider under it. */
export const softRowOn = "*:border-b-transparent *:first:rounded-l-[14px] *:last:rounded-r-[14px]";

/** Header cell tint for tables that use `softTable`. Pair with px/pl/pr utilities. */
export const softTh = "h-10 whitespace-nowrap type-label text-text-2";

/** White pill with a hairline border for filter toolbars. */
export const pillControl =
  "type-label inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 text-text-1 transition-colors duration-[120ms] hover:bg-surface-2 aria-expanded:bg-surface-2 aria-pressed:bg-surface-2";

/** Apply to the wrapper of the shared <Select> to render its trigger as a pill. */
export const selectPill = "[&_button[role=combobox]]:rounded-full [&_button[role=combobox]]:pl-3.5 [&_button[role=combobox]]:pr-3";

/** Tinted pill used for removable filter chips and small tags. */
export const tintPill = "type-caption inline-flex h-7 items-center rounded-full bg-chip-accent-bg pl-3 pr-1 font-semibold text-chip-accent-fg";

export interface PillTab {
  id: string;
  label: string;
  count?: number | string;
}

/**
 * Soft pill tabs: a quiet track, the selected tab is a near-black pill. Roving tabindex, arrows/Home/End
 * move and activate. The strip scrolls sideways when it must and fades at the clipped edge, so no label is
 * ever cut mid-word without a visual hint. Panels use id `${idBase}-panel-${id}` and aria-labelledby
 * `${idBase}-tab-${id}`.
 */
export function PillTabs({
  tabs,
  value,
  onChange,
  label,
  idBase,
  className,
  tone = "page",
  tabIndexFor,
  controls = true,
}: {
  tabs: PillTab[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  idBase: string;
  className?: string;
  /** "page": white track with a soft shadow, for the gray canvas. "card": gray track, for use inside a card. */
  tone?: "page" | "card";
  /** Override which tab is in the tab order (used when no tab is selected, such as an Archived view). */
  tabIndexFor?: (id: string, i: number) => 0 | -1;
  /** Set false when no tabpanel with the matching id exists, so aria-controls does not dangle. */
  controls?: boolean;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const scroller = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setFade((f) => (f.left === left && f.right === right ? f : { left, right }));
  }, []);

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, tabs]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const enabled = tabs;
    const i = enabled.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft") next = i < 0 ? enabled.length - 1 : (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const t = enabled[next];
    onChange(t.id);
    refs.current[t.id]?.focus();
  }

  const mask = fade.left && fade.right
    ? "[mask-image:linear-gradient(to_right,transparent,#000_20px,#000_calc(100%-20px),transparent)]"
    : fade.right
      ? "[mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)]"
      : fade.left
        ? "[mask-image:linear-gradient(to_left,#000_calc(100%-24px),transparent)]"
        : "";

  return (
    <div className={cn("min-w-0 max-w-full", className)}>
      <div
        ref={scroller}
        onScroll={measure}
        className={cn(
          "inline-flex max-w-full overflow-x-auto rounded-full p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          tone === "page" ? "bg-surface shadow-raise" : "bg-surface-2",
          mask,
        )}
      >
        <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-0.5">
          {tabs.map((t, i) => {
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
                aria-controls={controls ? `${idBase}-panel-${t.id}` : undefined}
                tabIndex={tabIndexFor ? tabIndexFor(t.id, i) : active ? 0 : -1}
                onClick={() => onChange(t.id)}
                className={cn(
                  "type-label inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 transition-colors duration-[120ms]",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus-ring",
                  active ? "bg-accent-button text-white" : "text-text-2 hover:text-text-1",
                )}
              >
                {t.label}
                {t.count !== undefined && <span className={cn("type-num-s", active ? "text-white/75" : "text-text-3")}>{t.count}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
