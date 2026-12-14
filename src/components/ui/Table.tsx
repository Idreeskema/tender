import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { ArrowDown, ArrowDownUp, ArrowUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDate, formatRelativeDays } from "@/lib/format";
import { ICON_14 } from "./icons";
import { Kbd } from "./Kbd";

export type SortDirection = "asc" | "desc";

export interface TableProps {
  children: ReactNode;
  /** Accessible name for the table and its scroll region (required). */
  label: string;
  /** 32px rows instead of 40px. */
  compact?: boolean;
  /** CSS max-height for the scroll region (e.g. "calc(100vh - 220px)"). Enables the sticky header to stick. */
  maxHeight?: string;
  /** Minimum table width before the region scrolls horizontally. Default "640px". */
  minWidth?: string;
  className?: string;
}

/** Dense data table. Scrolls inside a focusable region; hairlines only, no shadow, no zebra. */
export function Table({ children, label, compact, maxHeight, minWidth = "640px", className }: TableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn("overflow-auto bg-surface", className)}
      style={{ maxHeight }}
    >
      <table
        aria-label={label}
        data-compact={compact ? "" : undefined}
        className="w-full text-left"
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  );
}

export function THead({ children, className }: { children: ReactNode; className?: string }) {
  return <thead className={className}>{children}</thead>;
}

export function TBody({ children, className }: { children: ReactNode; className?: string }) {
  return <tbody className={className}>{children}</tbody>;
}

export interface TRProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Accent tint with a 2px accent left edge. Also sets aria-selected. */
  selected?: boolean;
  /** Make the row keyboard focusable (for j/k navigation) with an inset focus ring. */
  focusable?: boolean;
  /** Pointer cursor and hover tint (rows that open a drawer). */
  interactive?: boolean;
  /** Fades an accent tint to nothing over 800ms (new result). */
  highlight?: boolean;
}

export function TR({ selected, focusable, interactive, highlight, className, ...rest }: TRProps) {
  return (
    <tr
      aria-selected={selected || undefined}
      tabIndex={focusable ? 0 : undefined}
      className={cn(
        "h-10 in-data-[compact]:h-8",
        interactive && "cursor-pointer",
        selected ? "bg-accent-tint [&>td:first-child]:shadow-[inset_3px_0_0_var(--accent-solid)]" : "hover:bg-surface-2",
        focusable && "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
        highlight && "animate-row-highlight",
        className,
      )}
      {...rest}
    />
  );
}

export interface THProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: "left" | "right" | "center";
  /** When provided, the header is sortable. `undefined` means not sorted by this column. */
  sort?: SortDirection;
  onSort?: () => void;
  /** Width class or style helper, e.g. "w-24". */
  width?: string;
}

/** 32px sticky header cell. Pass onSort to render a sort button; sort gives the active direction. */
export function TH({ align = "left", sort, onSort, width, className, children, ...rest }: THProps) {
  const sortable = Boolean(onSort);
  const ariaSort = sortable ? (sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none") : undefined;
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        "sticky top-0 z-sticky h-8 border-b border-border-strong bg-surface-2 px-3 type-label whitespace-nowrap text-text-2",
        align === "right" && "text-right",
        align === "center" && "text-center",
        width,
        className,
      )}
      {...rest}
    >
      {sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group inline-flex items-center gap-1 hover:text-text-1",
            align === "right" && "flex-row-reverse",
          )}
        >
          <span>{children}</span>
          {sort === "asc" ? (
            <ArrowUp {...ICON_14} aria-hidden="true" className="text-text-1" />
          ) : sort === "desc" ? (
            <ArrowDown {...ICON_14} aria-hidden="true" className="text-text-1" />
          ) : (
            <ArrowDownUp {...ICON_14} aria-hidden="true" className="opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TDProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: "left" | "right" | "center";
  /** Plex Mono 13/20 tabular (dollars, dates, scores, IDs, NAICS). */
  mono?: boolean;
  /** text-2 instead of text-1. */
  muted?: boolean;
  /** One-line ellipsis. The column needs a width (set it on the TH). */
  truncate?: boolean;
}

export function TD({ align = "left", mono, muted, truncate, className, ...rest }: TDProps) {
  return (
    <td
      className={cn(
        "border-b border-border px-3 align-middle",
        mono ? "type-num" : "type-body-s",
        muted ? "text-text-2" : "text-text-1",
        align === "right" && "text-right",
        align === "center" && "text-center",
        truncate && "max-w-0 overflow-hidden text-ellipsis whitespace-nowrap",
        className,
      )}
      {...rest}
    />
  );
}

/** Date in mono plus a relative caption: "Dec 12, 2026" / "in 6 days". Pass ISO "YYYY-MM-DD". */
export function DueDate({ date, className }: { date: string; className?: string }) {
  return (
    <span className={cn("flex flex-col leading-tight", className)}>
      <span className="type-num text-text-1 whitespace-nowrap">{formatDate(date)}</span>
      <span className="type-caption text-text-3 whitespace-nowrap">{formatRelativeDays(date)}</span>
    </span>
  );
}

/** Two-line title cell: title (truncates) over agency in text-3. */
export function TitleCell({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate type-body-s font-medium text-text-1">{children ?? title}</span>
      {subtitle && <span className="truncate type-caption text-text-3">{subtitle}</span>}
    </span>
  );
}

export interface TableFooterProps {
  /** Left text, e.g. "1 to 50 of 1,284". */
  summary: ReactNode;
  /** Pagination or density controls (right). */
  children?: ReactNode;
  /** Show the "j/k to move, Enter to open" hint. */
  keyHint?: boolean;
  className?: string;
}

export function TableFooter({ summary, children, keyHint, className }: TableFooterProps) {
  return (
    <div className={cn("flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border bg-surface px-3 py-1 type-caption text-text-3", className)}>
      <span className="type-num-s">{summary}</span>
      <span className="flex items-center gap-3">
        {children}
        {keyHint && (
          <span className="hidden items-center gap-1 sm:flex">
            <Kbd>j</Kbd>
            <Kbd>k</Kbd> to move, <Kbd>Enter</Kbd> to open
          </span>
        )}
      </span>
    </div>
  );
}

/** 40px action bar shown in place of the header while rows are selected. */
export function BulkBar({ count, children, className }: { count: number; children: ReactNode; className?: string }) {
  return (
    <div role="region" aria-label="Bulk actions" className={cn("flex h-10 items-center gap-3 border-b border-border-strong bg-accent-tint px-3", className)}>
      <span className="type-label text-accent" aria-live="polite">{count} selected</span>
      {children}
    </div>
  );
}
