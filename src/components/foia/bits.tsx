import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { SoftCard } from "@/components/library/soft";
import { ICON, StatusChip, type ChipTone } from "@/components/ui";
import { statusLabel, type FoiaStatus } from "./data";

export const STATUS_TONE: Record<FoiaStatus, ChipTone> = {
  drafting: "neutral",
  submitted: "accent",
  acknowledged: "info",
  fulfilled: "success",
  denied: "danger",
  appealed: "warning",
};

export function FoiaStatusChip({ status, className }: { status: FoiaStatus; className?: string }) {
  return (
    <StatusChip tone={STATUS_TONE[status]} dot className={className}>
      {statusLabel(status)}
    </StatusChip>
  );
}

/**
 * Required legal wording. Do not soften it or promise anonymity.
 * TODO: counsel review before launch
 */
export const REQUESTER_NOTICE =
  "Public-records requests are filed in your company's name. Responses may become public, and we cannot guarantee confidentiality.";

export function RequesterNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn("flex items-start gap-2.5 rounded-r3 bg-chip-info-bg px-4 py-3", className)}
    >
      <Info {...ICON} className="mt-0.5 shrink-0 text-info" aria-hidden="true" />
      {/* TODO: counsel review before launch */}
      <p className="type-body-s text-text-1">{REQUESTER_NOTICE}</p>
    </div>
  );
}

/** Big white card with a 16px semibold header row (SoftCard). `helper` is the caption under the title. */
export function Card({
  title,
  helper,
  actions,
  id,
  children,
  className,
}: {
  title: string;
  helper?: ReactNode;
  actions?: ReactNode;
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SoftCard id={id} title={title} meta={helper} action={actions} className={className}>
      {children}
    </SoftCard>
  );
}

export function dueTextClass(tone: "neutral" | "warning" | "danger"): string {
  return tone === "danger" ? "text-danger" : tone === "warning" ? "text-warning" : "text-text-3";
}
