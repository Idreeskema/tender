import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Soft-UI building blocks for Pipeline, Proposals, the proposal workspace and the two full-screen
 * flows. Local copies of the Overview patterns (src/components/overview/soft.tsx), kept here so this
 * area does not depend on another folder. Cards are `rounded-r6 bg-surface shadow-raise`; the soft
 * scope strips their hairline border.
 */

/** Compact toolbar row that replaces the in-page title: caption at the left, actions at the right. */
export function Toolbar({ caption, children, className }: { caption?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 md:mb-5", className)}>
      <p className="type-body-s min-w-0 flex-1 basis-60 text-text-3">{caption}</p>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

/** White card. Pass `p-5 md:p-6` for padded content, or none for flush tables. */
export function SoftCard({
  children,
  className,
  as: As = "section",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "aside";
  "aria-labelledby"?: string;
  "aria-label"?: string;
  id?: string;
}) {
  return (
    <As className={cn("min-w-0 rounded-r6 border border-border bg-surface shadow-raise", className)} {...rest}>
      {children}
    </As>
  );
}

/** Card header row: 16px semibold title and optional caption at left, an action (pill) at right. */
export function CardHead({
  id,
  title,
  meta,
  action,
  className,
}: {
  id?: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-start justify-between gap-3", className)}>
      <div className="min-w-0 flex-1">
        <h2 id={id} className="type-title-m text-heading">
          {title}
        </h2>
        {meta ? <p className="type-caption mt-0.5 text-text-3">{meta}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}

/** Apply to the className of <Select>: turns its button into a white pill with a hairline border. */
export const pillSelect =
  "[&>button]:h-9! [&>button]:rounded-full! [&>button]:pl-4! [&>button]:pr-3! [&>button]:text-[13px]! [&>button]:font-medium! [&>button]:leading-5!";

/** Apply to the className of <Input size="sm"> for a pill search field (pair with leftIcon). */
export const pillInput = "h-9! rounded-full! pl-10! pr-4! text-[13px]!";

/** Pill chip button used for filters. Selected = near-black pill, idle = white pill with a hairline. */
export function pillToggle(on: boolean, compact = false) {
  return cn(
    "inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-colors duration-[120ms]",
    compact ? "h-7 px-2.5 text-[12px] leading-4" : "h-8 px-3 text-[13px] leading-5",
    on
      ? "border-accent-button bg-accent-button text-white"
      : "border-border-strong bg-surface text-text-1 hover:bg-bg",
  );
}

/** Soft segmented control shell (white pill track). Children are `segment()` buttons. */
export const segmentTrack = "inline-flex h-9 items-center gap-0.5 rounded-full border border-border-strong bg-surface p-0.5";

export function segment(on: boolean) {
  return cn(
    "inline-flex h-7 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium leading-5 whitespace-nowrap transition-colors duration-[120ms]",
    on ? "bg-accent-button text-white" : "text-text-2 hover:bg-bg hover:text-text-1",
  );
}

/** Hairline white pill for secondary links and buttons that are not <Button>. */
export const pillButton =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 text-[13px] font-medium leading-5 whitespace-nowrap text-text-1 transition-colors duration-[120ms] hover:bg-bg hover:no-underline";

/** Uppercase-free section label inside a card. */
export const softLabel = "type-caption font-semibold text-text-2";

/** Shadow for small floating raised elements (deal cards): uses the soft scope's `--shadow-raise`. */
export const raised = "[box-shadow:var(--shadow-raise)]";

/** Table header cell: soft tint, no hairline. Round the first and last cell of the row with `thFirst` / `thLast`. */
export const thSoft = "border-b-0! bg-bg!";
export const thFirst = "pl-4! rounded-l-[14px]";
export const thLast = "pr-4! rounded-r-[14px]";
/** Table row: faint divider, rounded wash on hover (pair the first and last cell with `tdFirst` / `tdLast`). */
export const trSoft = "hover:bg-transparent! [&:hover>td]:bg-bg [&>td]:border-border/70";
export const tdFirst = "pl-4 rounded-l-[14px]";
export const tdLast = "pr-4 rounded-r-[14px]";
