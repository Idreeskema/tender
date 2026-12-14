"use client";

import { Archive, ArchiveRestore, ArrowDown, ArrowUp, Bookmark, CalendarClock, Eye, ExternalLink, Flag, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { daysUntil, formatCurrencyCompact, formatDate, formatDateShort, formatRelativeDays } from "@/lib/format";
import type { Opportunity } from "@/lib/mock-data";
import { Button } from "@/components/ui/Button";
import { ICON_14 } from "@/components/ui/icons";
import { Checkbox, ScoreMeter, SetAsideTag, StatusChip } from "./atoms";
import { MenuItem, MenuSeparator, RowMenu } from "./floating";
import { inReview, effectiveStatus, type Overrides, type SortDir, type SortKey } from "./filters";
import { isAddedId } from "./inbox-store";
import { softRowOn, softTable } from "./soft-ui";

export type RowAction = "watch" | "save" | "dismiss" | "review" | "restore";

interface Props {
  rows: Opportunity[];
  overrides: Overrides;
  selected: Set<string>;
  focusId: string | null;
  openId: string | null;
  sort: SortKey;
  dir: SortDir;
  compact: boolean;
  /** "archived" swaps the row actions for Restore. */
  mode?: "inbox" | "archived";
  onSort: (key: SortKey) => void;
  onToggle: (id: string, on: boolean) => void;
  onToggleAll: (on: boolean) => void;
  onOpen: (id: string) => void;
  onFocusRow: (id: string) => void;
  onAction: (id: string, a: RowAction) => void;
  bulk: React.ReactNode;
}

function Th({
  label,
  k,
  sort,
  dir,
  onSort,
  align = "left",
  className,
}: {
  label: string;
  k: SortKey;
  sort: SortKey;
  dir: SortDir;
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
  className?: string;
}) {
  const active = sort === k;
  return (
    <th
      scope="col"
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={cn("h-10 whitespace-nowrap px-3 font-normal", align === "right" ? "text-right" : "text-left", className)}
    >
      <button
        type="button"
        onClick={() => onSort(k)}
        className={cn("type-label inline-flex h-10 items-center gap-1 hover:text-text-1", align === "right" && "flex-row-reverse", active ? "text-heading" : "text-text-2")}
      >
        {label}
        {active && (dir === "asc" ? <ArrowUp {...ICON_14} /> : <ArrowDown {...ICON_14} />)}
      </button>
    </th>
  );
}

const plainTh = "type-label h-10 whitespace-nowrap px-3 text-left text-text-2";

export function OpportunityTable(p: Props) {
  const allOn = p.rows.length > 0 && p.rows.every((r) => p.selected.has(r.id));
  const someOn = p.rows.some((r) => p.selected.has(r.id));
  const rowH = p.compact ? "h-9" : "h-[92px]";
  const hasSel = p.selected.size > 0;

  return (
    <table aria-label="Opportunities" className={softTable}>
      <thead className="sticky top-0 z-sticky bg-surface">
        {hasSel ? (
          <tr>
            <th colSpan={10} scope="colgroup" className="h-10 rounded-[14px] bg-accent-tint! p-0 text-left font-normal">
              {p.bulk}
            </th>
          </tr>
        ) : (
          <tr>
            <th scope="col" className="h-10 w-11 pl-4 pr-0">
              <Checkbox checked={allOn} indeterminate={someOn} onChange={p.onToggleAll} label="Select all rows" />
            </th>
            <Th label="Score" k="score" {...p} className="w-[104px] max-md:hidden" />
            <th scope="col" className={cn(plainTh, "hidden w-[84px] lg:table-cell")}>Posted</th>
            <Th label="Due" k="due" {...p} className="w-[112px] max-md:hidden" />
            <Th label="Detail" k="title" {...p} />
            <Th label="Value" k="value" {...p} align="right" className="hidden w-[84px] 2xl:table-cell" />
            <th scope="col" className={cn(plainTh, "hidden w-[80px] text-right min-[1800px]:table-cell")}>NAICS</th>
            <th scope="col" className={cn(plainTh, "hidden w-[92px] 2xl:table-cell")}>Set-aside</th>
            <Th label="Status" k="status" {...p} className="hidden w-[108px] xl:table-cell" />
            <th scope="col" className={cn(plainTh, "w-[84px] pr-3")}><span className="sr-only-ui">Actions</span></th>
          </tr>
        )}
      </thead>
      <tbody>
        {p.rows.map((o, i) => {
          const isSel = p.selected.has(o.id);
          const status = effectiveStatus(o, p.overrides);
          const statusLabel = status === "Dismissed" ? "Archived" : status;
          const days = daysUntil(o.dueDate);
          const soon = days >= 0 && days <= 7;
          const saved = p.overrides[o.id]?.saved;
          const review = inReview(o, p.overrides);
          const summary = o.summary.map((x) => x.text).join(" ");
          return (
            <tr
              key={o.id}
              data-row={o.id}
              data-idx={i}
              tabIndex={p.focusId === o.id || (p.focusId === null && i === 0) ? 0 : -1}
              aria-selected={isSel}
              onFocus={() => p.onFocusRow(o.id)}
              onClick={() => p.onOpen(o.id)}
              className={cn(
                "group scroll-mt-10 cursor-pointer transition-colors duration-[120ms] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring",
                rowH,
                isSel ? cn(softRowOn, "*:bg-accent-tint") : p.openId === o.id ? cn(softRowOn, "*:bg-surface-2") : cn("hover:*:border-b-transparent hover:*:bg-surface-2 hover:*:first:rounded-l-[14px] hover:*:last:rounded-r-[14px]"),
              )}
            >
              <td className="w-11 border-b border-border pl-4 pr-0">
                <Checkbox checked={isSel} onChange={(on) => p.onToggle(o.id, on)} label={`Select ${o.title}`} />
              </td>
              <td className="border-b border-border px-3 max-md:hidden">
                <ScoreMeter score={o.score} />
              </td>
              <td className="type-num hidden whitespace-nowrap border-b border-border px-3 text-text-2 lg:table-cell">{formatDateShort(o.postedDate)}</td>
              <td className="border-b border-border px-3 whitespace-nowrap max-md:hidden">
                <span className="type-num text-text-1">{formatDate(o.dueDate)}</span>
                {!p.compact && (
                  <span className={cn("type-caption flex items-center gap-1", soon ? "text-warning" : "text-text-3")}>
                    {soon && <CalendarClock {...ICON_14} />}
                    {formatRelativeDays(o.dueDate)}
                  </span>
                )}
              </td>
              <td className="w-full max-w-0 border-b border-border px-3 py-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); p.onOpen(o.id); }}
                  title={o.title}
                  className="type-body-s block max-w-full text-left font-semibold text-heading hover:text-accent max-md:line-clamp-2 md:truncate"
                >
                  {o.title}
                </button>
                {!p.compact && (
                  <>
                    <span className="type-caption mt-0.5 line-clamp-2 text-text-2">{summary}</span>
                    <span className="type-caption mt-0.5 block truncate text-text-3">
                      {review && (
                        <>
                          <span className="inline-flex items-center gap-1 font-semibold text-info">
                            <Flag size={12} strokeWidth={1.5} absoluteStrokeWidth aria-hidden /> In review
                          </span>
                          <span aria-hidden> · </span>
                        </>
                      )}
                      {o.agencyShort}
                      <span aria-hidden> · </span>
                      <span className="font-mono">{o.solicitationId}</span>
                      <span className="2xl:hidden">
                        <span aria-hidden> · </span>
                        <span className="type-num-s">{formatCurrencyCompact(o.value)}</span>
                      </span>
                    </span>
                    <span className="type-caption mt-0.5 block truncate text-text-3 md:hidden">
                      <span className="type-num-s font-semibold text-text-1">{o.score}</span>
                      <span className="sr-only-ui"> winnability</span>
                      <span aria-hidden> · </span>
                      <span className="type-num-s">Due {formatDateShort(o.dueDate)}</span>
                      <span aria-hidden> · </span>
                      {statusLabel}
                    </span>
                  </>
                )}
              </td>
              <td className="type-num hidden border-b border-border px-3 text-right text-text-1 2xl:table-cell">{formatCurrencyCompact(o.value)}</td>
              <td className="type-num hidden border-b border-border px-3 text-right text-text-2 min-[1800px]:table-cell">{o.naics}</td>
              <td className="hidden border-b border-border px-3 2xl:table-cell"><SetAsideTag code={o.setAsideCode} /></td>
              <td className="hidden border-b border-border px-3 xl:table-cell"><StatusChip>{statusLabel}</StatusChip></td>
              <td className="border-b border-border pl-1 pr-3">
                <div className="flex items-center justify-end">
                  {p.mode === "archived" ? (
                    <Button variant="secondary" size="sm" leftIcon={<ArchiveRestore {...ICON_14} />} aria-label={`Restore ${o.solicitationId}`} onClick={(e) => { e.stopPropagation(); p.onAction(o.id, "restore"); }} className="max-md:w-8 max-md:px-0 max-md:[&>span:last-child]:sr-only">
                      Restore
                    </Button>
                  ) : (
                    <>
                      <RowBtn label={`Archive ${o.solicitationId}`} onClick={() => p.onAction(o.id, "dismiss")} className="max-md:hidden"><Archive {...ICON_14} /></RowBtn>
                      <RowMenu
                        label={`Actions for ${o.solicitationId}`}
                        trigger={({ ref, props }) => (
                          <button
                            ref={ref}
                            type="button"
                            aria-label={`More actions for ${o.solicitationId}`}
                            {...props}
                            className="flex size-8 items-center justify-center rounded-full text-text-2 hover:bg-surface hover:text-text-1 aria-expanded:bg-surface"
                          >
                            <MoreHorizontal {...ICON_14} />
                          </button>
                        )}
                      >
                        {(close) => (
                          <>
                            <MenuItem icon={<Flag {...ICON_14} />} pressed={review} onClick={() => { close(); p.onAction(o.id, "review"); }}>
                              {review ? "Remove from In review" : "Flag for review"}
                            </MenuItem>
                            <MenuItem icon={<Eye {...ICON_14} />} onClick={() => { close(); p.onAction(o.id, "watch"); }}>Watch</MenuItem>
                            <MenuItem icon={<Bookmark {...ICON_14} className={saved ? "fill-accent text-accent" : undefined} />} onClick={() => { close(); p.onAction(o.id, "save"); }}>
                              {saved ? "Remove from saved" : "Save"}
                            </MenuItem>
                            {!isAddedId(o.id) && (
                              <MenuItem icon={<ExternalLink {...ICON_14} />} href={`/opportunities/${o.id}`} onClick={close}>Open full page</MenuItem>
                            )}
                            <MenuSeparator />
                            <MenuItem icon={<Archive {...ICON_14} />} onClick={() => { close(); p.onAction(o.id, "dismiss"); }}>Archive</MenuItem>
                          </>
                        )}
                      </RowMenu>
                    </>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function RowBtn({ label, onClick, children, pressed, className }: { label: string; onClick: () => void; children: React.ReactNode; pressed?: boolean; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={cn("flex size-8 items-center justify-center rounded-full text-text-2 hover:bg-surface hover:text-text-1", className)}
    >
      {children}
    </button>
  );
}
