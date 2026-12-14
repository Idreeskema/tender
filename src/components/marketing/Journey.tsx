import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, Radar, Scale, TrendingUp, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { STAGES, type Stage } from "./modules";
import { Container, MK_TYPE } from "./parts";

const STAGE_ICON: Record<Stage, LucideIcon> = {
  Discover: Radar,
  Understand: Building2,
  Evaluate: Scale,
  Prepare: ClipboardCheck,
  Win: Trophy,
  Learn: TrendingUp,
};
const STAGE_TILE: Record<Stage, string> = {
  Discover: "ui-tile-blue",
  Understand: "ui-tile-violet",
  Evaluate: "ui-tile-green",
  Prepare: "ui-tile-amber",
  Win: "ui-tile-rose",
  Learn: "ui-tile-slate",
};

/** Connected stepper: Discover → Understand → Evaluate → Prepare → Win → Learn. Each stage links to its solution page. */
export function JourneyStepper({ className }: { className?: string }) {
  return (
    <ol className={cn("relative grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-2", className)}>
      {/* connecting line (desktop) */}
      <span
        aria-hidden="true"
        className="absolute left-[8.3%] right-[8.3%] top-7 hidden h-0.5 bg-gradient-to-r from-chart-1 via-chart-2 to-chart-5 opacity-40 lg:block"
      />
      {STAGES.map((s) => {
        const Icon = STAGE_ICON[s.stage];
        return (
          <li key={s.stage} className="relative">
            <Link
              href={`/solutions/${s.slug}`}
              className="group flex flex-col items-center px-1 text-center hover:no-underline"
            >
              <span
                className={cn(
                  "ui-tile relative !h-14 !w-14 !rounded-full border-4 border-white shadow-raise transition-transform group-hover:-translate-y-0.5",
                  STAGE_TILE[s.stage],
                )}
              >
                <Icon size={22} strokeWidth={1.6} absoluteStrokeWidth aria-hidden="true" />
              </span>
              <span className="mt-3 flex items-center gap-1 font-sans text-[17px] font-semibold leading-6 tracking-[-0.02em] text-heading group-hover:text-accent">
                {s.stage}
              </span>
              <span className="mt-1 max-w-[20ch] font-sans text-[14px] leading-5 text-text-2">{s.line}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Standalone journey section, used on solution pages. */
export function Journey({ className }: { className?: string }) {
  return (
    <section aria-labelledby="journey-title" className={cn("bg-transparent py-14 md:py-16", className)}>
      <Container>
        <div className="mx-auto max-w-[720px] text-center">
          <p className={MK_TYPE.eyebrow}>The bid journey</p>
          <h2 id="journey-title" className={cn(MK_TYPE.h2, "mt-3")}>
            Discover, understand, evaluate, prepare, win, learn
          </h2>
        </div>
        <JourneyStepper className="mt-10" />
      </Container>
    </section>
  );
}
