"use client";

import { FileSearch } from "lucide-react";
import { cn } from "@/lib/cn";
import { daysUntil, formatCurrencyFull, formatDate, formatNumber } from "@/lib/format";
import {
  Button,
  EmptyState,
  ICON_20,
  StatusChip,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  TableFooter,
} from "@/components/ui";
import { CparsChip, Fact } from "./bits";
import { SoftCard, footerSoft, tableInset, thSoft, trSoft } from "./soft";
import type { Certification, PerformanceRecord, Resume } from "./data";

function NoMatch({ what, onClear, id, title }: { what: string; onClear: () => void; id: string; title: string }) {
  return (
    <SoftCard id={id} title={title}>
      <EmptyState
        icon={<FileSearch {...ICON_20} />}
        title={`No ${what} match your search`}
        description="Check the spelling, or try a shorter phrase."
        action={
          <Button variant="secondary" onClick={onClear}>
            Clear search
          </Button>
        }
      />
    </SoftCard>
  );
}

const has = (hay: (string | number)[], query: string) => {
  const q = query.trim().toLowerCase();
  return !q || hay.join(" ").toLowerCase().includes(q);
};

/* --------------------------------------------------------- past performance */

export function PerformanceList({ records, query, onClear }: { records: PerformanceRecord[]; query: string; onClear: () => void }) {
  const rows = records.filter((r) => has([r.project, r.agency, r.scope, r.contactName, r.rating], query));
  if (rows.length === 0) return <NoMatch what="projects" onClear={onClear} id="perf-h" title="Past performance" />;
  return (
    <SoftCard
      id="perf-h"
      title="Past performance"
      meta={`${rows.length} of ${records.length} reference projects, with the CPARS rating where one exists.`}
    >
      <ul aria-label="Past performance projects" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {rows.map((r) => (
          <li key={r.id}>
            <article className="flex h-full flex-col rounded-r3 bg-bg p-4 md:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="type-title-m text-heading">{r.project}</h3>
                <p className="type-body-s mt-0.5 text-text-3">{r.agency}</p>
              </div>
              <CparsChip rating={r.rating} />
            </div>
            <p className="type-body-s mt-3 text-text-2">{r.scope}</p>
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <Fact label="Contract value">
                <span className="type-num">{formatCurrencyFull(r.value)}</span>
              </Fact>
              <Fact label="Period">
                <span className="type-num">{r.period}</span>
              </Fact>
              <Fact label="Reference contact" className="sm:col-span-2">
                {r.contactName}, {r.contactRole}
                <span className="type-num-s block text-text-2">{r.contactPhone}</span>
              </Fact>
            </dl>
            </article>
          </li>
        ))}
      </ul>
    </SoftCard>
  );
}

/* ------------------------------------------------------------------ resumes */

export function ResumeTable({ resumes, query, onClear }: { resumes: Resume[]; query: string; onClear: () => void }) {
  const rows = resumes.filter((r) => has([r.name, r.role, ...r.certifications], query));
  if (rows.length === 0) return <NoMatch what="people" onClear={onClear} id="res-h" title="Key personnel" />;
  return (
    <SoftCard id="res-h" title="Key personnel" meta="Resumes are attached to proposals that ask for key personnel." flush>
      <Table label="Key personnel" minWidth="760px" className={tableInset}>
        <THead>
          <tr>
            <TH width="w-[22%]" className={thSoft}>Name</TH>
            <TH width="w-[22%]" className={thSoft}>Role</TH>
            <TH width="w-[10%]" align="right" className={thSoft}>Experience</TH>
            <TH width="w-[26%]" className={thSoft}>Certifications</TH>
            <TH width="w-[10%]" align="right" className={thSoft}>Used in</TH>
            <TH width="w-[10%]" className={thSoft}>Updated</TH>
          </tr>
        </THead>
        <TBody>
          {rows.map((r) => (
            <TR key={r.id} className={cn("h-14!", trSoft)}>
              <TD>
                <span className="type-body-s font-medium text-text-1">{r.name}</span>
              </TD>
              <TD muted>{r.role}</TD>
              <TD mono align="right" className="whitespace-nowrap">
                {r.years} years
              </TD>
              <TD>
                <ul className="flex flex-wrap gap-1 py-2" aria-label={`${r.name} certifications`}>
                  {r.certifications.map((c) => (
                    <li key={c}>
                      <StatusChip tone="outline">{c}</StatusChip>
                    </li>
                  ))}
                </ul>
              </TD>
              <TD mono align="right" className="whitespace-nowrap">
                {formatNumber(r.usedIn)} drafts
              </TD>
              <TD mono className="whitespace-nowrap">
                {formatDate(r.updated)}
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
      <TableFooter className={footerSoft} summary={`${rows.length} of ${resumes.length} people`} />
    </SoftCard>
  );
}

/* ----------------------------------------------------------- certifications */

export function certState(expires: string): { days: number; tone: "success" | "warning" | "danger"; label: string } {
  const days = daysUntil(expires);
  if (days < 0) return { days, tone: "danger", label: days === -1 ? "Expired yesterday" : `Expired ${Math.abs(days)} days ago` };
  if (days < 90) return { days, tone: "warning", label: days === 0 ? "Expires today" : `Expires in ${days} ${days === 1 ? "day" : "days"}` };
  return { days, tone: "success", label: "Active" };
}

export function CertificationList({ certs, query, onClear }: { certs: Certification[]; query: string; onClear: () => void }) {
  const rows = certs
    .filter((c) => has([c.name, c.issuer, c.number], query))
    .sort((a, b) => a.expires.localeCompare(b.expires));
  if (rows.length === 0) return <NoMatch what="certifications" onClear={onClear} id="cert-h" title="Certifications" />;

  const attention = rows.filter((c) => certState(c.expires).tone !== "success").length;

  return (
    <SoftCard id="cert-h" title="Certifications" meta={`${rows.length} of ${certs.length} on file, soonest to expire first.`}>
      {attention > 0 && (
        <p className="type-body-s mb-4 rounded-[16px] bg-chip-warning-bg px-4 py-3 text-chip-warning-fg" role="status">
          <span className="type-num font-semibold">{attention}</span>{" "}
          {attention === 1 ? "certification needs" : "certifications need"} attention: expired or expiring within 90 days.
        </p>
      )}
      <ul aria-label="Certifications" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {rows.map((c) => {
          const s = certState(c.expires);
          return (
            <li key={c.id}>
              <article className="flex h-full flex-col rounded-r3 bg-bg p-4 md:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="type-title-m text-heading">{c.name}</h3>
                    <p className="type-body-s mt-0.5 text-text-3">{c.issuer}</p>
                  </div>
                  <StatusChip tone={s.tone}>{s.label}</StatusChip>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
                  <Fact label="Number">
                    <span className="type-num break-words">{c.number}</span>
                  </Fact>
                  <Fact label="Issued">
                    <span className="type-num">{formatDate(c.issued)}</span>
                  </Fact>
                  <Fact label="Expires">
                    <span className="type-num">{formatDate(c.expires)}</span>
                  </Fact>
                </dl>
                {c.note && <p className="type-body-s mt-3 text-text-2">{c.note}</p>}
              </article>
            </li>
          );
        })}
      </ul>
    </SoftCard>
  );
}
