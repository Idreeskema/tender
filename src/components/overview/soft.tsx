import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** Soft-UI building blocks for the Overview. Cards themselves come from ./bits (`Card`). */

/** Card header: 16px semibold title and caption at left, a pill (menu or link) at right. */
export function SoftHeader({
  id,
  title,
  meta,
  action,
}: {
  id?: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <h2 id={id} className="type-title-m text-heading">
          {title}
        </h2>
        {meta ? <p className="text-[13px] leading-[18px] mt-0.5 text-text-3">{meta}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
    </div>
  );
}

export const pillBase =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-border-strong bg-surface px-3.5 text-[13px] font-medium leading-5 text-text-1 whitespace-nowrap";

/** White pill link with a hairline border, used where the reference has a dropdown. */
export function PillLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={cn(pillBase, "font-medium transition-colors duration-[120ms] hover:bg-bg hover:text-text-1 hover:no-underline")}>
      {children}
      <ArrowUpRight size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="text-text-3" />
    </Link>
  );
}

/** Non-interactive pill (a fixed range label). */
export function PillLabel({ children }: { children: ReactNode }) {
  return <span className={pillBase}>{children}</span>;
}

/** Full-width outlined pill button that closes a list card ("All products" in the reference). */
export function OutlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div className="mt-auto pt-4">
      <Link
        href={href}
        className="flex h-11 w-full items-center justify-center rounded-full border border-border-strong bg-surface text-[14px] font-semibold text-text-1 transition-colors duration-[120ms] hover:bg-bg hover:text-text-1 hover:no-underline"
      >
        {children}
      </Link>
    </div>
  );
}

const THUMB_TONES = [
  "bg-chip-accent-bg text-chip-accent-fg",
  "bg-chip-success-bg text-chip-success-fg",
  "bg-chip-warning-bg text-chip-warning-fg",
  "bg-chip-info-bg text-chip-info-fg",
  "bg-chip-neutral-bg text-chip-neutral-fg",
];

/** 48px rounded-12 tile with initials. Tone is stable per name. */
export function Thumb({ name, className }: { name: string; className?: string }) {
  const words = name.replace(/\(.*?\)/g, "").split(/[\s,.]+/).filter((w) => /^[A-Za-z0-9]/.test(w));
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
  const tone = THUMB_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % THUMB_TONES.length];
  return (
    <span aria-hidden className={cn("flex size-12 shrink-0 items-center justify-center rounded-[12px] text-[14px] font-semibold", tone, className)}>
      {initials}
    </span>
  );
}

/** List row with a hover wash. The primary link stretches over the whole row. */
export const rowCls =
  "group relative -mx-3 flex items-center gap-3.5 rounded-[16px] px-3 py-2.5 transition-colors duration-[120ms] hover:bg-bg focus-within:bg-bg";
export const rowLink =
  "type-body-s line-clamp-2 font-semibold text-heading hover:text-heading hover:no-underline after:absolute after:inset-0 after:rounded-[16px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-focus-ring";

/** Tinted trend pill: green with an up arrow, red with a down arrow, gray when neutral. */
export function TrendPill({ value, tone }: { value: number; tone: "good" | "bad" | "neutral" }) {
  const Icon = value >= 0 ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-0.5 rounded-full px-2 text-[13px] font-semibold tabular-nums",
        tone === "good" && "bg-chip-success-bg text-chip-success-fg",
        tone === "bad" && "bg-chip-danger-bg text-chip-danger-fg",
        tone === "neutral" && "bg-chip-neutral-bg text-chip-neutral-fg",
      )}
    >
      <Icon size={12} strokeWidth={2} absoluteStrokeWidth aria-hidden />
      <span className="sr-only-ui">{value >= 0 ? "Up " : "Down "}</span>
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}
