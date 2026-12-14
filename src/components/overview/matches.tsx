import Link from "next/link";
import { OPPORTUNITIES } from "@/lib/mock-data";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatDateShort } from "@/lib/format";
import { Card } from "./bits";
import { type Match, NEW_MATCH_COUNT, STRONG_MATCH_COUNT, moreAgencies, newMatches } from "./data";
import { PillLink, SoftHeader, Thumb, rowCls, rowLink } from "./soft";

const agencyShort = (m: Match) => OPPORTUNITIES.find((o) => o.solicitationId === m.sol)?.agencyShort ?? m.agency;

/** The best new matches since yesterday, then a round-avatar row for the agencies behind the rest. */
export function NewMatches({ className }: { className?: string }) {
  const rest = NEW_MATCH_COUNT - newMatches.length;
  return (
    <Card aria-labelledby="matches-h" className={cn("flex flex-col p-6 md:p-8", className)}>
      <SoftHeader
        id="matches-h"
        title="New matches"
        meta="Scored for Delmar Mechanical"
        action={<PillLink href="/opportunities?minScore=70">All {STRONG_MATCH_COUNT}</PillLink>}
      />
      <p className="type-title-l text-heading">{NEW_MATCH_COUNT} strong matches since yesterday</p>

      <ul className="mt-4 mb-4">
        {newMatches.map((m) => (
          <li key={m.id} className={rowCls}>
            <Thumb name={m.agency} />
            <div className="min-w-0 flex-1">
              <Link href={`/opportunities?o=${encodeURIComponent(m.sol)}`} className={rowLink}>
                {m.title}
              </Link>
              <p className="text-[13px] leading-[18px] mt-0.5 text-text-3">
                {agencyShort(m)}. Due {formatDateShort(m.due)}
                {m.setAside ? `, ${m.setAside}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <span className="type-body-s font-semibold tabular-nums text-heading">{formatCurrencyCompact(m.value)}</span>
              <span
                className={cn(
                  "inline-flex h-6 items-center rounded-full px-2 text-[13px] font-semibold tabular-nums",
                  m.score >= 80 ? "bg-chip-success-bg text-chip-success-fg" : "bg-chip-accent-bg text-chip-accent-fg",
                )}
              >
                Score {m.score}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-auto border-t border-border pt-4 text-[13px] leading-5 text-text-2">
        <span className="font-semibold text-text-1">{rest} more matches from: </span>
        {moreAgencies.map((a, i) => (
          <span key={a.name}>
            <Link href="/opportunities?minScore=70" className="font-medium text-accent hover:text-accent-hover" aria-label={`${a.name}, new matches`}>
              {a.short}
            </Link>
            {i < moreAgencies.length - 1 ? ", " : ""}
          </span>
        ))}
        .
      </p>
    </Card>
  );
}
