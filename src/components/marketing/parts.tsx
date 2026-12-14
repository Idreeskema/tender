import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/* --------------------------------------------------------------------------
   Marketing-only values. Nothing in globals.css covers these yet, so they are
   defined once here as Tailwind arbitrary values. Candidates for promotion to
   tokens: ink button, deep navy (+ raised), on-navy text and link, the 16/20px
   radii, the hero and feature-card shadows, the testimonial tint.
   -------------------------------------------------------------------------- */
export const MK = {
  /** Near-black solid button (#2B2B2B). */
  inkButton: "bg-accent-button text-white shadow-btn hover:brightness-95 hover:text-white",
  /** Outlined button: 1px border at 20% black. */
  outlineButton: "border border-border bg-surface text-heading shadow-raise hover:border-border-strong hover:bg-surface-2",
  /** Deep navy section background and its raised variant (buttons, contact card). */
  navy: "bg-white/60 border-t border-border",
  navyRaised: "bg-surface border border-border shadow-raise",
  navyRaisedHover: "hover:bg-surface-2",
  /** Muted text on navy, 8.9:1. */
  onNavyMuted: "text-text-2",
  /** Bright link blue on navy-raised, 5.8:1. */
  onNavyLink: "text-accent",
  onNavyRule: "border-border",
  /** Card radii above the r5 token. */
  radiusCard: "rounded-r6",
  radiusHero: "rounded-r7",
  /** Large soft shadow for the hero card; smaller one for feature cards. */
  shadowHero: "shadow-card",
  shadowCard: "shadow-card",
  /** Testimonial card tint, border and quotation-mark blue. */
  quoteCard: "bg-surface border border-border",
  quoteMark: "text-accent",
  quoteRule: "border-border",
  /** Node outline in the hero diagram. */
  nodeBorder: "border-border",
} as const;

/** Display type for marketing (no token above display-xl). Geist with tight tracking. */
export const MK_TYPE = {
  h1: "font-sans font-semibold text-heading text-[40px] leading-[1.1] tracking-[-0.04em] sm:text-[56px] lg:text-[72px] lg:leading-[1.05] lg:tracking-[-0.045em]",
  h2: "font-sans font-semibold text-heading text-[32px] leading-[1.15] tracking-[-0.035em] md:text-[44px] md:leading-[1.1] md:tracking-[-0.04em]",
  h2Large: "font-sans font-semibold text-[36px] leading-[1.12] tracking-[-0.035em] md:text-[56px] md:leading-[1.08] md:tracking-[-0.04em]",
  lead: "font-sans text-[18px] leading-[28px] md:text-[20px] md:leading-[32px]",
  eyebrow: "font-sans text-[13px] leading-4 font-semibold uppercase tracking-[0.12em] text-accent",
  stat: "font-sans font-semibold text-heading tabular-nums text-[44px] leading-[1.05] tracking-[-0.04em] md:text-[56px]",
  /** 16px body used on cards. */
  cardBody: "font-sans text-[16px] leading-[26px]",
  /** 18px / 600 button label. */
  buttonLg: "font-sans text-[18px] leading-6 font-semibold",
  buttonMd: "font-sans text-[16px] leading-6 font-semibold",
} as const;

type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | "outline";
const TONES: Record<Tone, string> = {
  neutral: "bg-chip-neutral-bg text-chip-neutral-fg",
  accent: "bg-chip-accent-bg text-chip-accent-fg",
  success: "bg-chip-success-bg text-chip-success-fg",
  warning: "bg-chip-warning-bg text-chip-warning-fg",
  danger: "bg-chip-danger-bg text-chip-danger-fg",
  info: "bg-chip-info-bg text-chip-info-fg",
  outline: "bg-surface text-text-2 border border-border-strong",
};

/** Status chip, text always present. r1. */
export function MiniChip({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 type-caption font-semibold",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Section wrapper: 1200 max, 24px gutters. */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1248px] px-6", className)}>{children}</div>;
}
