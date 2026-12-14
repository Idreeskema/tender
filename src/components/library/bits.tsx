import type { ReactNode } from "react";
import { Check, FileText, FileType } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_12, Spinner, StatusChip } from "@/components/ui";
import type { CparsRating, FileKind, IndexStatus, Outcome } from "./data";

/** Word files use the text-page icon in accent blue; PDFs use the typed-page icon in neutral. */
export function FileIcon({ kind, size = 20, className }: { kind: FileKind; size?: number; className?: string }) {
  const props = { size, strokeWidth: 1.5, absoluteStrokeWidth: true, "aria-hidden": true as const };
  return kind === "docx" ? (
    <FileText {...props} className={cn("shrink-0 text-chip-accent-fg", className)} />
  ) : (
    <FileType {...props} className={cn("shrink-0 text-text-2", className)} />
  );
}

export const KIND_LABEL: Record<FileKind, string> = { docx: "Word", pdf: "PDF" };

export function OutcomeChip({ outcome }: { outcome: Outcome | null }) {
  if (outcome === null) return <span className="type-body-s text-text-3">Not set</span>;
  if (outcome === "Won") return <StatusChip status="Won" />;
  if (outcome === "Lost") return <StatusChip status="Lost" />;
  return <StatusChip tone="outline">Not submitted</StatusChip>;
}

export function IndexChip({ status }: { status: IndexStatus }) {
  return status === "Indexed" ? (
    <StatusChip tone="success" icon={<Check {...ICON_12} />}>Indexed</StatusChip>
  ) : (
    <StatusChip tone="info" icon={<Spinner size={12} />}>Processing</StatusChip>
  );
}

export function CparsChip({ rating }: { rating: CparsRating }) {
  if (rating === "Not rated") return <StatusChip tone="outline">Owner reference</StatusChip>;
  const tone = rating === "Exceptional" ? "won" : rating === "Very Good" ? "success" : rating === "Satisfactory" ? "neutral" : "warning";
  return <StatusChip tone={tone}>CPARS: {rating}</StatusChip>;
}

/** Label over value, for the small fact grids in cards and the drawer. */
export function Fact({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="type-caption text-text-3">{label}</dt>
      <dd className="type-body-s mt-0.5 text-text-1">{children}</dd>
    </div>
  );
}

/** Bordered white card, same recipe as the rest of the app. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-r4 border border-border bg-surface shadow-card", className)}>{children}</div>;
}
