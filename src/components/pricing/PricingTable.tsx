"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { controlBase } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import {
  ANNUAL_DISCOUNT,
  PLANS,
  SEAT_PRICE,
  STATES,
  STATE_ADDON,
  TRIAL_DAYS,
  estimate,
  type Plan,
  type PlanId,
} from "./plans";

type Cell = string | number | boolean;

// TODO: confirm before launch: saved-search limits, read credits, proposal limits, and support tiers are placeholders.
const FEATURES: { group: string; rows: { label: string; hint?: string; cells: [Cell, Cell, Cell, Cell] }[] }[] = [
  {
    group: "Coverage",
    rows: [
      { label: "Federal solicitations (SAM.gov)", hint: "Every notice type, updated every 15 minutes", cells: [true, true, true, true] },
      { label: "States included", hint: "State agency, K-12 district, and university portals", cells: [1, 3, 10, "All 50"] },
      { label: "Seats included", cells: [1, 3, 10, "Custom"] },
      { label: "Saved searches", cells: [5, 25, "Unlimited", "Unlimited"] },
    ],
  },
  {
    group: "Reading and scoring",
    rows: [
      { label: "Document reads per month", hint: "One credit reads one solicitation in full", cells: [50, 250, "1,000", "Custom"] },
      { label: "Winnability scores", cells: ["Top 25 per week", "All", "All", "All, custom weights"] },
      { label: "Requirement extraction with citations", cells: [true, true, true, true] },
      { label: "Amendment diffs", cells: [false, true, true, true] },
    ],
  },
  {
    group: "Working the bid",
    rows: [
      { label: "Pipeline board", cells: [true, true, true, true] },
      { label: "Proposal workspace", cells: ["Not included", "3 active", "Unlimited", "Unlimited"] },
      { label: "Compliance matrix export (.docx, .xlsx)", cells: [false, true, true, true] },
      { label: "Alert delivery", cells: ["Daily digest", "Instant, email", "Instant, email and Slack", "Instant, email, Slack, webhook"] },
    ],
  },
  {
    group: "Admin and support",
    rows: [
      { label: "Single sign-on (SAML)", cells: [false, false, false, true] },
      { label: "Support", cells: ["Email", "Email, 1 business day", "Named contact", "Named contact and onboarding"] },
    ],
  },
];

/** One-line summary and the headline inclusions shown on each plan card. */
const PLAN_COPY: Record<PlanId, { blurb: string; bullets: string[] }> = {
  starter: { blurb: "One person watching one state.", bullets: ["Daily digest alerts", "Top 25 scores per week", "5 saved searches"] },
  pro: { blurb: "Most small firms start here.", bullets: ["Instant email alerts", "Amendment diffs", "3 active proposal workspaces"] },
  team: { blurb: "A capture team across a region.", bullets: ["Slack alerts", "Unlimited proposal workspaces", "Named support contact"] },
  enterprise: { blurb: "Multi-office contractors.", bullets: ["Custom score weights", "Single sign-on (SAML)", "Onboarding and webhooks"] },
};

const RECOMMENDED: PlanId = "pro";

function money(n: number) {
  return `$${formatNumber(n)}`;
}

function allowance(v: number | string, unit: string) {
  if (v === "all") return `All 50 ${unit}s`;
  if (v === "custom") return `Custom ${unit}s`;
  return `${formatNumber(v as number)} ${unit}${v === 1 ? "" : "s"}`;
}

export function PricingTable() {
  const [annual, setAnnual] = useState(true);
  const [picked, setPicked] = useState<string[]>(["TX", "OK", "LA"]);
  const [seats, setSeats] = useState(2);
  const billingId = useId();
  const seatsId = useId();

  const estimates = useMemo(
    () => PLANS.map((p) => estimate(p, picked.length, seats, annual)),
    [picked.length, seats, annual],
  );

  // Cheapest self-serve plan for the chosen states and seats.
  const cheapestId = useMemo(() => {
    let best: Plan | null = null;
    let bestVal = Infinity;
    PLANS.forEach((p, i) => {
      const e = estimates[i];
      if (e && e.monthly < bestVal) {
        best = p;
        bestVal = e.monthly;
      }
    });
    return (best as Plan | null)?.id;
  }, [estimates]);

  function toggleState(code: string) {
    setPicked((cur) => (cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code]));
  }

  const stepBtn =
    "flex h-10 w-10 items-center justify-center rounded-r3 border border-border-strong bg-surface text-text-1 hover:bg-surface-2 disabled:border-border disabled:bg-surface-2 disabled:text-text-3";

  return (
    <div className="space-y-12">
      {/* Billing control */}
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <legend className="sr-only-ui">Billing period</legend>
        <div className="inline-flex rounded-r3 border border-border bg-surface-2 p-1">
          {[
            { v: false, label: "Monthly" },
            { v: true, label: `Annual, ${Math.round(ANNUAL_DISCOUNT * 100)}% off` },
          ].map((o) => (
            <label
              key={String(o.v)}
              className={cn(
                "type-label relative inline-flex h-9 cursor-pointer items-center rounded-full px-4 transition-colors duration-[120ms]",
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring",
                annual === o.v ? "bg-surface text-heading shadow-card ring-1 ring-border" : "text-text-2 hover:text-heading",
              )}
            >
              <input
                type="radio"
                name={billingId}
                className="sr-only-ui"
                checked={annual === o.v}
                onChange={() => setAnnual(o.v)}
              />
              {o.label}
            </label>
          ))}
        </div>
        <p className="type-body-s text-text-2">
          {annual
            ? "Billed once a year. Cancel before renewal and keep access to the end of the term."
            : "Billed monthly. Cancel from Settings whenever you like."}
        </p>
      </fieldset>

      {/* Plan cards */}
      <ul aria-label="Plans" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => {
          const base = p.price;
          const shown = base === null ? null : annual ? Math.round(base * (1 - ANNUAL_DISCOUNT)) : base;
          const rec = p.id === RECOMMENDED;
          const copy = PLAN_COPY[p.id];
          return (
            <li
              key={p.id}
              className={cn(
                "relative flex flex-col rounded-r6 bg-surface p-6 shadow-card",
                rec ? "border-2 border-accent-solid" : "border border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="type-title-l text-heading">{p.name}</h2>
                {rec ? (
                  <span className="inline-flex h-6 items-center rounded-full bg-chip-accent-bg px-2 type-caption font-semibold text-chip-accent-fg">
                    Recommended
                  </span>
                ) : null}
              </div>
              <p className="type-body-s mt-1 text-text-2">{copy.blurb}</p>

              <p className="mt-5 flex items-baseline gap-1">
                <span className="font-sans text-[36px] font-semibold leading-10 tracking-[-0.03em] text-heading tabular-nums">
                  {shown === null ? "Custom" : money(shown)}
                </span>
                {shown !== null ? <span className="type-body-s text-text-3">/ month</span> : null}
              </p>
              <p className="type-caption mt-1 h-4 text-text-3">
                {base === null
                  ? "Annual contract, invoiced"
                  : annual
                    ? `${money(Math.round(base * 12 * (1 - ANNUAL_DISCOUNT)))} billed yearly`
                    : `${money(base)} billed monthly`}
              </p>

              <ButtonLink
                href={p.id === "enterprise" ? "/book-demo" : `/signup?plan=${p.id}`}
                variant={rec ? "primary" : "secondary"}
                size="lg"
                className="mt-5 w-full"
              >
                {p.id === "enterprise" ? "Talk to us" : "Start free trial"}
                {p.id !== "enterprise" ? <span className="sr-only-ui"> on {p.name}</span> : null}
              </ButtonLink>

              <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                {[
                  "Federal solicitations",
                  allowance(p.includedStates, "state"),
                  allowance(p.includedSeats, "seat"),
                  p.credits === "custom" ? "Custom document reads" : `${formatNumber(p.credits)} document reads a month`,
                  ...copy.bullets,
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2 type-body-s text-text-1">
                    <Check size={16} strokeWidth={1.75} absoluteStrokeWidth aria-hidden className="mt-0.5 shrink-0 text-success" />
                    {b}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <p className="type-caption -mt-8 text-text-3">{TRIAL_DAYS}-day free trial on every self-serve plan. No card required.</p>

      {/* Calculator */}
      <section
        id="coverage"
        aria-labelledby="calc-title"
        className="scroll-mt-24 overflow-hidden rounded-r6 border border-border bg-surface shadow-card"
      >
        <div className="grid lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div className="p-6 sm:p-8">
            <h2 id="calc-title" className="type-title-l text-heading">
              Estimate your price
            </h2>
            <p className="type-body-s mt-1 max-w-[60ch] text-text-2">
              Federal work is included on every plan. Choose the states whose agencies, school districts, and
              universities you bid to, and how many people will use Tender.
            </p>

            <div className="mt-6 flex items-baseline justify-between gap-4">
              <h3 id="states-label" className="type-label text-text-1">
                States <span className="type-num-s text-text-2">({picked.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setPicked([])}
                disabled={picked.length === 0}
                className="type-caption prose-link font-semibold text-accent disabled:text-text-3 disabled:no-underline"
              >
                Clear
              </button>
            </div>
            <ul aria-labelledby="states-label" className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {STATES.map((s) => {
                const on = picked.includes(s.code);
                return (
                  <li key={s.code}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={s.name}
                      title={s.name}
                      onClick={() => toggleState(s.code)}
                      className={cn(
                        "type-num-s inline-flex h-9 w-full items-center justify-center gap-1 rounded-full border font-semibold transition-colors duration-[120ms]",
                        on
                          ? "border-accent-solid bg-accent-tint text-chip-accent-fg"
                          : "border-border-strong bg-surface text-text-1 hover:bg-surface-2",
                      )}
                    >
                      {on ? <Check size={12} strokeWidth={1.75} absoluteStrokeWidth aria-hidden /> : null}
                      {s.code}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="type-caption mt-2 text-text-3">
              Each state beyond a plan&apos;s included count is {money(STATE_ADDON)} per month. State changes apply
              from the next billing period.
            </p>

            <div className="mt-6">
              <label htmlFor={seatsId} className="type-label text-text-1">
                Seats
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Remove one seat"
                  onClick={() => setSeats((s) => Math.max(1, s - 1))}
                  disabled={seats <= 1}
                  className={stepBtn}
                >
                  <Minus size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                </button>
                <input
                  id={seatsId}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={200}
                  value={seats}
                  onChange={(e) => {
                    const n = Math.floor(Number(e.target.value));
                    if (Number.isFinite(n)) setSeats(Math.min(200, Math.max(1, n)));
                  }}
                  className={cn(controlBase, "h-10 w-20! px-2 text-center tabular-nums")}
                />
                <button
                  type="button"
                  aria-label="Add one seat"
                  onClick={() => setSeats((s) => Math.min(200, s + 1))}
                  className={stepBtn}
                >
                  <Plus size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                </button>
              </div>
              <p className="type-caption mt-1 text-text-3">
                Extra seats are {money(SEAT_PRICE)} per month each, beyond what the plan includes.
              </p>
            </div>
          </div>

          <div className="border-t border-border bg-surface-2 p-6 sm:p-8 lg:border-l lg:border-t-0">
            <h3 className="type-title-m text-heading">
              {picked.length} {picked.length === 1 ? "state" : "states"}, {seats} {seats === 1 ? "seat" : "seats"}
            </h3>
            <p className="type-caption text-text-3">{annual ? "Per month, after the annual discount" : "Per month, billed monthly"}</p>
            <ul aria-live="polite" className="mt-4 space-y-2">
              {PLANS.map((p, i) => {
                const e = estimates[i];
                const best = p.id === cheapestId;
                return (
                  <li
                    key={p.id}
                    className={cn(
                      "flex items-start justify-between gap-3 rounded-r3 border bg-surface px-4 py-3",
                      best ? "border-accent-solid" : "border-border",
                    )}
                  >
                    <div className="min-w-0">
                      <p className="type-label text-heading">{p.name}</p>
                      <p className="type-caption text-text-3">
                        {e
                          ? e.extraStates > 0 || e.extraSeats > 0
                            ? [
                                e.extraStates > 0 ? `+${e.extraStates} state${e.extraStates === 1 ? "" : "s"}` : null,
                                e.extraSeats > 0 ? `+${e.extraSeats} seat${e.extraSeats === 1 ? "" : "s"}` : null,
                              ]
                                .filter(Boolean)
                                .join(", ")
                            : "No add-ons"
                          : "Scoped with you"}
                      </p>
                      {best ? <p className="type-caption font-semibold text-accent">Lowest for this mix</p> : null}
                    </div>
                    <div className="text-right">
                      <p className="type-title-m tabular-nums text-heading">{e ? money(e.monthly) : "Quote"}</p>
                      {e && annual ? <p className="type-caption text-text-3">{money(e.annualTotal)} / yr</p> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section aria-labelledby="compare-title">
        <h2 id="compare-title" className="type-display-m text-heading">
          Compare plans
        </h2>
        <div
          role="region"
          aria-label="Plan comparison, scrolls horizontally on small screens"
          tabIndex={0}
          className="mt-4 overflow-x-auto rounded-r6 border border-border bg-surface shadow-card"
        >
          <table className="w-full min-w-[820px] text-left">
            <caption className="sr-only-ui">Tender plans compared, feature by feature.</caption>
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="border-b border-border px-6 py-4">
                  <span className="sr-only-ui">Feature</span>
                </th>
                {PLANS.map((p) => (
                  <th
                    key={p.id}
                    scope="col"
                    className={cn(
                      "type-title-m border-b border-border px-4 py-4 text-heading",
                      p.id === RECOMMENDED && "bg-accent-tint",
                    )}
                  >
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            {FEATURES.map((g) => (
              <tbody key={g.group}>
                <tr>
                  <th scope="colgroup" colSpan={5} className="type-label border-b border-border bg-surface-2 px-6 py-2 text-text-2">
                    {g.group}
                  </th>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row" className="type-body-s border-b border-border px-6 py-3 align-top font-normal text-text-1">
                      {r.label}
                      {r.hint ? <span className="type-caption block text-text-3">{r.hint}</span> : null}
                    </th>
                    {r.cells.map((c, i) => (
                      <td
                        key={i}
                        className={cn(
                          "type-body-s border-b border-border px-4 py-3 align-top",
                          PLANS[i].id === RECOMMENDED && "bg-accent-tint/40",
                        )}
                      >
                        <CellValue value={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>
    </div>
  );
}

function CellValue({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <span className="inline-flex items-center gap-1.5 text-text-1">
        <Check size={16} strokeWidth={1.75} absoluteStrokeWidth aria-hidden className="text-success" />
        <span>Included</span>
      </span>
    );
  }
  if (value === false || value === "Not included") {
    return <span className="text-text-3">Not included</span>;
  }
  if (typeof value === "number") {
    return <span className="type-num text-text-1">{formatNumber(value)}</span>;
  }
  if (/^[\d,]+$/.test(value)) {
    return <span className="type-num text-text-1">{value}</span>;
  }
  return <span className="text-text-1">{value}</span>;
}
