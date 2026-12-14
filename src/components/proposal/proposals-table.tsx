import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatDate, formatRelativeDays, daysUntil } from "@/lib/format";
import { StatusChip, TBody, TD, TH, THead, TR, Table } from "@/components/ui";
import { Avatar } from "@/components/pipeline/bits";
import { CardHead, SoftCard, tdFirst, tdLast, thFirst, thLast, thSoft, trSoft } from "@/components/pipeline/soft";
import { PROPOSALS, getContent, initialTexts, pageEstimate, type Proposal } from "./data";

function stats(id: string) {
  const c = getContent(id);
  const met = c.requirements.filter((r) => r.status === "met").length;
  return { met, total: c.requirements.length, pages: pageEstimate(initialTexts(c), c), limit: c.pageLimit };
}

/** Small progress bar with the figure printed beside it. */
function Progress({ value, max, label, danger }: { value: number; max: number; label: string; danger?: boolean }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={label}>
      <span aria-hidden className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-meter-track">
        <span className={cn("block h-full rounded-full", danger ? "bg-danger" : "bg-meter-strong")} style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

function ReviewChip({ n }: { n: number }) {
  return n > 0 ? <StatusChip tone="warning">{n} to review</StatusChip> : <StatusChip tone="neutral">None open</StatusChip>;
}

function DueText({ due }: { due: string }) {
  const n = daysUntil(due);
  return (
    <span className="flex flex-col">
      <span className="type-num whitespace-nowrap text-text-1">{formatDate(due)}</span>
      <span className={cn("type-caption whitespace-nowrap", n <= 7 ? "font-semibold text-warning" : "text-text-3")}>
        {formatRelativeDays(due)}
      </span>
    </span>
  );
}

export function ProposalsTable() {
  const rows = [...PROPOSALS].sort((a, b) => daysUntil(a.due) - daysUntil(b.due));
  return (
    <>
      {/* Tablet and up: dense table in a card. */}
      <SoftCard aria-labelledby="active-h" className="hidden p-5 xl:block xl:p-6">
        <CardHead id="active-h" title="Active proposals" className="mb-3" />
        <Table label="Active proposals, soonest due first" minWidth="900px">
          <THead>
            <tr>
              <TH className={cn(thSoft, thFirst)}>Proposal</TH>
              <TH width="w-[120px]" className={thSoft}>Due</TH>
              <TH width="w-[80px]" align="right" className={thSoft}>Value</TH>
              <TH width="w-[128px]" className={thSoft}>Compliance</TH>
              <TH width="w-[136px]" className={thSoft}>Pages</TH>
              <TH width="w-[110px]" className={thSoft}>Review</TH>
              <TH width="w-[110px]" className={thSoft}>Owner</TH>
              <TH width="w-[108px]" className={cn(thSoft, thLast)}>Draft</TH>
            </tr>
          </THead>
          <TBody>
            {rows.map((p) => {
              const { met, total, pages: used, limit } = stats(p.id);
              return (
                <TR key={p.id} className={cn(trSoft, "h-16!")}>
                  <TD className={cn("max-w-0", tdFirst)}>
                    <Link href={`/proposals/${p.id}`} className="block min-w-0 font-normal hover:no-underline [&:hover_.t]:text-accent">
                      <span className="t type-body-s block truncate font-semibold text-heading">{p.title}</span>
                      <span className="type-caption block truncate text-text-3">
                        {p.agency} · <span className="font-mono">{p.solicitation}</span>
                      </span>
                    </Link>
                  </TD>
                  <TD><DueText due={p.due} /></TD>
                  <TD mono align="right" className="font-semibold! text-heading!">{formatCurrencyCompact(p.value)}</TD>
                  <TD>
                    <span className="inline-flex items-center gap-2">
                      <Progress value={met} max={total} label={`${met} of ${total} requirements met`} />
                      <span className="type-num whitespace-nowrap">{met} of {total}</span>
                    </span>
                  </TD>
                  <TD>
                    <span className="inline-flex items-center gap-2">
                      <Progress value={used} max={limit} danger={used > limit} label={`${used.toFixed(1)} of ${limit} pages`} />
                      <span className={cn("type-num whitespace-nowrap", used > limit && "text-danger")}>{used.toFixed(1)} of {limit}</span>
                    </span>
                  </TD>
                  <TD><ReviewChip n={p.reviews} /></TD>
                  <TD>
                    <span className="inline-flex items-center gap-2"><Avatar name={p.owner} size={22} />{p.owner.split(" ")[0]}</span>
                  </TD>
                  <TD className={tdLast}>
                    <span className="type-num-s block text-text-1">v{p.version}</span>
                    <span className="type-caption block whitespace-nowrap text-text-3">Saved {p.saved}</span>
                  </TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </SoftCard>

      {/* Phones: one card per proposal. */}
      <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:hidden" aria-label="Active proposals, soonest due first">
        {rows.map((p) => (
          <li key={p.id}>
            <MobileCard p={p} />
          </li>
        ))}
      </ul>
    </>
  );
}

function MobileCard({ p }: { p: Proposal }) {
  const { met, total, pages: used, limit } = stats(p.id);
  return (
    <Link
      href={`/proposals/${p.id}`}
      className="block h-full rounded-r4 border border-border bg-surface p-5 font-normal shadow-card transition-shadow duration-[120ms] hover:shadow-l1 hover:no-underline"
    >
      <span className="type-caption block truncate text-text-3">
        {p.agency} · <span className="font-mono">{p.solicitation}</span>
      </span>
      <span className="type-body-s mt-0.5 block font-semibold text-heading">{p.title}</span>
      <span className="mt-3 flex items-start justify-between gap-3">
        <DueText due={p.due} />
        <span className="type-num font-semibold text-heading">{formatCurrencyCompact(p.value)}</span>
      </span>
      <span className="mt-3 grid grid-cols-2 gap-3 border-t border-border/60 pt-3">
        <span className="block">
          <span className="type-caption block text-text-3">Compliance</span>
          <span className="type-num block text-text-1">{met} of {total} met</span>
        </span>
        <span className="block">
          <span className="type-caption block text-text-3">Pages</span>
          <span className={cn("type-num block", used > limit ? "text-danger" : "text-text-1")}>{used.toFixed(1)} of {limit}</span>
        </span>
      </span>
      <span className="mt-3 flex items-center justify-between gap-3">
        <ReviewChip n={p.reviews} />
        <span className="type-caption flex items-center gap-2 text-text-3">
          v{p.version}, saved {p.saved}
          <Avatar name={p.owner} size={22} />
        </span>
      </span>
    </Link>
  );
}
