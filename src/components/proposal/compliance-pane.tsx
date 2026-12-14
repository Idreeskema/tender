"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_14, StatusChip } from "@/components/ui";

import {
  WORDS_PER_PAGE, pageEstimate,
  type ProposalContent, type Requirement, type SectionId,
} from "./data";
import { ReqStatusChip, STATUS_ORDER, countPlaceholders, wordCount } from "./status";

export function criterionScores(texts: Record<SectionId, string>, content: ProposalContent) {
  return content.criteria.map((c) => {
    const def = content.sections.find((s) => s.id === c.id)!;
    const words = wordCount(texts[c.id]);
    const ph = countPlaceholders(texts[c.id]);
    const coverage = Math.min(1, words / def.target);
    const score = Math.max(0, Math.min(100, Math.round(c.base - 12 + coverage * 20 - ph * 4)));
    const half = 5 + ph * 3 + Math.round((1 - coverage) * 6);
    return { ...c, score, low: Math.max(0, score - half), high: Math.min(100, score + half), ph };
  });
}

export function CompliancePane({
  reqs,
  texts,
  content,
  onRow,
}: {
  reqs: Requirement[];
  content: ProposalContent;
  texts: Record<SectionId, string>;
  onRow: (r: Requirement) => void;
}) {
  const rows = [...reqs].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
  const { forms: FORMS, pageLimit: PAGE_LIMIT, pageBase: PAGE_BASE } = content;
  const scores = criterionScores(texts, content);
  const overall = Math.round(scores.reduce((a, s) => a + s.score * s.weight, 0) / 100);
  const lowAll = Math.round(scores.reduce((a, s) => a + s.low * s.weight, 0) / 100);
  const highAll = Math.round(scores.reduce((a, s) => a + s.high * s.weight, 0) / 100);
  const pages = pageEstimate(texts, content);
  const over = pages > PAGE_LIMIT;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-2">
      <section aria-labelledby="cm-h" className="px-3 pb-3">
        <div className="flex items-baseline justify-between px-2 pt-5 pb-3">
          <h2 id="cm-h" className="type-title-m text-heading">Compliance matrix</h2>
          <span className="type-caption text-text-3">Gaps first</span>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full min-w-[264px]">
          <caption className="sr-only-ui">RFP citation, proposal citation and status for each requirement</caption>
          <thead>
            <tr>
              <th scope="col" className={`type-caption h-8 rounded-l-[12px] bg-bg pl-3 text-left font-semibold text-text-2`}>RFP</th>
              <th scope="col" className="type-caption h-8 bg-bg px-2 text-left font-semibold text-text-2">Proposal</th>
              <th scope="col" className="type-caption h-8 rounded-r-[12px] bg-bg pr-3 text-left font-semibold text-text-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="h-10 [&:hover>td]:bg-bg">
                <td className="rounded-l-[12px] border-b border-border/70 pl-3">
                  <button type="button" onClick={() => onRow(r)} className="type-num-s font-mono font-semibold text-accent hover:underline" aria-label={`${r.ref}, page ${r.page}. ${r.section ? "Go to draft section " + r.proposalCite : "No proposal section yet"}`}>
                    {r.ref}
                  </button>
                  <span className="type-num-s ml-1.5 text-text-3">p.{r.page}</span>
                </td>
                <td className="type-num-s border-b border-border/70 px-2 text-text-1">{r.proposalCite ?? <span className="text-text-3">None</span>}</td>
                <td className="rounded-r-[12px] border-b border-border/70 py-1.5 pr-3"><ReqStatusChip status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section aria-labelledby="bs-h" className="px-5 pt-5 pb-4">
        <h2 id="bs-h" className="type-title-m text-heading">Simulated buyer score</h2>
        <p className="type-caption mt-1 text-text-3">{content.evalNote} Heuristic estimate, not a prediction of award. Ranges widen when the draft has open [NEEDS INPUT] items.</p>
        <div className="mt-3 flex items-baseline gap-2 rounded-[16px] bg-bg px-4 py-3">
          <span className="type-num-l text-heading">{overall}</span>
          <span className="type-caption text-text-2">of 100, range <span className="type-num-s">{lowAll}</span> to <span className="type-num-s">{highAll}</span></span>
        </div>
        <ul className="mt-4 space-y-4">
          {scores.map((s) => (
            <li key={s.id}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="type-body-s text-text-1">{s.name}</span>
                <span className="type-num font-semibold text-heading">{s.score}</span>
              </div>
              <p className="type-caption text-text-3">Sec. <span className="type-num-s">{s.rfp}</span>, weight <span className="type-num-s">{s.weight}</span></p>
              <div
                role="img"
                aria-label={`${s.name}: ${s.score} out of 100, plausible range ${s.low} to ${s.high}`}
                className="relative mt-1.5 h-1.5 rounded-full bg-meter-track"
              >
                <div className="absolute inset-y-0 left-0 rounded-full bg-meter-fair" style={{ width: `${s.score}%` }} />
                <div className="absolute inset-y-[-3px] rounded-r1 border-x-2 border-text-2 bg-text-2/10" style={{ left: `${s.low}%`, width: `${Math.max(1, s.high - s.low)}%` }} />
              </div>
              <p className="type-caption mt-1 text-text-3">
                Range <span className="type-num-s">{s.low}</span> to <span className="type-num-s">{s.high}</span>
                {s.ph > 0 ? `, wider because ${s.ph} ${s.ph === 1 ? "input is" : "inputs are"} open` : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ck-h" className="px-5 pt-5 pb-5">
        <h2 id="ck-h" className="type-title-m text-heading">Page limit and forms</h2>
        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="type-body-s text-text-1">Page-limited volume, Sec. <span className="type-num-s">{content.pageLimitRef}</span></span>
            <span className={cn("type-num font-semibold", over ? "text-danger" : "text-heading")}>{pages.toFixed(1)} of {PAGE_LIMIT}</span>
          </div>
          <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-meter-track" role="img" aria-label={`Estimated ${pages.toFixed(1)} of ${PAGE_LIMIT} pages${over ? ", over the limit" : ""}`}>
            <div className={cn("absolute inset-y-0 left-0 rounded-full", over ? "bg-danger" : "bg-meter-strong")} style={{ width: `${Math.min(100, (pages / PAGE_LIMIT) * 100)}%` }} />
          </div>
          <p className="type-caption mt-1 text-text-3">
            {over ? `Over by ${(pages - PAGE_LIMIT).toFixed(1)} pages. Cut before export.` : `${(PAGE_LIMIT - pages).toFixed(1)} pages left.`} Estimate at {WORDS_PER_PAGE} words a page plus {PAGE_BASE} pages of cover, contents and appendices.
          </p>
        </div>
        <ul className="mt-4 divide-y divide-border/70 overflow-hidden rounded-[16px] bg-bg">
          {FORMS.map((f) => (
            <li key={f.id} className="flex items-start gap-2.5 px-3.5 py-3">
              <span className="mt-0.5 shrink-0">
                {f.status === "done" ? <Check {...ICON_14} className="text-success" aria-hidden /> : f.status === "missing" ? <X {...ICON_14} className="text-danger" aria-hidden /> : <CircleHelp {...ICON_14} className="text-info" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="type-body-s block text-text-1">{f.name}</span>
                <span className="type-caption block text-text-3">{f.note}</span>
              </span>
              <StatusChip tone={f.status === "done" ? "success" : f.status === "missing" ? "danger" : "info"}>
                {f.status === "done" ? "Done" : f.status === "missing" ? "Missing" : "Check"}
              </StatusChip>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
