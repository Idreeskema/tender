import { cn } from "@/lib/cn";

/** A single placeholder bar. Pulses 0.6 to 1 opacity over 1.2s; static under reduced motion. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("h-3 bg-surface-2 animate-skeleton", className)} />;
}

export interface SkeletonRowsProps {
  rows?: number;
  /** Tailwind width classes for each column's bar. Default five columns. */
  columns?: string[];
  /** Appear only after this many ms (default 300) so fast loads never flash. */
  delayMs?: number;
  className?: string;
}

/** Hairline-separated skeleton rows matching the table row structure (40px). */
export function SkeletonRows({
  rows = 8,
  columns = ["w-8", "w-2/5", "w-16", "w-12", "w-14"],
  delayMs = 300,
  className,
}: SkeletonRowsProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn("animate-fade-in bg-surface opacity-0", className)}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex h-10 items-center gap-6 border-b border-border px-3">
          {columns.map((w, c) => (
            <Skeleton key={c} className={cn(w, c === 1 && "flex-1")} />
          ))}
        </div>
      ))}
      <span className="sr-only-ui">Loading</span>
    </div>
  );
}
