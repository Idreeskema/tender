import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatDateShort } from "@/lib/format";
import { USER } from "@/components/app-shell/nav";
import { Card } from "./bits";
import { amendments, asOf, bonding, closingBids, coverage, NEW_MATCH_COUNT, newMatches } from "./data";
import { Thumb } from "./soft";

/** "10% of bid price" -> "10%", "Jan 15, 2027, 4:00 PM CT" -> "Jan 15". */
const lead = (s: string) => s.split(/ of |,/)[0];

function Change({ label, before, after, tone }: { label: string; before: string; after: string; tone: "bad" | "good" }) {
  return (
    <span
      className={cn(
        "text-[13px] leading-[18px] inline-flex min-h-7 items-center gap-1.5 rounded-full px-3 py-1 font-medium",
        tone === "bad" ? "bg-chip-danger-bg text-chip-danger-fg" : "bg-chip-success-bg text-chip-success-fg",
      )}
    >
      {label}
      <span className="tabular line-through decoration-1 opacity-80">
        <span className="sr-only-ui">was </span>
        {before}
      </span>
      <ArrowRight size={12} strokeWidth={2} absoluteStrokeWidth aria-hidden />
      <span className="tabular font-semibold">
        <span className="sr-only-ui">now </span>
        {after}
      </span>
    </span>
  );
}

type RowProps = {
  dot: string;
  tile: ReactNode;
  title: string;
  href: string;
  verb: string;
  /** Visually hidden text after the verb so the link reads in full out of context. */
  hint: string;
  primary?: boolean;
  children?: ReactNode;
};

/** One prioritised action: severity dot, tile, text, then a button. Only the most urgent row gets the filled button. */
function ActionRow({ dot, tile, title, href, verb, hint, primary, children }: RowProps) {
  return (
    <li className="group relative grid grid-cols-[48px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[48px_minmax(0,1fr)_auto] sm:items-center">
      <span className="relative">
        {tile}
        <span aria-hidden className={cn("absolute -right-1 -top-1 block size-3 rounded-full border-2 border-surface", dot)} />
      </span>
      <div className="min-w-0">
        <h3 className="type-title-m text-heading">{title}</h3>
        {children}
      </div>
      <Link
        href={href}
        className={cn(
          "col-span-2 col-start-1 inline-flex min-h-10 items-center justify-center gap-1.5 text-[14px] font-semibold leading-5 transition-colors duration-[120ms] hover:no-underline sm:col-span-1 sm:col-start-3",
          "after:absolute after:inset-x-0 after:inset-y-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-focus-ring",
          primary
            ? "rounded-full bg-accent-button px-5 text-white hover:bg-accent-button-hover hover:text-white"
            : "rounded-full px-3 text-accent hover:bg-bg hover:text-accent-hover",
        )}
      >
        {verb}
        <ArrowRight size={14} strokeWidth={1.75} absoluteStrokeWidth aria-hidden />
        <span className="sr-only-ui"> {hint}</span>
      </Link>
    </li>
  );
}

const body = "type-body-s mt-1 max-w-[78ch] text-text-2";

/** Greeting, one sentence, and the three things that need Rosa today. One flat card, hairline-separated rows. */
export function Briefing({ className }: { className?: string }) {
  const first = USER.name.split(" ")[0];
  const levee = amendments[0];
  const dueChange = levee.changes.find((c) => c.field === "Proposals due")!;
  const bondChange = levee.changes.find((c) => c.field.startsWith("Bid bond"))!;
  const [soonest, ...others] = closingBids;
  const top = newMatches[0];
  const delayed = coverage.filter((c) => c.status === "delayed");

  return (
    <Card aria-labelledby="brief-h" className={cn("p-6 md:p-8", className)}>
      <div className="flex flex-col gap-3 pb-6 @5xl:flex-row @5xl:items-end @5xl:justify-between @5xl:gap-8">
        <h2 id="brief-h" className="text-[28px] font-semibold leading-9 tracking-[-0.02em] text-heading">
          Good morning, {first}. <span className="inline-block text-text-3">3 things need you today.</span>
        </h2>
        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-5 text-text-2 @5xl:justify-end @5xl:pb-1">
          <p>
            {asOf.date}. Data as of {asOf.time}.
          </p>
          {delayed.length > 0 ? (
            <a href="#cov-h" className="inline-flex items-center gap-2 font-semibold text-warning hover:text-warning">
              <span aria-hidden className="block size-2.5 rounded-full bg-[#d98a00]" />
              {delayed.map((c) => c.state).join(", ")} is delayed
            </a>
          ) : null}
        </div>
      </div>

      <ul className="divide-y divide-border border-t border-border pt-5">
        <ActionRow
          primary
          dot="bg-danger"
          tile={<Thumb name="USACE" className="bg-chip-warning-bg text-chip-warning-fg" />}
          title="Amendment 2 doubled the bid bond on the levee bid"
          href={`/opportunities?o=${encodeURIComponent(levee.sol)}`}
          verb="Review changes"
          hint={`to ${levee.sol}`}
        >
          <p className={body}>
            {levee.sol} now needs {formatCurrencyCompact(bonding.required)} of your {formatCurrencyCompact(bonding.line)} bonding line.
          </p>
          <p className="mt-2.5 flex flex-wrap gap-2">
            <Change label="Bid bond" before={lead(bondChange.before)} after={lead(bondChange.after)} tone="bad" />
            <Change label="Due" before={lead(dueChange.before)} after={lead(dueChange.after)} tone="good" />
          </p>
        </ActionRow>

        <ActionRow
          dot="bg-[#d98a00]"
          tile={<Thumb name={soonest.agency} className="bg-chip-neutral-bg text-chip-neutral-fg" />}
          title="Two bids are waiting on someone else"
          href="/pipeline"
          verb="Open pipeline"
          hint="to see the bids waiting on outside input"
        >
          <p className={body}>
            Tulsa elevator closes {formatDateShort(soonest.due)} and still needs the OEM quote. Temple VA HVAC, due in {others[0].days} days, is missing a
            teaming signature.
          </p>
        </ActionRow>

        <ActionRow
          dot="bg-success"
          tile={
            <span
              aria-hidden
              className="flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-chip-accent-bg text-[20px] font-semibold tabular-nums text-accent"
            >
              {NEW_MATCH_COUNT}
            </span>
          }
          title={`${NEW_MATCH_COUNT} new matches score 70 or higher`}
          href="/opportunities?minScore=70"
          verb="See matches"
          hint="scoring 70 or higher since yesterday"
        >
          <p className={body}>
            Best fit: the {top.agency} roof replacement, score {top.score}.
          </p>
        </ActionRow>
      </ul>
    </Card>
  );
}
