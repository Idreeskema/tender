import { cn } from "@/lib/cn";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  /** Use border-strong (under table headers) instead of the default hairline. */
  strong?: boolean;
  className?: string;
}

/** 1px rule. */
export function Divider({ orientation = "horizontal", strong, className }: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn("w-px self-stretch", strong ? "bg-border-strong" : "bg-border", className)}
      />
    );
  }
  return <hr className={cn("m-0 h-px w-full border-0", strong ? "bg-border-strong" : "bg-border", className)} />;
}
