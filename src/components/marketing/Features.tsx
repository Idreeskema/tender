import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SOLUTIONS } from "./modules";
import { Container, MK_TYPE, MiniChip } from "./parts";
import { JourneyStepper } from "./Journey";

const TILES = ["ui-tile-blue", "ui-tile-violet", "ui-tile-green", "ui-tile-amber"];

/* ---------- Illustrative UI mocks (sample data, decorative) ---------- */
function MockFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="ui-card rounded-r6 p-5 shadow-raise">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-text-3">{title}</span>
        <span className="flex gap-1">
          <i className="h-2 w-2 rounded-full bg-chart-1/40" />
          <i className="h-2 w-2 rounded-full bg-chart-2/40" />
          <i className="h-2 w-2 rounded-full bg-chart-5/40" />
        </span>
      </div>
      {children}
    </div>
  );
}

function MonitorMock() {
  const rows = [
    ["Water main replacement, Phase 2", "City of Tulsa, OK", "92", "success", "Jan 14"],
    ["HVAC retrofit, 4 campuses", "Fort Smith SD, AR", "84", "success", "Jan 22"],
    ["Roof restoration IDIQ", "GSA Region 7", "71", "accent", "Feb 3"],
    ["Parking structure repairs", "State of Nebraska", "58", "warning", "Feb 9"],
  ] as const;
  return (
    <MockFrame title="New today · 4 matches">
      <ul className="divide-y divide-border">
        {rows.map(([t, b, s, tone, d]) => (
          <li key={t} className="flex items-center gap-3 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-sans text-[14px] font-semibold leading-5 text-heading">{t}</span>
              <span className="block font-sans text-[13px] leading-5 text-text-3">{b} · due {d}</span>
            </span>
            <MiniChip tone={tone}>{s} fit</MiniChip>
          </li>
        ))}
      </ul>
    </MockFrame>
  );
}

function IntelMock() {
  const vals = [62, 48, 80, 55, 91, 70];
  return (
    <MockFrame title="Buyer profile · Tulsa Public Works">
      <div className="grid grid-cols-3 gap-3">
        {[["$4.2M", "Avg award"], ["38 days", "Posting to award"], ["71%", "Low-bid wins"]].map(([v, l]) => (
          <div key={l} className="rounded-r2 bg-surface-2 p-3">
            <span className="block font-sans text-[18px] font-semibold leading-6 tabular-nums text-heading">{v}</span>
            <span className="block font-sans text-[12px] leading-4 text-text-3">{l}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-20 items-end gap-2">
        {vals.map((v, i) => (
          <span key={i} className="flex-1 rounded-t-[6px]" style={{ height: `${v}%`, background: `var(--chart-${(i % 3) + 1})` }} />
        ))}
      </div>
      <p className="mt-2 font-sans text-[12px] leading-4 text-text-3">Awards per year, 2021 to 2026</p>
    </MockFrame>
  );
}

function ProposalMock() {
  const rows = [
    ["L.1  Bid bond, 5%", "Done", "success"],
    ["L.2  Prevailing wage certification", "Done", "success"],
    ["M.3  Past performance, 3 refs", "In draft", "accent"],
    ["L.7  Addendum 2 acknowledged", "Missing", "danger"],
  ] as const;
  return (
    <MockFrame title="Compliance matrix · 18 of 22">
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full w-[82%] rounded-full bg-chart-3" />
      </div>
      <ul className="space-y-2">
        {rows.map(([t, s, tone]) => (
          <li key={t} className="flex items-center justify-between gap-3 rounded-r2 border border-border px-3 py-2">
            <span className="truncate font-sans text-[14px] leading-5 text-heading">{t}</span>
            <MiniChip tone={tone}>{s}</MiniChip>
          </li>
        ))}
      </ul>
    </MockFrame>
  );
}

function AwardMock() {
  const rows = [
    ["Apex Mechanical", "$1.82M", 100, "chart-1"],
    ["Delta Roofing Co.", "$1.88M", 92, "chart-2"],
    ["Your firm", "$1.95M", 78, "chart-4"],
  ] as const;
  return (
    <MockFrame title="Award result · HVAC retrofit">
      <ul className="space-y-3">
        {rows.map(([n, p, w, c]) => (
          <li key={n}>
            <div className="mb-1 flex justify-between font-sans text-[14px] leading-5">
              <span className="font-semibold text-heading">{n}</span>
              <span className="tabular-nums text-text-2">{p}</span>
            </div>
            <div className="h-2.5 rounded-full bg-surface-2">
              <span className="block h-full rounded-full" style={{ width: `${w}%`, background: `var(--${c})` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 font-sans text-[13px] leading-5 text-text-3">Winner priced 6.7% below your bid.</p>
    </MockFrame>
  );
}

const MOCKS: Record<string, () => ReactNode> = {
  "bid-rfq-monitoring": MonitorMock,
  "pre-bid-intelligence": IntelMock,
  "proposal-ai": ProposalMock,
  "post-award-intelligence": AwardMock,
};

export function Features() {
  return (
    <section id="product" aria-labelledby="product-title" className="scroll-mt-20 bg-white py-16 md:py-20">
      <Container>
        <div className="mx-auto max-w-[820px] text-center">
          <h2 id="product-title" className={MK_TYPE.h2}>
            The work around a bid starts months before it posts
          </h2>
          <p className={cn(MK_TYPE.lead, "mx-auto mt-4 max-w-[720px] text-text-2")}>
            Most firms see a bid on the day it is released and have three weeks to learn the buyer, read the
            documents, and write. Tender covers the whole stretch, from the first forecast to the award notice.
          </p>
        </div>

        <JourneyStepper className="mt-12" />

        <ul className="mt-16 space-y-14 md:space-y-20">
          {SOLUTIONS.map((m, i) => {
            const Mock = MOCKS[m.slug];
            return (
              <li
                key={m.slug}
                id={m.slug}
                className="grid scroll-mt-24 grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-14"
              >
                <div className={cn("min-w-0", i % 2 === 1 && "md:order-2")}>
                  <div className="flex items-center gap-3">
                    <span className={cn("ui-tile", TILES[i % TILES.length])}>
                      <m.icon size={20} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
                    </span>
                    <span className="flex flex-wrap gap-1.5">
                      {m.stages.map((s) => (
                        <MiniChip key={s} tone="accent">{s}</MiniChip>
                      ))}
                    </span>
                  </div>
                  <h3 className="mt-5 font-sans text-[26px] font-semibold leading-8 tracking-[-0.03em] text-heading md:text-[30px] md:leading-9">
                    {m.title}
                  </h3>
                  <p className={cn(MK_TYPE.cardBody, "mt-3 max-w-[52ch] text-text-2")}>{m.body}</p>
                  <p className="pt-5">
                    <Link
                      href={`/solutions/${m.slug}`}
                      className="inline-flex items-center gap-1.5 font-sans text-[16px] font-semibold leading-6 text-accent hover:underline"
                    >
                      {m.explore}
                      <ArrowRight size={16} strokeWidth={1.75} absoluteStrokeWidth aria-hidden="true" />
                    </Link>
                  </p>
                </div>
                <div className={cn("min-w-0 rounded-r7 [background:var(--bg-gradient)] p-5 md:p-8", i % 2 === 1 && "md:order-1")}>
                  {Mock ? <Mock /> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
