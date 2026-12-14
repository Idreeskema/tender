import Link from "next/link";
import type { ComponentType } from "react";
import { ArrowDownRight, ArrowUpRight, CalendarClock, Layers, Search, Target, type LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";
import { stats, type StatKey } from "./data";

/** Mock 8-point trends behind each KPI (deterministic, no randomness). */
const SERIES: Record<StatKey, number[]> = {
  open: [1180, 1196, 1210, 1204, 1231, 1248, 1262, 1284],
  matches: [24, 26, 25, 29, 31, 30, 35, 38],
  pipeline: [4.1, 4.3, 4.2, 4.6, 4.9, 5.0, 5.3, 5.6],
  median: [30, 29, 28, 28, 26, 25, 24, 23],
};

const META: Record<StatKey, { Icon: ComponentType<LucideProps>; tile: string; stroke: string }> = {
  open: { Icon: Search, tile: "ui-tile-blue", stroke: "var(--chart-1)" },
  matches: { Icon: Target, tile: "ui-tile-violet", stroke: "var(--chart-2)" },
  pipeline: { Icon: Layers, tile: "ui-tile-green", stroke: "var(--chart-3)" },
  median: { Icon: CalendarClock, tile: "ui-tile-amber", stroke: "var(--chart-4)" },
};

/** Decorative sparkline: line, soft fill and an end dot. The figure beside it carries the data. */
export function Sparkline({ values, stroke, id }: { values: number[]; stroke: string; id: string }) {
  const w = 96;
  const h = 36;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - 6) + 1, h - 4 - ((v - min) / (max - min || 1)) * (h - 10)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.22" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${lx.toFixed(1)} ${h} L1 ${h} Z`} fill={`url(#sp-${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lx} cy={ly} r="3" fill="var(--surface)" stroke={stroke} strokeWidth="2" />
    </svg>
  );
}

/** Four KPI cards: icon tile, label, big number, delta chip and sparkline. The arrow tile is the card's link. */
export function KpiRow({ className }: { className?: string }) {
  return (
    <ul aria-label="Key figures" className={cn("grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-4", className)}>
      {stats.map((s) => {
        const { Icon, tile, stroke } = META[s.key];
        const change = s.change["30d"];
        // Median days falling is good news; everything else rising is.
        const good = s.key === "median" ? change <= 0 : change >= 0;
        const Arrow = change >= 0 ? ArrowUpRight : ArrowDownRight;
        return (
          <li key={s.key} className="ui-card group relative flex flex-col gap-4 p-5 transition-shadow duration-[120ms] focus-within:outline-2 focus-within:outline-focus-ring">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={cn("ui-tile", tile)}>
                  <Icon size={20} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                </span>
                <p className="type-body-s min-w-0 text-text-2">{s.label}</p>
              </div>
              <Link
                href={s.href}
                aria-label={`Open ${s.label}`}
                className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-text-2 shadow-btn transition-colors duration-[120ms] hover:bg-bg hover:text-text-1 after:absolute after:inset-0 after:rounded-r6 after:content-[''] focus-visible:outline-none"
              >
                <ArrowUpRight size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
              </Link>
            </div>
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[30px] font-semibold leading-9 tracking-[-0.03em] tabular-nums text-heading">{s.value}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={cn("ui-delta", !good && "ui-delta-down")}>
                    <Arrow size={12} strokeWidth={2} absoluteStrokeWidth aria-hidden />
                    <span className="sr-only-ui">{change >= 0 ? "Up " : "Down "}</span>
                    {Math.abs(change).toFixed(1)}%
                  </span>
                  <span className="text-[13px] leading-[18px] text-text-3">vs last month</span>
                </p>
              </div>
              <Sparkline values={SERIES[s.key]} stroke={stroke} id={s.key} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
