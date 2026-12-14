import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ChipTone = "neutral" | "accent" | "success" | "won" | "warning" | "danger" | "info" | "outline";

export type StatusName =
  | "Watching" | "Bidding" | "Open" | "No-bid" | "Submitted" | "Won" | "Lost"
  | "Draft" | "Compliant" | "Non-compliant" | "Needs review"
  | "Due in 7 days" | "Overdue" | "Amendment issued" | "Q&A open"
  | "Met" | "Partial" | "Gap" | "Unreviewed";

const STATUS_TONE: Record<StatusName, ChipTone> = {
  Watching: "neutral",
  Draft: "neutral",
  "No-bid": "neutral",
  Lost: "neutral",
  Unreviewed: "neutral",
  Bidding: "accent",
  Open: "accent",
  Submitted: "success",
  Compliant: "success",
  Met: "success",
  Won: "won",
  "Due in 7 days": "warning",
  "Needs review": "warning",
  Partial: "warning",
  Overdue: "danger",
  "Non-compliant": "danger",
  Gap: "danger",
  "Amendment issued": "info",
  "Q&A open": "info",
};

const TONE_CLASS: Record<ChipTone, string> = {
  neutral: "bg-chip-neutral-bg text-chip-neutral-fg",
  accent: "bg-chip-accent-bg text-chip-accent-fg",
  success: "bg-chip-success-bg text-chip-success-fg",
  won: "bg-chip-won-bg text-chip-won-fg",
  warning: "bg-chip-warning-bg text-chip-warning-fg",
  danger: "bg-chip-danger-bg text-chip-danger-fg",
  info: "bg-chip-info-bg text-chip-info-fg",
  outline: "bg-white text-chip-neutral-fg border border-border-strong",
};

export interface StatusChipProps {
  /** Named status. Picks the tone and default text. */
  status?: StatusName;
  /** Override tone (required when no `status`). */
  tone?: ChipTone;
  /** Chip text. Defaults to `status`. Always text, never color alone. */
  children?: ReactNode;
  /** Leading 14px lucide icon. */
  icon?: ReactNode;
  /** Leading 6px dot. */
  dot?: boolean;
  className?: string;
}

/** 22px high, pill, 12/16 600. */
export function StatusChip({ status, tone, children, icon, dot, className }: StatusChipProps) {
  const t: ChipTone = tone ?? (status ? STATUS_TONE[status] : "neutral");
  return (
    <span
      className={cn(
        "ui-chip inline-flex h-[22px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 type-caption font-semibold",
        TONE_CLASS[t],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-current" />}
      {icon && <span aria-hidden="true" className="flex">{icon}</span>}
      {children ?? status}
    </span>
  );
}

/** Set-aside tag (SB, 8(a), HUBZone, SDVOSB, WOSB): white with a 1px strong outline. */
export function SetAsideTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <StatusChip tone="outline" className={className}>
      {children}
    </StatusChip>
  );
}
