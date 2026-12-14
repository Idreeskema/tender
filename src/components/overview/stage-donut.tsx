import { cn } from "@/lib/cn";
import { formatCurrencyCompact } from "@/lib/format";
import { Card } from "./bits";
import { pipeline } from "./data";
import { PillLink, SoftHeader } from "./soft";

/* Four series only. Identity is never colour alone: each swatch sits in a legend beside the stage name, count and value. */
const COLORS: Record<string, string> = {
  watch: "var(--chart-6)",
  bid: "var(--chart-1)",
  submitted: "var(--chart-2)",
  won: "var(--chart-3)",
};

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 3;

/** Deals by stage: a donut with the live deal count in the middle and a full legend. No-bid deals are left out and said so. */
export function StageDonut({ className }: { className?: string }) {
  const live = pipeline.filter((p) => p.id !== "nobid");
  const nobid = pipeline.find((p) => p.id === "nobid")!;
  const total = live.reduce((a, p) => a + p.count, 0);
  let offset = 0;

  return (
    <Card aria-labelledby="stage-h" className={cn("flex flex-col p-6 md:p-7", className)}>
      <SoftHeader id="stage-h" title="Deals by stage" meta="Live pursuits, no-bids excluded" action={<PillLink href="/pipeline">Pipeline</PillLink>} />
      <div className="relative mx-auto size-[150px]">
        <svg
          viewBox="0 0 120 120"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${total} deals by stage: ${live.map((p) => `${p.stage} ${p.count}`).join(", ")}`}
        >
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--chart-grid)" strokeWidth="14" />
          {live.map((p) => {
            const len = (p.count / total) * C;
            const seg = Math.max(len - GAP, 1);
            const el = (
              <circle
                key={p.id}
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke={COLORS[p.id]}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${seg} ${C - seg}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[34px] font-semibold leading-10 tracking-[-0.03em] tabular-nums text-heading">{total}</span>
          <span className="text-[13px] leading-[18px] text-text-3">live deals</span>
        </div>
      </div>
      <ul className="mt-5 grid gap-2.5">
        {live.map((p) => (
          <li key={p.id} className="flex items-center gap-3">
            <span aria-hidden className="block size-3 shrink-0 rounded-full" style={{ background: COLORS[p.id] }} />
            <span className="min-w-0 flex-1 text-[14px] leading-5 text-text-1">{p.stage}</span>
            <span className="shrink-0 text-[13px] tabular-nums text-text-2">{p.count}</span>
            <span className="w-14 shrink-0 text-right text-[14px] font-semibold tabular-nums text-heading">{formatCurrencyCompact(p.value)}</span>
          </li>
        ))}
      </ul>
      <p className="text-[13px] leading-[18px] mt-4 text-text-3">
        Face value. {nobid.count} no-bid deals, {formatCurrencyCompact(nobid.value)}, are left out.
      </p>
    </Card>
  );
}
