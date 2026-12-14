"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Deal } from "@/components/pipeline/data";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { buildPages, type SolReq } from "./data";

export type Highlight = { reqId: string; tick: number } | null;

function Page({ children, n, total, className }: { children: React.ReactNode; n: number; total: number; className?: string }) {
  return (
    <section
      id={`sol-page-${n}`}
      aria-label={`Page ${n} of ${total}`}
      className={cn("rounded-r2 border border-border bg-white px-6 pb-4 pt-6 shadow-card sm:px-8 sm:pt-8", className)}
    >
      {children}
      <p className="type-num-s mt-6 border-t border-border pt-2 text-center text-text-3">
        Page {n} of {total}
      </p>
    </section>
  );
}

/**
 * Mock solicitation: a cover page followed by the pages that carry the requirements the outline answers.
 * `highlight` scrolls the page into view and marks the quoted passage.
 */
export function SolicitationDocument({
  deal,
  reqs,
  total,
  highlight,
  className,
}: {
  deal: Deal;
  reqs: SolReq[];
  total: number;
  highlight?: Highlight;
  className?: string;
}) {
  const pages = useMemo(() => buildPages(reqs), [reqs]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!highlight) return;
    const el = root.current?.querySelector<HTMLElement>(`[data-req="${highlight.reqId}"]`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlight]);

  return (
    <div ref={root} className={cn("flex flex-col gap-4", className)}>
      <Page n={1} total={total}>
        <p className="type-caption text-center text-text-2">{deal.agency}</p>
        <h3 className="type-title-m mt-1 text-center text-heading">Request for proposals</h3>
        <p className="type-body-s mt-1 text-center text-text-1">{deal.title}</p>
        <dl className="type-body-s mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          <dt className="text-text-3">Solicitation</dt>
          <dd className="font-mono text-text-1">{deal.solicitation}</dd>
          <dt className="text-text-3">Offers due</dt>
          <dd className="text-text-1">{formatDate(deal.due)}</dd>
          <dt className="text-text-3">NAICS</dt>
          <dd className="type-num text-text-1">{deal.naics}</dd>
          <dt className="text-text-3">Set-aside</dt>
          <dd className="text-text-1">{deal.setAside}</dd>
        </dl>
        <p className="type-body-s mt-5 text-text-2">
          Offerors shall follow the instructions in Section L and will be evaluated under Section M. This copy shows the pages
          that carry requirements for the proposal.
        </p>
      </Page>
      {pages.map((pg) => (
        <Page key={pg.page} n={pg.page} total={total}>
          <h3 className="type-label text-heading">{pg.heading}</h3>
          <div className="mt-3 flex flex-col gap-3">
            {pg.blocks.map((b, i) =>
              b.kind === "filler" ? (
                <p key={i} className="type-body-s text-text-2">
                  {b.text}
                </p>
              ) : (
                <p key={b.req.id} data-req={b.req.id} className="type-body-s text-text-1">
                  <span className="type-num mr-2 font-semibold text-heading">{b.req.ref}</span>
                  <mark
                    className={cn(
                      "rounded-r1 px-0.5 [box-decoration-break:clone] transition-colors duration-[200ms]",
                      highlight?.reqId === b.req.id ? "bg-chip-warning-bg text-text-1" : "bg-transparent text-text-1",
                    )}
                  >
                    {b.req.quote}
                  </mark>
                </p>
              ),
            )}
          </div>
        </Page>
      ))}
    </div>
  );
}
