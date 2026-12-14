"use client";

import { useMemo, useState } from "react";
import { FileSearch, Upload } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  Button,
  EmptyState,
  ICON,
  ICON_20,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  TableFooter,
  type SortDirection,
} from "@/components/ui";
import { FileIcon, IndexChip, KIND_LABEL, OutcomeChip } from "./bits";
import { SoftCard, footerSoft, tableInset, thSoft, trSoft } from "./soft";
import { formatBytes, type PastProposal } from "./data";

export type ProposalFilters = { query: string; agencyType: string; outcome: string; year: string };

type SortKey = "file" | "submitted" | "used";

export function matchesProposal(p: PastProposal, f: ProposalFilters): boolean {
  if (f.agencyType !== "all" && p.agencyType !== f.agencyType) return false;
  if (f.outcome !== "all" && p.outcome !== f.outcome) return false;
  if (f.year !== "all" && String(p.year) !== f.year) return false;
  const q = f.query.trim().toLowerCase();
  if (!q) return true;
  return [p.fileName, p.solicitation, p.solicitationNo, p.agency, p.agencyType]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(q);
}

/** Title over a muted line. Wraps instead of truncating so file and solicitation names stay readable. */
function TwoLine({ title, sub }: { title: string; sub?: string | null }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="type-body-s font-medium break-words text-text-1">{title}</span>
      {sub && <span className="type-caption text-text-3">{sub}</span>}
    </span>
  );
}

const PP_META = "Tender drafts from indexed files only.";

function PPCard({ children, flush }: { children: React.ReactNode; flush?: boolean }) {
  return (
    <SoftCard id="pp-h" title="Past proposals" meta={PP_META} flush={flush}>
      {children}
    </SoftCard>
  );
}

const sortDate = (p: PastProposal) => p.submitted ?? p.uploadedOn;

export function PastProposals({
  proposals,
  filters,
  filtersActive,
  onClear,
  onOpen,
  onUpload,
  openId,
}: {
  proposals: PastProposal[];
  filters: ProposalFilters;
  filtersActive: boolean;
  onClear: () => void;
  onOpen: (id: string) => void;
  onUpload: () => void;
  openId: string | null;
}) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "submitted", dir: -1 });

  const rows = useMemo(() => {
    const list = proposals.filter((p) => matchesProposal(p, filters));
    list.sort((a, b) => {
      const k = sort.key;
      const cmp =
        k === "file"
          ? a.fileName.localeCompare(b.fileName)
          : k === "used"
            ? a.usedIn - b.usedIn
            : sortDate(a).localeCompare(sortDate(b));
      return cmp * sort.dir;
    });
    return list;
  }, [proposals, filters, sort]);

  const sortProps = (k: SortKey) => ({
    sort: (sort.key === k ? (sort.dir === 1 ? "asc" : "desc") : undefined) as SortDirection | undefined,
    onSort: () => setSort((s) => ({ key: k, dir: s.key === k ? (s.dir === 1 ? -1 : 1) : k === "file" ? 1 : -1 })),
  });

  if (proposals.length === 0) {
    return (
      <PPCard>
        <EmptyState
          icon={<Upload {...ICON_20} />}
          title="No past proposals yet"
          description="Upload the proposals you have written before, Word or PDF. Tender reads them and drafts new sections in your own words."
          action={
            <Button variant="primary" leftIcon={<Upload {...ICON} />} onClick={onUpload}>
              Upload files
            </Button>
          }
        />
      </PPCard>
    );
  }

  if (rows.length === 0) {
    return (
      <PPCard>
        <EmptyState
          icon={<FileSearch {...ICON_20} />}
          title="No past proposals match"
          description={
            filtersActive
              ? "Try a different search, or clear the filters to see all of your files."
              : "Try a different search."
          }
          action={
            filtersActive ? (
              <Button variant="secondary" onClick={onClear}>
                Clear search and filters
              </Button>
            ) : undefined
          }
        />
      </PPCard>
    );
  }

  const indexed = rows.filter((r) => r.status === "Indexed").length;

  return (
    <PPCard flush>
      <p role="status" className="sr-only-ui">
        {rows.length} {rows.length === 1 ? "file" : "files"} shown
      </p>

      {/* Desktop table */}
      <div className="hidden md:block">
        <Table label="Past proposals" minWidth="700px" className={tableInset}>
          <THead>
            <tr>
              <TH width="w-[26%]" className={thSoft} {...sortProps("file")}>File</TH>
              <TH width="w-[23%]" className={thSoft}>Solicitation</TH>
              <TH width="w-[14%]" className={cn(thSoft, "hidden xl:table-cell")}>Agency</TH>
              <TH width="w-[11%]" className={thSoft}>Outcome</TH>
              <TH width="w-[10%]" className={thSoft} {...sortProps("submitted")}>Submitted</TH>
              <TH width="w-[8%]" align="right" className={cn(thSoft, "hidden xl:table-cell")} {...sortProps("used")}>Used in</TH>
              <TH width="w-[10%]" className={thSoft}>Status</TH>
            </tr>
          </THead>
          <TBody>
            {rows.map((p) => (
              <TR
                key={p.id}
                interactive
                selected={openId === p.id}
                highlight={p.isNew}
                className={cn("h-14!", trSoft, openId === p.id && "bg-transparent! [&>td]:bg-chip-accent-bg! [&>td:first-child]:shadow-none!")}
                onClick={(e) => {
                  e.currentTarget.querySelector("button")?.focus();
                  onOpen(p.id);
                }}
              >
                <TD className="py-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(p.id);
                    }}
                    aria-label={`Preview ${p.fileName}`}
                    className="flex w-full min-w-0 items-center gap-3 rounded-r2 text-left"
                  >
                    <FileIcon kind={p.kind} />
                    <TwoLine title={p.fileName} sub={`${KIND_LABEL[p.kind]} · ${formatBytes(p.sizeBytes)}`} />
                  </button>
                </TD>
                <TD className="py-2">
                  {p.solicitation ? (
                    <>
                      <TwoLine title={p.solicitation} sub={p.solicitationNo} />
                      {p.agency ? <span className="type-caption mt-0.5 block text-text-3 xl:hidden">{p.agency}</span> : null}
                    </>
                  ) : (
                    <span className="type-body-s text-text-3">Not linked yet</span>
                  )}
                </TD>
                <TD muted className="hidden py-2 xl:table-cell">
                  {p.agency ?? <span className="text-text-3">Not set</span>}
                </TD>
                <TD>
                  <OutcomeChip outcome={p.outcome} />
                </TD>
                <TD mono className="whitespace-nowrap">
                  {p.submitted ? formatDate(p.submitted) : <span className="text-text-3">None</span>}
                </TD>
                <TD mono align="right" className="hidden whitespace-nowrap xl:table-cell">
                  {formatNumber(p.usedIn)} {p.usedIn === 1 ? "draft" : "drafts"}
                </TD>
                <TD>
                  <IndexChip status={p.status} />
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>

      {/* Mobile list */}
      <ul className="space-y-2 px-3 pb-3 md:hidden">
        {rows.map((p) => (
          <li key={p.id} className="rounded-[20px] bg-bg">
            <button
              type="button"
              onClick={() => onOpen(p.id)}
              className="flex w-full flex-col gap-2 rounded-[20px] px-4 py-3.5 text-left"
            >
              <span className="flex min-w-0 items-center gap-3">
                <FileIcon kind={p.kind} />
                <span className="min-w-0">
                  <span className="block truncate type-body-s font-medium text-text-1">{p.fileName}</span>
                  <span className="block truncate type-caption text-text-3">
                    {KIND_LABEL[p.kind]} · {formatBytes(p.sizeBytes)}
                    {p.submitted ? ` · ${formatDate(p.submitted)}` : ""}
                  </span>
                </span>
              </span>
              <span className="type-body-s text-text-2">
                {p.solicitation ? `${p.solicitation}, ${p.agency}` : "Solicitation not linked yet"}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <OutcomeChip outcome={p.outcome} />
                <IndexChip status={p.status} />
                <span className="type-caption text-text-3">Used in {p.usedIn} drafts</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <TableFooter className={footerSoft} summary={`${rows.length} of ${proposals.length} files · ${indexed} indexed`} />
    </PPCard>
  );
}
