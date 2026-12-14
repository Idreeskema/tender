import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { STEPS } from "./data";

/** Vertical step list for wide screens. Visited steps are links back; later steps wait until Next reaches them. */
export function StepRail({
  step,
  maxStep,
  onGo,
  onReset,
  className,
}: {
  step: number;
  maxStep: number;
  onGo: (i: number) => void;
  onReset: () => void;
  className?: string;
}) {
  return (
    <aside className={cn("flex-col justify-between px-3 pt-2 pb-4", className)}>
      <nav aria-label="Proposal steps">
        <ol className="m-0 list-none p-0">
          {STEPS.map((s, i) => {
            const done = i < maxStep;
            const current = i === step;
            const reachable = i <= maxStep;
            return (
              <li key={s.id} className="relative pb-1">
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn("absolute left-[19px] top-9 h-[calc(100%-28px)] w-0.5", done ? "bg-accent-solid" : "bg-border")}
                  />
                )}
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onGo(i)}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-full px-2.5 py-1 text-left transition-colors duration-[120ms]",
                    current ? "bg-surface [box-shadow:var(--shadow-raise)]" : reachable ? "hover:bg-surface/70" : "",
                    "disabled:cursor-not-allowed",
                  )}
                >
                  <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center">
                    {current ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-accent-solid bg-surface">
                        <span className="h-2 w-2 rounded-full bg-accent-solid" />
                      </span>
                    ) : done ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-solid text-white">
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="h-5 w-5 rounded-full border-2 border-border-strong bg-surface" />
                    )}
                  </span>
                  <span className={cn("type-label", current ? "text-heading" : done ? "text-text-1" : "text-text-3")}>
                    {s.label}
                    {done && !current && <span className="sr-only-ui">, completed</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <Button variant="ghost" size="sm" onClick={onReset} className="self-start text-text-2 shadow-none!">
        Start over
      </Button>
    </aside>
  );
}

/** Compact progress for phones and tablets: "Step 2 of 5: Outline" over a segmented bar. */
export function StepBar({ step, maxStep, onGo, className }: { step: number; maxStep: number; onGo: (i: number) => void; className?: string }) {
  return (
    <nav aria-label="Proposal steps" className={cn("px-4 pb-2 pt-1", className)}>
      <p className="type-label text-heading">
        Step {step + 1} of {STEPS.length}: {STEPS[step].label}
      </p>
      <ol className="m-0 mt-2 flex list-none gap-1 p-0">
        {STEPS.map((s, i) => (
          <li key={s.id} className="flex-1">
            <button
              type="button"
              disabled={i > maxStep}
              onClick={() => onGo(i)}
              aria-label={`${s.label}${i < maxStep ? ", completed" : ""}`}
              aria-current={i === step ? "step" : undefined}
              className="group flex h-5 w-full items-center disabled:cursor-not-allowed"
            >
              <span className={cn("h-[3px] w-full rounded-full", i <= maxStep ? "bg-accent-solid" : "bg-border-strong")} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
