import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import { Card, iconSm } from "./bits";
import { asOf, coverage } from "./data";
import { PillLink, SoftHeader } from "./soft";

/** Source freshness: one dot per state, and a single warning when a source is delayed. */
export function CoverageCard({ className }: { className?: string }) {
  const delayed = coverage.filter((c) => c.status === "delayed");
  const sources = coverage.reduce((a, c) => a + c.sources, 0);
  return (
    <Card aria-labelledby="cov-h" className={cn("p-6 md:p-8", className)}>
      <SoftHeader
        id="cov-h"
        title="Data freshness"
        meta={`${coverage.length} states, ${formatNumber(sources)} sources, last full read ${asOf.time.replace(" ET", "")}`}
        action={<PillLink href="/opportunities/explore">Coverage</PillLink>}
      />
      <ul className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4">
        {coverage.map((c) => (
          <li key={c.code} className="flex min-w-0 items-start gap-3">
            <span aria-hidden className={cn("mt-[7px] block size-2.5 shrink-0 rounded-full", c.status === "fresh" ? "bg-success" : "bg-[#d98a00]")} />
            <div className="min-w-0">
              <p className="type-label text-heading">{c.state}</p>
              <p className={cn("text-[13px] leading-[18px]", c.status === "fresh" ? "text-text-3" : "font-semibold text-warning")}>
                {c.status === "fresh" ? `Current, ${c.checked}` : `Delayed, read ${c.checked}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {delayed.map((c) => (
        <p key={c.code} className="type-body-s mt-6 flex items-start gap-2.5 rounded-[20px] bg-chip-warning-bg px-4 py-3 text-chip-warning-fg">
          <AlertTriangle {...iconSm} aria-hidden className="mt-0.5 shrink-0" />
          <span>
            {c.state} portal timed out at {asOf.time.replace(" ET", "")}, so its {c.open} open solicitations may be missing items posted since {c.checked}.
          </span>
        </p>
      ))}
    </Card>
  );
}
