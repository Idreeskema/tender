"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { dueWeeks } from "./data";

const Y_MAX = 50;
const TICKS = [0, 10, 20, 30, 40, 50];
const N = dueWeeks.length;
/** Horizontal position (percent) of week i: points sit mid-slot so they line up with the labels below. */
const xPct = (i: number) => ((i + 0.5) / N) * 100;
const yPct = (v: number) => 100 - (v / Y_MAX) * 100;

/**
 * Bids closing by due week as an area line chart. Every point is a button, so the value is reachable by
 * keyboard; the busiest week is highlighted until you point at or focus another. A screen-reader table
 * carries every figure.
 */
export function DueWeekChart() {
  const total = dueWeeks.reduce((a, d) => a + d.count, 0);
  const peakIndex = dueWeeks.reduce((best, d, i, all) => (d.count > all[best].count ? i : best), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? peakIndex;

  const pts = dueWeeks.map((d, i) => `${xPct(i)},${yPct(d.count)}`);
  const line = `M${pts.join(" L")}`;
  const area = `${line} L${xPct(N - 1)},100 L${xPct(0)},100 Z`;

  return (
    <figure className="m-0">
      <div className="flex gap-3" onMouseLeave={() => setPicked(null)}>
        <div aria-hidden className="text-[13px] leading-[18px] relative h-[240px] w-7 shrink-0 text-right tabular-nums text-text-3">
          {TICKS.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${yPct(t)}%` }}>
              {t}
            </span>
          ))}
        </div>
        <div className="relative h-[240px] min-w-0 flex-1">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="due-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--chart-1)" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--chart-1)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {TICKS.map((t) => (
              <line key={t} x1="0" x2="100" y1={yPct(t)} y2={yPct(t)} stroke="var(--chart-grid)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            <line x1={xPct(active)} x2={xPct(active)} y1="0" y2="100" stroke="var(--chart-1)" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <path d={area} fill="url(#due-area)" />
            <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {dueWeeks.map((d, i) => {
            const on = i === active;
            return (
              <button
                key={d.week}
                type="button"
                aria-label={`Week of ${d.week}: ${d.count} bids close`}
                aria-pressed={on}
                onMouseEnter={() => setPicked(i)}
                onFocus={() => setPicked(i)}
                onBlur={() => setPicked(null)}
                className="absolute flex size-8 -translate-x-1/2 translate-y-1/2 cursor-pointer items-center justify-center rounded-full"
                style={{ left: `${xPct(i)}%`, bottom: `${100 - yPct(d.count)}%` }}
              >
                <span aria-hidden className={cn("block rounded-full border-2 border-chart-1 bg-surface transition-all duration-[120ms]", on ? "size-3.5" : "size-2.5")} />
                {on ? (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-full bg-text-1 px-3 py-1 text-[13px] font-semibold leading-4 tabular-nums text-white"
                  >
                    {d.count} bids
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden className="mt-2 flex gap-3 pl-10">
        {dueWeeks.map((d, i) => (
          <span key={d.week} className={cn("text-[13px] leading-[18px] min-w-0 flex-1 text-center tabular-nums", i === active ? "font-semibold text-text-1" : "text-text-3")}>
            {d.week}
          </span>
        ))}
      </div>
      <figcaption className="text-[13px] leading-[18px] mt-4 text-text-3">
        {total} matches in your states and NAICS codes, by week of due date (weeks begin Monday).
      </figcaption>
      <table className="sr-only-ui">
        <caption>Bids closing by due week</caption>
        <thead>
          <tr>
            <th scope="col">Week beginning</th>
            <th scope="col">Bids closing</th>
          </tr>
        </thead>
        <tbody>
          {dueWeeks.map((d) => (
            <tr key={d.week}>
              <th scope="row">{d.week}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
