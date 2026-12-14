"use client";

import { Fragment, useMemo, useState } from "react";
import { Bell, ChevronDown, ChevronRight, SlidersHorizontal, UserPlus } from "lucide-react";
import { OPPORTUNITIES, scoreBand, type Opportunity } from "@/lib/mock-data";
import { REFERENCE_NOW_LABEL, formatCurrencyCompact, formatDateShort, formatRelativeDays, formatSigned, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Button, ButtonLink, Toggle } from "./controls";
import type { Wizard } from "./state";
import { CERTS } from "./data";
import { capLabel } from "./capabilities-data";

const ICON = { size: 14, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

export function ScoreMeter({ score }: { score: number }) {
  const fill = score >= 75 ? "var(--meter-strong)" : score >= 50 ? "var(--meter-fair)" : score >= 25 ? "var(--meter-weak)" : "var(--meter-unlikely)";
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Winnability ${score} out of 100, ${scoreBand(score).toLowerCase()}`}>
      <span aria-hidden className="relative block h-1 w-14 bg-meter-track"><span className="absolute inset-y-0 left-0" style={{ width: `${score}%`, background: fill }} /></span>
      <span aria-hidden className="tabular-nums w-[3ch] text-right font-medium text-text-1">{score}</span>
    </span>
  );
}

const SA_TO_CERT: Record<string, string> = { SB: "sb", "8(a)": "8a", HUBZone: "hubzone", SDVOSB: "sdvosb", WOSB: "wosb", MWBE: "mwbe" };

type Scored = { o: Opportunity; score: number; reasons: { points: number; text: string }[]; inState: boolean; qualifies: boolean };

function scoreFor(w: Wizard, o: Opportunity): Scored {
  const inState = w.geo.nationwide || w.geo.states.includes(o.state);
  const code = o.setAsideCode;
  const certId = code ? SA_TO_CERT[code] : null;
  const qualifies = !certId || w.customers.certs.includes(certId);
  let score = o.score;
  const reasons = [...o.reasons.map((r) => ({ points: r.points, text: r.text }))];
  if (w.geo.states.length || w.geo.nationwide) {
    if (inState) { score += 4; reasons.unshift({ points: 4, text: `Place of performance (${o.state}) is in your coverage` }); }
    else { score -= 14; reasons.push({ points: -14, text: `${o.state} is outside the states you selected` }); }
  }
  if (certId) {
    const label = CERTS.find((c) => c.id === certId)?.label ?? code!;
    if (qualifies) { score += 5; reasons.unshift({ points: 5, text: `You hold the ${label} status this set-aside requires` }); }
    else { score -= 20; reasons.push({ points: -20, text: `Set aside for ${label}; you didn't list it` }); }
  }
  if (o.value > w.customers.max) { score -= 10; reasons.push({ points: -10, text: `Value ${formatCurrencyCompact(o.value)} is above your ${formatCurrencyCompact(w.customers.max)} ceiling` }); }
  else if (o.value >= w.customers.min) { score += 3; reasons.unshift({ points: 3, text: `Value ${formatCurrencyCompact(o.value)} is within your ${formatCurrencyCompact(w.customers.min)} to ${formatCurrencyCompact(w.customers.max)} range` }); }
  const text = `${o.title} ${o.naicsTitle}`.toLowerCase();
  const hit = w.caps.selected.find((t) => text.includes(capLabel(t).split(" ")[0].toLowerCase()));
  if (hit) { score += 4; reasons.unshift({ points: 4, text: `Matches your capability: ${capLabel(hit).toLowerCase()}` }); }
  return { o, score: Math.max(1, Math.min(99, score)), reasons, inState, qualifies };
}

export function Results({ w, onEdit }: { w: Wizard; onEdit: () => void }) {
  const [onlyStates, setOnlyStates] = useState(false);
  const [onlyEligible, setOnlyEligible] = useState(false);
  const [minScore, setMinScore] = useState(0);
  const [refine, setRefine] = useState(false);
  const [toggled, setToggled] = useState<string[]>([]);

  const all = useMemo(() => OPPORTUNITIES.map((o) => scoreFor(w, o)).sort((a, b) => b.score - a.score), [w]);
  const rows = useMemo(
    () => all.filter((r) => (!onlyStates || r.inState) && (!onlyEligible || r.qualifies) && r.score >= minScore).slice(0, 10),
    [all, onlyStates, onlyEligible, minScore],
  );

  const places = w.geo.nationwide ? "nationwide" : `${w.geo.states.length} state${w.geo.states.length === 1 ? "" : "s"}`;
  const toggleRow = (id: string) => setToggled((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-32 pt-8 md:px-6 md:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h1 className="text-[22px] font-semibold leading-8 text-text-1">Your top {rows.length || 10} matches</h1>
          <p className="mt-2 type-body text-text-2">
            Based on {places}, {w.caps.selected.length} capabilit{w.caps.selected.length === 1 ? "y" : "ies"}, and {w.customers.types.length} buyer type{w.customers.types.length === 1 ? "" : "s"}. Scored {REFERENCE_NOW_LABEL}.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setRefine((r) => !r)} aria-expanded={refine} aria-controls="refine-panel" leftIcon={<SlidersHorizontal {...ICON} size={16} aria-hidden />}>Refine</Button>
          <Button variant="ghost" onClick={onEdit}>Edit criteria</Button>
        </div>
      </header>

      {refine ? (
        <section id="refine-panel" aria-label="Refine results" className="mb-5 grid gap-6 rounded-r3 bg-surface p-5 md:grid-cols-3">
          <Toggle checked={onlyStates} onChange={setOnlyStates} label="Only my states" helper="Hide opportunities outside your coverage." />
          <Toggle checked={onlyEligible} onChange={setOnlyEligible} label="Only set-asides I qualify for" helper="Hide set-asides for statuses you didn't list." />
          <div>
            <div className="flex items-baseline justify-between"><label htmlFor="r-min" className="type-label text-text-1">Minimum winnability</label><output htmlFor="r-min" className="tabular-nums">{minScore}</output></div>
            <input id="r-min" type="range" min={0} max={90} step={5} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="mt-2 h-6 w-full accent-accent" />
          </div>
        </section>
      ) : null}

      {rows.length === 0 ? (
        <div className="rounded-r3 bg-surface p-6">
          <h2 className="type-title-m">No opportunities match these filters</h2>
          <p className="mt-1 type-body text-text-2">Lower the minimum winnability or turn off Only my states.</p>
          <Button className="mt-3" onClick={() => { setOnlyStates(false); setOnlyEligible(false); setMinScore(0); }}>Clear filters</Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-r3 bg-surface" tabIndex={0} role="region" aria-label="Top matches table">
          <table className="w-full text-left md:min-w-[720px]">
            <caption className="sr-only-ui">Top matching opportunities, ranked by winnability</caption>
            <thead>
              <tr className="h-10 border-b border-border type-label text-text-2">
                <th scope="col" className="w-10 pl-3 text-right font-medium">#</th>
                <th scope="col" className="w-28 pl-2 font-medium md:w-36 md:pl-4">Winnability</th>
                <th scope="col" className="px-3 font-medium md:px-4">Opportunity</th>
                <th scope="col" className="hidden w-28 font-medium md:table-cell">Due</th>
                <th scope="col" className="hidden w-20 text-right font-medium md:table-cell">Value</th>
                <th scope="col" className="hidden w-32 pl-6 pr-3 font-medium md:table-cell">Set-aside</th>
              </tr>
            </thead>
            <tbody className="bg-surface">
              {rows.map((r, i) => {
                const isOpen = (i < 3) !== toggled.includes(r.o.id);
                const rid = `why-${r.o.id}`;
                return (
                  <Fragment key={r.o.id}>
                    <tr className="border-b border-border align-top hover:bg-surface-2">
                      <td className="py-2.5 pl-3 text-right tabular-nums text-text-3">{i + 1}</td>
                      <td className="py-2.5 pl-2 md:pl-4"><ScoreMeter score={r.score} /></td>
                      <td className="px-3 py-2.5 md:px-4">
                        <div className="type-body-s font-medium text-text-1">{r.o.title}</div>
                        <div className="type-caption text-text-3">{r.o.agency} <span className="tabular-nums text-xs break-all">{r.o.solicitationId}</span></div>
                        <div className="mt-1 type-caption text-text-2 md:hidden"><span className="tabular-nums text-xs">{formatDateShort(r.o.dueDate)}</span>, <span className="tabular-nums text-xs">{formatCurrencyCompact(r.o.value)}</span>, {r.o.setAsideCode ?? "no set-aside"}</div>
                        <button type="button" onClick={() => toggleRow(r.o.id)} aria-expanded={isOpen} aria-controls={rid} className="mt-1 inline-flex min-h-6 items-center gap-1 type-caption text-accent hover:underline">
                          {isOpen ? <ChevronDown {...ICON} aria-hidden /> : <ChevronRight {...ICON} aria-hidden />}Why this score
                        </button>
                      </td>
                      <td className="hidden py-2.5 md:table-cell"><div className="tabular-nums">{formatDateShort(r.o.dueDate)}</div><div className="type-caption text-text-3">{formatRelativeDays(r.o.dueDate)}</div></td>
                      <td className="hidden py-2.5 text-right tabular-nums md:table-cell">{formatCurrencyCompact(r.o.value)}</td>
                      <td className="hidden py-2.5 pl-6 pr-3 md:table-cell">
                        {r.o.setAsideCode ? <span className="inline-flex h-5 items-center rounded-r1 border border-border-strong bg-surface px-1.5 type-caption font-medium text-text-2">{r.o.setAsideCode}</span> : <span className="type-caption text-text-3">None</span>}
                      </td>
                    </tr>
                    {isOpen ? (
                      <tr id={rid} className="border-b border-border bg-surface">
                        <td />
                        <td colSpan={5} className="px-3 pb-3 pt-1 md:px-4">
                          <ul className="space-y-1">
                            {r.reasons.slice(0, 3).map((x, k) => (
                              <li key={k} className="flex items-start gap-3 type-body-s text-text-2">
                                <span className={cn("w-8 shrink-0 text-right tabular-nums", x.points > 0 ? "text-success" : "text-warning")}>{formatSigned(x.points)}</span>
                                <span>{x.text}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 type-caption text-text-3">Scores update when you edit your profile. Showing {rows.length} of {formatNumber(all.length)} sample opportunities.</p>

      <div className="fixed inset-x-0 bottom-0 z-bar border-t border-border bg-surface shadow-l1">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <p className="type-body text-text-1">Save these and get a daily alert when a new solicitation scores 75 or higher.</p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/settings" leftIcon={<UserPlus {...ICON} size={16} aria-hidden />}>Invite teammates</ButtonLink>
            <ButtonLink href="/opportunities" variant="primary" leftIcon={<Bell {...ICON} size={16} aria-hidden />}>Enable alerts and open my feed</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}

