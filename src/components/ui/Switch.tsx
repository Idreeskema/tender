"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label to the right. If omitted, pass aria-label. */
  label?: ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

/** 40x22 pill switch. Accent when on. Screen readers hear the label plus "On" or "Off". */
export function Switch({ checked, onChange, label, disabled, id, className, ...aria }: SwitchProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-label={aria["aria-label"]}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full border transition-colors duration-[150ms]",
          checked ? "border-accent-solid bg-accent-solid" : "border-border-strong bg-border-strong",
          "focus-visible:shadow-glow disabled:border-border disabled:bg-surface-2 disabled:opacity-60",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-[2px] h-4 w-4 rounded-full transition-transform duration-[150ms] ease-enter",
            checked ? "translate-x-[18px] bg-white" : "translate-x-0 bg-white",
            disabled && "bg-white",
          )}
        />
        <span className="sr-only-ui">{checked ? "On" : "Off"}</span>
      </button>
      {label && <span className="type-body text-text-1">{label}</span>}
    </span>
  );
}
