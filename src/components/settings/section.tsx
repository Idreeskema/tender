import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Settings section: a big white card with a title-m header, a one-line caption, and the fields inside. */
export function Section({
  title,
  helper,
  children,
  id,
  actions,
  footer,
  flush,
  className,
  icon,
  tone = "blue",
}: {
  title: string;
  helper?: ReactNode;
  children: ReactNode;
  id: string;
  /** Right side of the header (e.g. an Invite button). */
  actions?: ReactNode;
  /** Bottom strip inside the card, on a soft tint. */
  footer?: ReactNode;
  /** No side padding on the body, for tables that bring their own inset. */
  flush?: boolean;
  className?: string;
  /** Optional lucide icon shown in a tinted tile beside the title. */
  icon?: ReactNode;
  tone?: "blue" | "violet" | "green" | "amber" | "rose" | "slate";
}) {
  return (
    <section aria-labelledby={id} className={cn("flex flex-col overflow-hidden rounded-r6 border border-border bg-surface shadow-raise", className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 md:px-6 md:pt-6">
        <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
          {icon ? <span className={`ui-tile ui-tile-${tone}`} aria-hidden>{icon}</span> : null}
          <div className="min-w-0">
            <h2 id={id} className="type-title-m text-heading">{title}</h2>
            {helper ? <p className="type-caption mt-0.5 text-text-3">{helper}</p> : null}
          </div>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      <div className={cn("flex-1 pt-4 md:pt-5", flush ? "pb-3 md:pb-4" : "px-5 pb-5 md:px-6 md:pb-6")}>{children}</div>
      {footer ? <div className="mx-3 mb-3 rounded-[20px] bg-bg px-4 py-3 md:mx-4 md:mb-4">{footer}</div> : null}
    </section>
  );
}

/** Header cell for the small settings tables: soft tint, rounded at the ends of the row. */
export const thCls =
  "type-caption h-9 bg-bg px-3 text-left font-semibold whitespace-nowrap text-text-2 first:rounded-l-[14px] last:rounded-r-[14px]";

/** Body row: faint divider under each cell, rounded wash on hover. */
export const trCls =
  "[&>td]:border-b [&>td]:border-border [&>th]:border-b [&>th]:border-border [&:last-child>td]:border-b-0 [&:last-child>th]:border-b-0 " +
  "[&>td:first-child]:rounded-l-[14px] [&>th:first-child]:rounded-l-[14px] [&>td:last-child]:rounded-r-[14px] " +
  "hover:[&>td]:bg-bg hover:[&>th]:bg-bg hover:[&>td]:border-transparent hover:[&>th]:border-transparent";

/** Scroll region that insets a small table inside its card. */
export const tableWrap = "relative overflow-x-auto px-3 md:px-4";
