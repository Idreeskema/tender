import { AlertTriangle, Check, CircleHelp, X } from "lucide-react";
import { ICON_14, StatusChip, type ChipTone } from "@/components/ui";
import { STATUS_LABEL, type ReqStatus } from "./data";

const MAP: Record<ReqStatus, { tone: ChipTone; icon: React.ReactNode }> = {
  met: { tone: "success", icon: <Check {...ICON_14} /> },
  partial: { tone: "warning", icon: <AlertTriangle {...ICON_14} /> },
  missing: { tone: "danger", icon: <X {...ICON_14} /> },
  unclear: { tone: "info", icon: <CircleHelp {...ICON_14} /> },
};

/** Requirement status chip: shared StatusChip with a leading icon, so status never relies on color. */
export function ReqStatusChip({ status }: { status: ReqStatus }) {
  const m = MAP[status];
  return (
    <StatusChip tone={m.tone} icon={m.icon}>
      {STATUS_LABEL[status]}
    </StatusChip>
  );
}

export const STATUS_ORDER: Record<ReqStatus, number> = { missing: 0, partial: 1, unclear: 2, met: 3 };

export const PLACEHOLDER_RE = /\[NEEDS INPUT[^\]]*\]/g;

export function countPlaceholders(text: string): number {
  return (text.match(PLACEHOLDER_RE) ?? []).length;
}

export function wordCount(text: string): number {
  return text.replace(PLACEHOLDER_RE, "").split(/\s+/).filter(Boolean).length;
}
