import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Keyboard hint key cap. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-r1 border border-border-strong bg-surface-2 px-1 type-num-s text-text-2",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
