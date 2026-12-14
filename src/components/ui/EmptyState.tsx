import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON } from "./icons";

export interface EmptyStateProps {
  /** 20px lucide icon, e.g. <Inbox {...ICON_20} />. */
  icon?: ReactNode;
  /** Names the state: "No opportunities match these filters". */
  title: ReactNode;
  /** One sentence on what to do. */
  description?: ReactNode;
  /** One primary action (Button). */
  action?: ReactNode;
  className?: string;
}

/** Left-aligned empty state. No illustration, never centered. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex max-w-md flex-col items-start gap-2 px-6 py-10", className)}>
      {icon && <span className="text-text-2" aria-hidden="true">{icon}</span>}
      <h3 className="type-title-m text-text-1">{title}</h3>
      {description && <p className="type-body text-text-2">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export interface ErrorPanelProps {
  title?: ReactNode;
  /** Plain cause and what to do: "We couldn't load SAM.gov results (request timed out). Your filters are saved." */
  children: ReactNode;
  /** Retry button. */
  action?: ReactNode;
  className?: string;
}

/** Inline error panel with a 2px danger left edge. */
export function ErrorPanel({ title, children, action, className }: ErrorPanelProps) {
  return (
    <div role="alert" className={cn("flex items-start gap-3 border border-border border-l-2 border-l-danger bg-surface px-4 py-3", className)}>
      <TriangleAlert {...ICON} className="mt-[2px] shrink-0 text-danger" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="type-title-m text-text-1">{title}</p>}
        <p className="type-body text-text-2">{children}</p>
      </div>
      {action}
    </div>
  );
}

