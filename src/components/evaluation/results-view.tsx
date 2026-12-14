"use client";

import Link from "next/link";
import { Download, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDate, REFERENCE_DATE } from "@/lib/format";
import {
  Button,
  Citation,
  ICON,
  ScoreMeter,
  StatusChip,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  type ChipTone,
} from "@/components/ui";
import type { Proposal } from "@/components/proposal/data";
import { thSoft, trSoft } from "@/components/pipeline/soft";
import { band, type Band, type Finding, type Report } from "./model";

const sectionCard = "rounded-r4 border border-border bg-surface shadow-card";

const BAND_TONE: Record<Band, ChipTone> = { Strong: "success", Fair: "accent", Weak: "warning", Unlikely: "danger" };

function fillClass(score: number): string {
  if (score >= 75) return "bg-meter-strong";
  if (score >= 50) return "bg-meter-fair";
  if (score >= 25) return "bg-meter-weak";
  return "bg-meter-unlikely";
}

function BandChip({ score }: { score: number }) {
  const b = band(score);
  return (
    <StatusChip tone={BAND_TONE[b]} dot>
      {b}
    </StatusChip>
  );
}

export function ResultsView({
  proposal,
  report,
  fileName,
  onRestart,
  onDownload,
  onSave,
}: {
  proposal: Proposal;
  report: Report;
  fileName: string;
  onRestart: () => void;
  onDownload: () => void;
  onSave: () => void;
}) {
  const { content, results, average } = report;
  const href = `/proposals/${proposal.id}`;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-xl">
          <h2 tabIndex={-1} data-step-heading className="type-title-l text-heading outline-none">
            Your evaluation results
          </h2>
          <p className="type-body mt-2 text-text-2">
            {results.length === 1 ? "One simulated evaluator" : `${results.length} simulated evaluators`} scored your draft against the solicitation&rsquo;s
            criteria. Read the findings, then fix the draft and run it again.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onRestart} leftIcon={<RotateCcw {...ICON} aria-hidden />}>
            Restart
          </Button>
          <Button variant="secondary" size="sm" onClick={onDownload} leftIcon={<Download {...ICON} aria-hidden />}>
            Download report
          </Button>
          <Button variant="primary" size="sm" onClick={onSave}>
            Save &amp; close
          </Button>
        </div>
      </div>

      <article aria-label="Evaluation report" className="mt-5 flex flex-col gap-4">
        <header className={cn(sectionCard, "flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-5 py-4 md:px-6")}>
          <div className="min-w-0">
            <p className="type-caption text-text-3">
              Simulated evaluation <span aria-hidden>·</span> <span className="font-mono">{proposal.solicitation}</span>
            </p>
            <h2 className="type-title-m mt-0.5 text-heading">{proposal.title}</h2>
            <p className="type-body-s mt-0.5 text-text-3">
              {proposal.agency} <span aria-hidden>·</span> {fileName}
            </p>
          </div>
          <p className="type-body-s text-text-3">{formatDate(REFERENCE_DATE)}</p>
        </header>

        <section aria-labelledby="eval-overall" className={cn(sectionCard, "grid gap-x-10 gap-y-3 px-5 py-5 md:grid-cols-[auto_minmax(0,1fr)] md:px-6")}>
          <div>
            <h3 id="eval-overall" className="type-label text-text-2">
              Average score
            </h3>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="text-[56px] font-medium leading-none tracking-[-0.04em] tabular-nums text-heading">{average}</span>
              <span className="type-body text-text-3">out of 100</span>
            </p>
            <div className="mt-1">
              <BandChip score={average} />
            </div>
          </div>
          <div className="min-w-0 self-center">
            <div className="max-w-md">
              <span aria-hidden>
                {/* The big number sits beside the bar, so the meter's own number row is hidden. */}
                <ScoreMeter variant="detail" score={average} className="[&>div:first-child]:hidden" />
              </span>
              <span className="sr-only-ui">{average} out of 100</span>
            </div>
            <p className="type-body-s mt-3 text-text-2">
              <span className="font-semibold text-text-1">Simulated scores are a rehearsal, not a prediction of the award.</span> {content.evalNote}
            </p>
          </div>
        </section>

        <section aria-labelledby="eval-by-evaluator" className={cn(sectionCard, "p-5 md:p-6")}>
          <h3 id="eval-by-evaluator" className="type-title-m pb-3 text-heading">
            Score by evaluator
          </h3>
          <Table label="Score by evaluator" minWidth="320px">
            <THead>
              <tr>
                <TH className={`${thSoft} rounded-l-[14px] pl-4!`}>Evaluator</TH>
                <TH className={thSoft}>Score</TH>
                <TH className={`${thSoft} rounded-r-[14px]`}>Rating</TH>
              </tr>
            </THead>
            <TBody>
              {results.map((r) => (
                <TR key={r.evaluator.id} className={trSoft}>
                  <TD className="rounded-l-[14px] py-2.5 pl-4">
                    <span className="font-semibold">{r.evaluator.name}</span>
                  </TD>
                  <TD>
                    <span aria-hidden>
                      <ScoreMeter score={r.overall} />
                    </span>
                    <span className="sr-only-ui">{r.overall} out of 100</span>
                  </TD>
                  <TD className="rounded-r-[14px]">
                    <BandChip score={r.overall} />
                  </TD>
                </TR>
              ))}
              <TR className="hover:bg-transparent">
                <TD className="rounded-l-[14px] border-b-0 py-2.5 pl-4">
                  <span className="font-semibold">Average</span>
                </TD>
                <TD className="border-b-0">
                  <span aria-hidden>
                    <ScoreMeter score={average} />
                  </span>
                  <span className="sr-only-ui">{average} out of 100</span>
                </TD>
                <TD className="rounded-r-[14px] border-b-0">
                  <BandChip score={average} />
                </TD>
              </TR>
            </TBody>
          </Table>
        </section>

        <section aria-labelledby="eval-matrix" className={cn(sectionCard, "p-5 md:p-6")}>
          <h3 id="eval-matrix" className="type-title-m text-heading">
            Score by criterion
          </h3>
          <p className="type-body-s pt-0.5 pb-3 text-text-3">Rows follow the evaluation criteria and their weights.</p>
          <Table label="Score by criterion and evaluator" minWidth="560px">
            <THead>
              <tr>
                <TH className={`${thSoft} rounded-l-[14px] pl-4!`}>Criterion</TH>
                {results.map((r, ri) => (
                  <TH key={r.evaluator.id} align="right" className={cn(thSoft, ri === results.length - 1 && "rounded-r-[14px] pr-4!")}>
                    {r.evaluator.short}
                  </TH>
                ))}
              </tr>
            </THead>
            <TBody>
              {content.criteria.map((c, i) => (
                <TR key={c.id} className={trSoft}>
                  <TD className={cn("rounded-l-[14px] py-2 pl-4", i === content.criteria.length - 1 && "border-b-0")}>
                    <span className="block font-semibold">{c.name}</span>
                    <span className="type-caption block text-text-3">
                      <span className="type-num-s">{c.weight}%</span> weight <span aria-hidden>·</span> Section <span className="font-mono">{c.rfp}</span>
                    </span>
                  </TD>
                  {results.map((r, ri) => {
                    const s = r.byCriterion[c.id];
                    return (
                      <TD key={r.evaluator.id} align="right" className={cn("min-w-20", i === content.criteria.length - 1 && "border-b-0", ri === results.length - 1 && "rounded-r-[14px] pr-4")}>
                        <span className="type-num block font-semibold">{s}</span>
                        <span aria-hidden className="mt-0.5 block h-1 w-full overflow-hidden rounded-full bg-meter-track">
                          <span className={cn("block h-full rounded-full", fillClass(s))} style={{ width: `${s}%` }} />
                        </span>
                      </TD>
                    );
                  })}
                </TR>
              ))}
            </TBody>
          </Table>
        </section>

        <section aria-labelledby="eval-findings" className={cn(sectionCard, "p-5 md:p-6")}>
          <h3 id="eval-findings" className="type-title-m text-heading">
            Findings by evaluator
          </h3>
          <p className="type-body-s mt-0.5 text-text-3">Each finding names the section of your draft it concerns and the clause it was checked against.</p>
          <div className="mt-4 flex flex-col gap-4">
            {results.map((r) => (
              <FindingsCard
                key={r.evaluator.id}
                name={r.evaluator.name}
                question={r.evaluator.question}
                score={r.overall}
                worked={r.worked}
                fix={r.fix}
                href={href}
                solicitation={proposal.solicitation}
              />
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

function FindingsCard({
  name,
  question,
  score,
  worked,
  fix,
  href,
  solicitation,
}: {
  name: string;
  question: string;
  score: number;
  worked: Finding[];
  fix: Finding[];
  href: string;
  solicitation: string;
}) {
  const cited = (items: Finding[]) => items.filter((f) => f.clause).length;
  const list = (items: Finding[], label: string, start: number) => (
    <div className="min-w-0">
      <h5 className="type-label text-heading">{label}</h5>
      <ul className="mt-2 flex flex-col gap-3">
        {items.map((f, i) => {
          const cite = start + items.slice(0, i).filter((x) => x.clause).length + 1;
          return (
            <li key={i} className="type-body-s text-text-1">
              <p>
                {f.before}
                {f.ref && <span className="font-mono">{f.ref}</span>}
                {f.after}
                {f.clause && f.page && f.quote && (
                  <>
                    {" "}
                    <Citation source={{ n: cite, section: `Sec. ${f.clause}`, page: f.page, quote: f.quote, document: `Solicitation ${solicitation}` }} />
                  </>
                )}
              </p>
              <p className="mt-1">
                <Link href={href} className="type-caption" aria-label={`Go to section ${f.cite}, ${f.sectionTitle}, in the draft`}>
                  Go to section {f.cite}
                </Link>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
  return (
    <section aria-label={`Findings from ${name}`} className="rounded-[24px] bg-bg">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 pt-4">
        <div className="min-w-0">
          <h4 className="type-label text-heading">{name}</h4>
          <p className="type-caption text-text-3">Asks: {question}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="type-num font-semibold text-text-1">
            {score}
            <span className="font-normal text-text-3"> / 100</span>
          </span>
          <BandChip score={score} />
        </div>
      </header>
      <div className="grid gap-x-8 gap-y-5 px-5 pb-5 pt-3 md:grid-cols-2">
        {list(worked, "What worked", 0)}
        {list(fix, "What to fix", cited(worked))}
      </div>
    </section>
  );
}
