"use client";

import { secondaryButtonClass } from "./Field";
import { cn } from "@/lib/cn";

/** Visual only: no provider is wired up yet. */
export function OAuthButtons() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <button type="button" className={cn(secondaryButtonClass, "w-full")}>
        <span aria-hidden className="font-sans text-[15px] font-semibold leading-none">G</span>
        Google
        <span className="sr-only"> (not connected in this preview)</span>
      </button>
      <button type="button" className={cn(secondaryButtonClass, "w-full")}>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden fill="currentColor">
          <rect x="0" y="0" width="6.5" height="6.5" />
          <rect x="7.5" y="0" width="6.5" height="6.5" />
          <rect x="0" y="7.5" width="6.5" height="6.5" />
          <rect x="7.5" y="7.5" width="6.5" height="6.5" />
        </svg>
        Microsoft
        <span className="sr-only"> (not connected in this preview)</span>
      </button>
    </div>
  );
}

export function OrRule({ children = "or" }: { children?: string }) {
  return (
    <div className="flex items-center gap-3" role="separator">
      <span className="h-px flex-1 bg-border" />
      <span className="type-caption text-text-3">{children}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
