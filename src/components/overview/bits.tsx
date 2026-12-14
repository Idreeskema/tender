import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ScoreMeter, SetAsideTag, StatusChip, buttonClasses } from "@/components/ui";
import { controlBase, controlHeight } from "@/components/ui/styles";

/** Shared page-level bits for the Overview / Pre-bid / Alerts / Opportunities / Settings screens. */

export const iconProps = { size: 16, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;
export const iconSm = { size: 14, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

export type Tone = "neutral" | "accent" | "success" | "won" | "warning" | "danger" | "info";

/** Status chip (22px, radius 4). Thin wrapper over the shared StatusChip; children may include a 14px icon. */
export function Chip({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <StatusChip tone={tone} className={className}>
      {children}
    </StatusChip>
  );
}

/** Set-aside tag: white chip with a strong outline. */
export function SetAside({ children }: { children: ReactNode }) {
  return <SetAsideTag>{children}</SetAsideTag>;
}

/** Page title row: h1, one line of meta, actions on the right. Sits on the gray page above the cards. */
export function PageHeader({
  title,
  meta,
  actions,
  className,
}: {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-5", className)}>
      <div className="min-w-0">
        <h1 className="type-title-l text-heading">{title}</h1>
        {meta ? <p className="type-body-s mt-1 text-text-3">{meta}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** White card: large radius, 1px border, soft shadow. Use `flush` content (tables, ruled lists) edge to edge. */
export function Card({
  children,
  className,
  as: As = "section",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "aside";
  "aria-labelledby"?: string;
  "aria-label"?: string;
  id?: string;
}) {
  return (
    <As className={cn("min-w-0 ui-card", className)} {...rest}>
      {children}
    </As>
  );
}

/** Card header row: title-m heading, caption meta, an action (link or button) on the right. */
export function CardHeader({
  title,
  id,
  meta,
  action,
  className,
  as: As = "h2",
}: {
  title: ReactNode;
  id?: string;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-5 pb-3 pt-4", className)}>
      <div className="min-w-0">
        <As id={id} className="type-title-m text-heading">
          {title}
        </As>
        {meta ? <p className="text-[13px] leading-[18px] mt-0.5 text-text-3">{meta}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2 pt-0.5">{action}</div> : null}
    </div>
  );
}

/** Plain-text link style for card header actions ("All 38 matches", "Open pipeline"). */
export const cardLink = "type-label inline-flex items-center gap-1 text-accent hover:text-accent-hover";

/** Section heading inside a card or panel (no card chrome). */
export function SectionHead({
  title,
  meta,
  id,
  right,
}: {
  title: string;
  meta?: ReactNode;
  id?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 pb-2">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h2 id={id} className="type-title-m text-heading">
          {title}
        </h2>
        {meta ? <span className="text-[13px] leading-[18px] text-text-3">{meta}</span> : null}
      </div>
      {right}
    </div>
  );
}

/** Inline winnability meter (56x4 track, number beside). Wraps the shared ScoreMeter. */
export function Score({ value }: { value: number }) {
  return <ScoreMeter score={value} />;
}

/* Button class strings for plain <button>/<a>; same look as <Button> from @/components/ui. */
export const btnPrimary = buttonClasses({ variant: "primary", size: "md" });
export const btnSecondary = buttonClasses({ variant: "secondary", size: "md" });
export const btnGhost = buttonClasses({ variant: "ghost", size: "md" });
export const btnDanger = buttonClasses({ variant: "danger", size: "md" });
/** Add after a btn* string for the 32px size. */
export const btnSm = "h-8! px-3!";

/** Text input / native select: 40px, radius 6, blue border and glow on focus. */
export const inputCls = cn(controlBase, controlHeight.md);

export function Field({
  label,
  htmlFor,
  helper,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  helper?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="type-label mb-1.5 block text-text-1">
        {label}
      </label>
      {children}
      {helper ? (
        <p id={`${htmlFor}-help`} className="text-[13px] leading-[18px] mt-1 text-text-3">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

/** Ruled definition row used in key-facts lists. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 last:border-b-0">
      <dt className="type-body-s text-text-2">{label}</dt>
      <dd className="type-body-s text-right text-text-1">{children}</dd>
    </div>
  );
}
