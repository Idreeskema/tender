import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import type { ChipTone } from "@/components/ui";
import type { Stage } from "./data";

/** Round initials avatar. Neutral, so it never competes with status color. */
export function Avatar({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <span
      title={name}
      aria-label={name}
      role="img"
      style={{ width: size, height: size }}
      className={cn(
        "type-caption inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 leading-none font-semibold tracking-tight text-text-2",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

/** Chip tone for a pipeline stage. */
export const STAGE_TONE: Record<Stage, ChipTone> = {
  watch: "neutral",
  bid: "accent",
  nobid: "neutral",
  submitted: "info",
  won: "won",
};

/** 8px stage marker used in column headers and stage tabs. Decorative; the stage name is always printed. */
export const STAGE_DOT: Record<Stage, string> = {
  watch: "bg-text-3",
  bid: "bg-accent-solid",
  nobid: "bg-border-strong",
  submitted: "bg-info",
  won: "bg-success",
};

export function StageDot({ stage, className }: { stage: Stage; className?: string }) {
  return <span aria-hidden className={cn("inline-block h-2 w-2 shrink-0 rounded-full", STAGE_DOT[stage], className)} />;
}
