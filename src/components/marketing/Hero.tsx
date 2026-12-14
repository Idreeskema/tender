import Form from "next/form";
import { Award, Building2, FileDiff, Landmark, School } from "lucide-react";
import { cn } from "@/lib/cn";
import { BarFill } from "./Motion";
import { Container, MiniChip, MK, MK_TYPE } from "./parts";

const ICON = { size: 16, strokeWidth: 1.5, absoluteStrokeWidth: true, "aria-hidden": true } as const;

const SOURCES = [
  { label: "SAM.gov", icon: Landmark },
  { label: "State portals", icon: Building2 },
  { label: "School-district boards", icon: School },
  { label: "Amendments and Q&A", icon: FileDiff },
  { label: "Award notices", icon: Award },
];

const MIX = [
  { label: "SAM.gov", pct: 46, color: "var(--chart-1)" },
  { label: "State portals", pct: 28, color: "var(--chart-2)" },
  { label: "School districts", pct: 18, color: "var(--chart-3)" },
  { label: "Other notices", pct: 8, color: "var(--chart-4)" },
];

const REASONS = [
  { v: "+18", good: true, t: "NAICS 237990 is your primary code", loc: "Section B, page 4" },
  { v: "+14", good: true, t: "Place of performance is in a state you selected", loc: "Section A, page 1" },
  { v: "-9", good: false, t: "Asks for 3 past performance references in 5 years; you list 2", loc: "Section L.4.2, page 31" },
];

function Donut() {
  const r = 40;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="ui-card flex items-center gap-4 p-4 shadow-card">
      <svg role="img" aria-label="Source mix: SAM.gov 46%, state portals 28%, school districts 18%, other notices 8%" width="96" height="96" viewBox="0 0 110 110" className="shrink-0 -rotate-90">
        <circle cx="55" cy="55" r={r} fill="none" stroke="var(--chart-grid)" strokeWidth="14" />
        {MIX.map((m) => {
          const len = (m.pct / 100) * C;
          const el = (
            <circle key={m.label} cx="55" cy="55" r={r} fill="none" stroke={m.color} strokeWidth="14"
              strokeDasharray={`${Math.max(len - 3, 0)} ${C}`} strokeDashoffset={-acc} strokeLinecap="round" />
          );
          acc += len;
          return el;
        })}
      </svg>
      <div>
        <p className="text-[14px] font-semibold leading-5 text-heading">Where bids come from</p>
        <ul className="mt-1.5 grid gap-1">
          {MIX.slice(0, 3).map((m) => (
            <li key={m.label} className="flex items-center gap-2 text-[13px] leading-5 text-text-2">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: m.color }} />
              <span className="flex-1">{m.label}</span>
              <span className="tabular-nums font-semibold text-heading">{m.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ScoredRecord() {
  return (
    <div className="ui-card p-6 lg:pb-14">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[13px] text-text-3">W912DQ-27-R-0041</p>
        <MiniChip tone="accent">Open</MiniChip>
      </div>
      <p className="mt-2 text-[18px] font-semibold leading-6 tracking-[-0.01em] text-heading">Levee gate rehabilitation, Fort Calhoun, NE</p>
      <p className="text-[14px] leading-5 text-text-2">USACE Omaha District</p>

      <dl className="mt-4 grid grid-cols-3 gap-3 rounded-r3 bg-[var(--tile-blue-bg)] px-3 py-3">
        <div className="min-w-0">
          <dt className="text-[13px] text-text-3">Due</dt>
          <dd className="text-[14px] font-semibold tabular-nums text-heading">Jan 22, 2027</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[13px] text-text-3">Est. value</dt>
          <dd className="text-[14px] font-semibold tabular-nums text-heading">$4.2M</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[13px] text-text-3">Set-aside</dt>
          <dd className="text-[14px] font-semibold text-heading">
            <abbr title="Small business" className="no-underline">SB</abbr>
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-[14px] font-semibold text-text-2">Winnability</p>
        <p className="flex items-baseline gap-2">
          <span className="text-[32px] font-semibold leading-8 tracking-[-0.03em] tabular-nums text-heading">86</span>
          <span className="ui-delta">Strong</span>
        </p>
      </div>
      <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-meter-track" role="img" aria-label="Winnability 86 out of 100, strong">
        <BarFill percent={86} color="var(--meter-strong)" className="rounded-full" />
      </div>

      <ul className="mt-4">
        {REASONS.map((r) => (
          <li key={r.loc} className="flex gap-3 border-t border-border py-2.5">
            <span className={cn("w-8 shrink-0 text-right text-[14px] font-semibold tabular-nums", r.good ? "text-success" : "text-warning")}>
              <span className="sr-only-ui">{r.good ? "Adds" : "Subtracts"} </span>
              {r.v}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] leading-5 text-text-1">{r.t}</span>
              <span className="block text-[13px] leading-5 text-text-3">{r.loc}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="border-t border-border pt-3 text-[13px] leading-5 text-text-3">
        Sample record, scored for a 40-person civil contractor from 5 sections of the solicitation.
      </p>
    </div>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Container className="grid grid-cols-1 items-center gap-14 pb-20 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="min-w-0">
          <p className={MK_TYPE.eyebrow}>Federal, state, and school bids</p>
          <h1 id="hero-title" className={cn(MK_TYPE.h1, "mt-5 lg:!text-[64px]")}>
            Find the public bids your firm can win
          </h1>
          <p className={cn(MK_TYPE.lead, "mt-6 max-w-[560px] text-text-2")}>
            Tender reads every solicitation on SAM.gov and 11,000 state and district portals, pulls out what each one
            requires, and tells you which ones fit your firm. Every claim links to the page it came from.
          </p>

          <Form action="/signup" className="mt-9 flex w-full max-w-[560px] flex-col gap-3 sm:flex-row">
            <label htmlFor="hero-email" className="sr-only-ui">Work email</label>
            <input
              id="hero-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@firm.com"
              className="h-12 w-full min-w-0 shrink-0 rounded-full shadow-raise sm:flex-1 border border-border-strong bg-surface px-5 font-sans text-[16px] text-text-1 transition-[border-color,box-shadow] duration-[120ms] hover:border-text-3 focus:border-focus-ring focus:shadow-glow focus:outline-none"
            />
            <button type="submit" className={cn("h-12 shrink-0 rounded-full px-6", MK.inkButton, MK_TYPE.buttonLg)}>
              Find bids for my firm
            </button>
          </Form>
          <p className="mt-3 type-body-s text-text-3">14-day free trial. No card required.</p>

          <ul aria-label="Sources Tender reads" className="mt-10 flex max-w-[560px] flex-wrap gap-x-5 gap-y-2 border-t border-border pt-5">
            {SOURCES.map((s) => (
              <li key={s.label} className="inline-flex items-center gap-1.5 text-[14px] leading-5 text-text-2">
                <s.icon {...ICON} size={15} className="shrink-0 text-accent" />
                {s.label}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative min-w-0 lg:-mr-24 xl:-mr-32">
          <figcaption className="sr-only-ui">
            Tender reads five kinds of source and turns them into a scored record, shown here for a sample
            solicitation.
          </figcaption>
          <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[40px] bg-[var(--tile-blue-bg)] opacity-60 blur-2xl" />
          <div className="lg:pb-6 lg:rotate-[0.6deg]">
            <ScoredRecord />
          </div>
          <div className="mt-4 lg:absolute lg:-bottom-24 lg:-left-10 lg:mt-0 lg:w-[330px]">
            <Donut />
          </div>
        </figure>
      </Container>
    </section>
  );
}
