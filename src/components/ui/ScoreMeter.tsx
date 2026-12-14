import { CircleAlert, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatSigned } from "@/lib/format";
import { scoreBand } from "@/lib/mock-data";
import { Citation, type CitationSource } from "./Citation";
import { ICON_14 } from "./icons";

function fillClass(score: number): string {
  if (score >= 75) return "bg-meter-strong";
  if (score >= 50) return "bg-meter-fair";
  if (score >= 25) return "bg-meter-weak";
  return "bg-meter-unlikely";
}

export interface ScoreMeterProps {
  /** 0 to 100. No percent sign. */
  score: number;
  /** "inline" is 56x4 plus number (tables, cards). "detail" is number, band, and a 6px bar with ticks. */
  variant?: "inline" | "detail";
  className?: string;
}

/** Winnability meter. Single-hue ramp, number always printed, band announced to screen readers. */
export function ScoreMeter({ score, variant = "inline", className }: ScoreMeterProps) {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  const band = scoreBand(s);
  const label = `Winnability ${s} out of 100, ${band.toLowerCase()}`;

  if (variant === "detail") {
    return (
      <div className={cn("w-full", className)}>
        <div className="flex items-baseline gap-3">
          <span className="type-num-l text-text-1" aria-hidden="true">{s}</span>
          <span className="type-label text-text-2" aria-hidden="true">{band}</span>
          <span className="sr-only-ui">{label}</span>
        </div>
        <div aria-hidden="true" className="relative mt-2 h-[6px] w-full overflow-hidden rounded-full bg-meter-track">
          <div className={cn("h-full rounded-full", fillClass(s))} style={{ width: `${s}%` }} />
          {[25, 50, 75].map((t) => (
            <span key={t} className="absolute top-0 h-full w-px bg-surface" style={{ left: `${t}%` }} />
          ))}
        </div>
        <div aria-hidden="true" className="type-num-s relative mt-1 h-4 text-text-3">
          {[25, 50, 75].map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${t}%` }}>{t}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span aria-hidden="true" className="h-1 w-14 shrink-0 overflow-hidden rounded-full bg-meter-track">
        <span className={cn("block h-full", fillClass(s))} style={{ width: `${s}%` }} />
      </span>
      <span aria-hidden="true" className="type-num w-[3ch] text-right font-semibold text-text-1">{s}</span>
      <span className="sr-only-ui">{label}</span>
    </span>
  );
}

export interface ScoreReasonItem {
  points: number;
  text: string;
  sourceN?: number;
}

/** Ruled list of score reasons: signed mono points, icon, text, optional citation. */
export function ScoreReasons({
  reasons,
  sources = [],
  className,
}: {
  reasons: ScoreReasonItem[];
  sources?: CitationSource[];
  className?: string;
}) {
  return (
    <ul className={cn("m-0 list-none p-0", className)}>
      {reasons.map((r, i) => {
        const positive = r.points >= 0;
        const src = r.sourceN ? sources.find((s) => s.n === r.sourceN) : undefined;
        return (
          <li key={i} className="flex items-start gap-2 border-b border-border py-2 last:border-b-0">
            <span className={cn("type-num w-8 shrink-0 text-right font-medium", positive ? "text-success" : "text-warning")}>
              {formatSigned(r.points)}
            </span>
            {positive ? (
              <Check {...ICON_14} className="mt-[3px] shrink-0 text-success" aria-label="Raises score" />
            ) : (
              <CircleAlert {...ICON_14} className="mt-[3px] shrink-0 text-warning" aria-label="Lowers score" />
            )}
            <span className="type-body-s min-w-0 flex-1 text-text-1">
              {r.text}
              {src && <> <Citation source={src} /></>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
