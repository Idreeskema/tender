"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { MenuItem, Popover } from "@/components/app-shell/Popover";
import { formatCurrencyCompact } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Card } from "./bits";
import { pipeline, pipelineTotals, stats, type Period } from "./data";
import { SoftHeader, pillBase } from "./soft";

const PERIODS: { id: Period; label: string; vs: string }[] = [
  { id: "7d", label: "Last 7 days", vs: "vs last week" },
  { id: "30d", label: "Last 30 days", vs: "vs last month" },
];

function PeriodMenu({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const current = PERIODS.find((p) => p.id === period)!;
  return (
    <div className="relative">
      <button
        ref={ref}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Comparison period: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(pillBase, "transition-colors duration-[120ms] hover:bg-bg")}
      >
        {current.label}
        <ChevronDown size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="text-text-3" />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Comparison period" className="right-0 top-11 w-44">
        {PERIODS.map((p) => (
          <MenuItem
            key={p.id}
            selected={p.id === period}
            onClick={() => {
              onChange(p.id);
              setOpen(false);
            }}
          >
            {p.label}
          </MenuItem>
        ))}
      </Popover>
    </div>
  );
}

const STAGE_COLORS: Record<string, string> = {
  watch: "var(--chart-6)",
  bid: "var(--chart-1)",
  submitted: "var(--chart-2)",
  won: "var(--chart-3)",
};

const figLabel = "text-[13px] leading-5 text-text-2";
const figValue = "mt-1 block text-[28px] font-semibold leading-9 tracking-[-0.02em] tabular-nums text-heading";

/** Pipeline by stage: one stacked bar (face value), a per-stage legend, and the two figures the KPI row does not carry. */
export function PipelineOverview({ className }: { className?: string }) {
  const [period, setPeriod] = useState<Period>("30d");
  const vs = PERIODS.find((p) => p.id === period)!.vs;
  const weightedStat = stats.find((s) => s.key === "pipeline")!;
  const change = weightedStat.change[period];
  const live = pipeline.filter((p) => p.id !== "nobid");
  const totalValue = live.reduce((a, p) => a + p.value, 0);
  const stage = (id: string) => pipeline.find((p) => p.id === id)!;
  const submitted = stage("submitted");
  const watch = stage("watch");
  const bid = stage("bid");

  return (
    <Card aria-labelledby="pipe-h" className={cn("@container flex flex-col p-6 md:p-8", className)}>
      <SoftHeader
        id="pipe-h"
        title="Pipeline by stage"
        meta={
          <>
            Face value of live deals, {formatCurrencyCompact(totalValue)} in all. Weighted pipeline moved {change >= 0 ? "up" : "down"} {Math.abs(change).toFixed(1)}% {vs}.
          </>
        }
        action={<PeriodMenu period={period} onChange={setPeriod} />}
      />

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 @xl:grid-cols-2">
        <div>
          <span className={figLabel}>Active pursuits</span>
          <span className={figValue}>{pipelineTotals.openCount}</span>
          <span className="text-[13px] leading-5 text-text-3">
            {watch.count} watching, {bid.count} bidding
          </span>
        </div>
        <div>
          <span className={figLabel}>Awaiting award</span>
          <span className={figValue}>{formatCurrencyCompact(submitted.value)}</span>
          <span className="text-[13px] leading-5 text-text-3">{submitted.count} submitted</span>
        </div>
      </div>

      <div className="mt-6">
          <span className={figLabel}>Share of face value by stage</span>
          <div
            role="img"
            aria-label={`Face value by stage: ${live.map((p) => `${p.stage} ${formatCurrencyCompact(p.value)}`).join(", ")}`}
            className="mt-3 flex h-6 w-full gap-[3px] overflow-hidden rounded-full"
          >
            {live.map((p) => (
              <span key={p.id} className="block h-full min-w-1.5 first:rounded-l-full last:rounded-r-full" style={{ width: `${(p.value / totalValue) * 100}%`, background: STAGE_COLORS[p.id] }} />
            ))}
          </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 @xl:grid-cols-4">
        {live.map((p) => (
          <li key={p.id} className="min-w-0">
            <span className="flex items-center gap-2 text-[13px] leading-5 text-text-2">
              <span aria-hidden className="block size-2.5 shrink-0 rounded-full" style={{ background: STAGE_COLORS[p.id] }} />
              {p.stage}
            </span>
            <span className="mt-1 block text-[20px] font-semibold leading-7 tabular-nums text-heading">{formatCurrencyCompact(p.value)}</span>
            <span className="text-[13px] leading-5 text-text-3">
              {p.count} {p.count === 1 ? "deal" : "deals"}, {Math.round((p.value / totalValue) * 100)}%
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        <Link href="/pipeline" className="type-label inline-flex items-center gap-1 text-accent hover:text-accent-hover">
          Open pipeline
          <ArrowRight size={14} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
        </Link>
      </div>
    </Card>
  );
}
