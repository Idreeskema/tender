"use client";

import { useState } from "react";
import { ExternalLink, Landmark, Quote } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatCurrencyFull } from "@/lib/format";
import { Checkbox } from "@/components/ui";
import { Card, Chip, Fact, SectionHead, iconSm, type Tone } from "@/components/overview/bits";
import { BuyerIntel } from "./buyer-intel";
import { ProjectContext } from "./project-context";
import { Toolbar, softRowOn, softHover, softTable, softTh } from "@/components/opportunities/soft-ui";
import { preBidProjects, type PreBid, type Stage } from "./data";
import { RangeBar } from "./range-bar";

const stageTone: Record<Stage, Tone> = {
  Funded: "neutral",
  Design: "neutral",
  "Procurement planning": "accent",
  "RFP drafting": "info",
  "Advertised soon": "warning",
};

function Confidence({ value }: { value: number }) {
  const word = value >= 80 ? "High" : value >= 55 ? "Medium" : "Low";
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className="relative block h-1 w-10 overflow-hidden rounded-full bg-meter-track" aria-hidden>
        <span className="absolute inset-y-0 left-0 block rounded-full bg-meter-fair" style={{ width: `${value}%` }} />
      </span>
      <span className="type-num-s font-semibold text-text-1">{value}</span>
      <span className="type-caption text-text-3">{word}</span>
    </span>
  );
}

const th = softTh;

function Detail({ p }: { p: PreBid }) {
  return (
    <Card
      as="aside"
      id="prebid-detail"
      aria-label={`Details for ${p.title}`}
      className="scroll-mt-4 xl:sticky xl:top-0 xl:max-h-[calc(100dvh-10rem)] xl:overflow-y-auto"
    >
      <div className="px-5 pb-1 pt-5 md:px-6 md:pt-6">
        <p className="type-caption text-text-3">
          {p.agency}, {p.state}
        </p>
        <h2 className="type-title-m mt-0.5 text-heading">{p.title}</h2>
      </div>
      <div className="space-y-6 px-5 pb-5 pt-4 md:px-6 md:pb-6">
        <div>
          <dl>
            <Fact label="Amount"><span className="type-num font-semibold">{formatCurrencyFull(p.amount)}</span></Fact>
            <Fact label="Funding source">{p.fundingSource}</Fact>
            <Fact label="Stage"><Chip tone={stageTone[p.stage]}>{p.stage}</Chip></Fact>
            <Fact label="NAICS"><span className="type-num">{p.naics}</span></Fact>
            <Fact label="Expected RFP window">
              <span className="type-num">{p.windowLabel}</span> <span className="type-caption text-text-3">estimate</span>
            </Fact>
          </dl>
          <div className="mt-4 rounded-[20px] bg-surface-2 px-4 py-4">
            <RangeBar project={p} showAxis />
            <p className="type-caption mt-2 text-text-3">
              Estimate, not a commitment. Dark band is the middle half of likely issue dates; light band is the 80% interval. Based on stage, funding timing, and how long this agency took on its last 6 comparable projects.
            </p>
          </div>
        </div>

        <section aria-labelledby={`src-${p.id}`}>
          <SectionHead id={`src-${p.id}`} title="Source" />
          <figure className="m-0 rounded-[20px] bg-surface-2 px-4 py-4">
            <blockquote className="type-body text-text-1">
              <Quote {...iconSm} className="mb-1 text-text-3" aria-hidden />
              {p.source.excerpt}
            </blockquote>
            <figcaption className="type-caption mt-2 text-text-3">
              {p.source.doc}, {p.source.where}, <span className="tabular">{p.source.date}</span>{" "}
              <a href={p.source.url} className="inline-flex items-center gap-1">
                Open source <ExternalLink {...iconSm} aria-hidden />
              </a>
            </figcaption>
          </figure>
        </section>

        <BuyerIntel projectId={p.id} />

        <ProjectContext projectId={p.id} />

        <section aria-labelledby={`chg-${p.id}`}>
          <SectionHead id={`chg-${p.id}`} title="Change history" meta={`${p.changes.length} updates`} />
          <ol>
            {p.changes.map((c) => (
              <li key={c.date + c.text} className="grid grid-cols-[88px_1fr] gap-3 border-b border-border py-2.5 last:border-b-0">
                <span className="type-num-s pt-0.5 text-text-3">{c.date}</span>
                <span className="type-body-s text-text-1">{c.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby={`ppl-${p.id}`}>
          <SectionHead id={`ppl-${p.id}`} title="Likely decision-makers" meta="From public sources only" />
          <ul>
            {p.people.map((d) => (
              <li key={d.name} className="border-b border-border py-3 last:border-b-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="type-body-s font-medium text-heading">{d.name}</p>
                  <Confidence value={d.confidence} />
                </div>
                <p className="type-caption text-text-2">{d.role}, {d.org}</p>
                <p className="type-caption mt-0.5 text-text-3">
                  {d.basis}.{" "}
                  <a href={d.url} className="inline-flex items-center gap-1">
                    {d.sourceLabel} <ExternalLink {...iconSm} aria-hidden />
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="type-caption mt-2 text-text-3">Confidence is our estimate that the person holds this role on this project. Verify before outreach.</p>
        </section>
      </div>
    </Card>
  );
}

export function PreBidView() {
  const [sel, setSel] = useState(preBidProjects[0].id);
  const [onlyMine, setOnlyMine] = useState(false);
  const rows = preBidProjects.filter((p) => !onlyMine || p.inYourStates);
  const selected = preBidProjects.find((p) => p.id === sel) ?? rows[0];
  const total = rows.reduce((a, p) => a + p.amount, 0);

  return (
    <div className="max-w-[1600px] px-4 pb-8 md:px-6 md:pb-10">
      <Toolbar
        caption={`${rows.length} funded projects, ${formatCurrencyCompact(total)} combined, found in capital plans, budgets, and council minutes before an RFP exists. Data as of Dec 6, 7:42 AM ET.`}
      />
      <div className="grid items-start gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_440px]">
        <Card aria-labelledby="pb-h" className="p-5 md:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-x-3 gap-y-3">
            <div className="min-w-0 flex-1 basis-48">
              <h2 id="pb-h" className="type-title-m text-heading">Projects</h2>
              <p className="type-caption mt-0.5 text-text-3">Select a row for history and decision-makers.</p>
            </div>
            <div className="inline-flex h-9 shrink-0 items-center rounded-full border border-border-strong bg-surface px-3.5">
              <Checkbox
                label={<span className="type-body-s whitespace-nowrap">Only my states (TX, OK, LA, NM)</span>}
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                className="items-center"
              />
            </div>
          </div>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Pre-bid projects table">
            <table className={cn(softTable, softHover, "md:min-w-[640px]")}>
              <caption className="sr-only-ui">Pre-bid projects with funding and expected RFP window</caption>
              <thead>
                <tr>
                  <th scope="col" className={cn(th, "pl-4 pr-3 max-md:rounded-r-[14px]")}>Project and agency</th>
                  <th scope="col" className={cn(th, "hidden w-[88px] pr-4 text-right md:table-cell")}>Amount</th>
                  <th scope="col" className={cn(th, "hidden w-[152px] pr-3 md:table-cell")}>Stage</th>
                  <th scope="col" className={cn(th, "hidden w-[176px] pr-4 md:table-cell")}>
                    RFP window <span className="type-caption text-text-3">(estimate)</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const active = p.id === selected?.id;
                  return (
                    <tr
                      key={p.id}
                      className={cn("align-top", active && cn(softRowOn, "*:bg-accent-tint!"))}
                    >
                      <td className="border-b border-border py-3 pl-4 pr-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSel(p.id);
                            if (window.matchMedia("(max-width: 1279px)").matches) {
                              requestAnimationFrame(() => document.getElementById("prebid-detail")?.scrollIntoView({ block: "start" }));
                            }
                          }}
                          aria-pressed={active}
                          className="block w-full rounded-[10px] text-left"
                        >
                          <span className={cn("type-body-s block font-medium", active ? "text-accent" : "text-heading")}>{p.title}</span>
                          <span className="type-caption mt-0.5 flex items-start gap-1.5 text-text-3">
                            <Landmark {...iconSm} className="mt-px shrink-0" aria-hidden />
                            <span>
                              {p.agency}, {p.state}. {p.fundingSource}
                            </span>
                          </span>
                        </button>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 pl-5 md:hidden">
                          <span className="type-num font-semibold">{formatCurrencyCompact(p.amount)}</span>
                          <Chip tone={stageTone[p.stage]}>{p.stage}</Chip>
                          <span className="type-num-s text-text-2">{p.windowLabel}</span>
                        </div>
                      </td>
                      <td className="type-num hidden border-b border-border py-3 pr-4 text-right font-semibold text-text-1 md:table-cell">{formatCurrencyCompact(p.amount)}</td>
                      <td className="hidden border-b border-border py-3 pr-3 md:table-cell">
                        <Chip tone={stageTone[p.stage]}>{p.stage}</Chip>
                      </td>
                      <td className="hidden border-b border-border py-3 pr-4 md:table-cell">
                        <RangeBar project={p} />
                        <span className="type-num-s mt-1.5 block text-text-2">{p.windowLabel}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="type-caption mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-text-3">
            <span className="flex items-center gap-1.5"><span aria-hidden className="block h-2 w-5 rounded-full bg-accent-solid" />Middle half of likely issue dates</span>
            <span className="flex items-center gap-1.5"><span aria-hidden className="block h-2 w-5 rounded-full bg-meter-weak" />80% interval</span>
            <span>Bar spans Dec 2026 to Dec 2027.</span>
          </div>
        </Card>
        {selected ? <Detail p={selected} /> : null}
      </div>
    </div>
  );
}
