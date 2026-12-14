import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export const SIGNUP_STEPS = ["Account", "Geography", "Customers", "Capabilities", "Summary"] as const;

export interface StepperProps {
  /** Zero-based index of the current step. */
  current: number;
  /** Step labels. Default is the five signup steps. */
  steps?: readonly string[];
  /** Called when a completed step is clicked. */
  onStepClick?: (index: number) => void;
  className?: string;
  "aria-label"?: string;
}

/**
 * Circle + line stepper. 32px circles with a 2px border; completed = solid blue with a white check,
 * current = white with blue border and a blue center dot, upcoming = white with gray border and gray dot.
 * Connecting line is 2px (blue once the step before it is complete). 12px/600 label under each circle.
 * Mobile collapses to "Step n of N: Label" and a segmented bar.
 */
export function Stepper({ current, steps = SIGNUP_STEPS, onStepClick, className, ...aria }: StepperProps) {
  const total = steps.length;
  return (
    <nav aria-label={aria["aria-label"] ?? "Progress"} className={className}>
      {/* Mobile */}
      <div className="md:hidden">
        <p className="type-label text-heading">
          Step {current + 1} of {total}: {steps[current]}
        </p>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s} className={cn("h-[3px] flex-1 rounded-full", i <= current ? "bg-accent-solid" : "bg-[#d3d3d3]")} />
          ))}
        </div>
      </div>

      {/* Desktop */}
      <ol className="m-0 hidden list-none p-0 md:flex">
        {steps.map((label, i) => {
          const done = i < current;
          const isCurrent = i === current;
          const circle = (
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2",
                done && "border-accent-solid bg-accent-solid text-white",
                isCurrent && "border-accent-solid bg-white",
                !done && !isCurrent && "border-[#d3d3d3] bg-white",
              )}
            >
              {done ? (
                <Check size={16} strokeWidth={3} aria-hidden="true" />
              ) : (
                <span className={cn("h-2.5 w-2.5 rounded-full", isCurrent ? "bg-accent-solid" : "bg-[#d3d3d3]")} />
              )}
            </span>
          );
          const text = (
            <span
              className={cn(
                "type-caption mt-2 block text-center font-semibold",
                isCurrent ? "text-heading" : "text-text-3",
              )}
            >
              {label}
              <span className="sr-only-ui">{done ? " (completed)" : isCurrent ? " (current step)" : ""}</span>
            </span>
          );
          const clickable = done && onStepClick;
          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-1 flex-col items-center"
            >
              {i < total - 1 && (
                <span
                  aria-hidden="true"
                  className={cn("absolute left-1/2 top-[15px] h-[2px] w-full", done ? "bg-accent-solid" : "bg-[#d3d3d3]")}
                />
              )}
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick(i)}
                  className="flex flex-col items-center rounded-r2 hover:[&_span:last-child]:underline"
                >
                  {circle}
                  {text}
                </button>
              ) : (
                <>
                  {circle}
                  {text}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
