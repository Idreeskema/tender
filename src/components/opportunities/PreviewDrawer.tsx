"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Archive, ArchiveRestore, Eye, Flag } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { ICON } from "@/components/ui/icons";
import { formatCurrencyFull, formatDate, formatDateTime, formatRelativeDays } from "@/lib/format";
import { scoreBand, type Opportunity } from "@/lib/mock-data";
import { ScoreMeter, SetAsideTag, StatusChip, SummaryProse, Cite } from "./atoms";
import { effectiveStatus, inReview, type Overrides } from "./filters";
import { isAddedId } from "./inbox-store";

const subscribeNoop = () => () => {};

export function PreviewDrawer({
  o,
  overrides,
  onClose,
  onStatus,
  onReview,
  onArchive,
  onRestore,
}: {
  o: Opportunity | null;
  overrides: Overrides;
  onClose: () => void;
  onStatus: (id: string, status: "Watching" | "Bidding" | "No-bid") => void;
  onReview: (id: string) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const router = useRouter();
  // Mount the drawer only after hydration so the shared modal layer (Esc, focus trap, focus
  // restore) attaches when the drawer is opened by a deep link (?o=...).
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!o || !hydrated) return null;
  const status = effectiveStatus(o, overrides);
  const review = inReview(o, overrides);
  const archived = status === "Dismissed";
  const hasPage = !isAddedId(o.id);
  const openSource = (n: number) => router.push(`/opportunities/${o.id}?tab=documents&src=${n}`);
  const fact = "type-body-s min-w-0 rounded-[16px] bg-surface-2 px-3.5 py-3";
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={o.solicitationId}
      title={<span className="block truncate" style={{ textWrap: "nowrap" }} title={o.title}>{o.title}</span>}
      actions={
        <>
          <Button variant="secondary" size="sm" leftIcon={<Eye {...ICON} />} onClick={() => onStatus(o.id, "Watching")} disabled={status === "Watching"}>
            Watch
          </Button>
          {hasPage && <ButtonLink href={`/opportunities/${o.id}`} variant="secondary" size="sm" className="max-sm:hidden">Open full page</ButtonLink>}
        </>
      }
      footer={
        <div className="flex flex-wrap gap-2">
          {archived ? (
            <Button variant="primary" leftIcon={<ArchiveRestore {...ICON} />} onClick={() => onRestore(o.id)}>Restore to inbox</Button>
          ) : (
            <>
              <Button variant="primary" onClick={() => onStatus(o.id, "Bidding")} disabled={status === "Bidding"}>Move to Bid</Button>
              <Button variant="secondary" onClick={() => onStatus(o.id, "No-bid")} disabled={status === "No-bid"}>No-bid</Button>
              <Button variant="secondary" aria-pressed={review} leftIcon={<Flag {...ICON} className={review ? "fill-accent text-accent" : undefined} />} onClick={() => onReview(o.id)}>
                {review ? "In review" : "Flag for review"}
              </Button>
              <Button variant="ghost" leftIcon={<Archive {...ICON} />} onClick={() => onArchive(o.id)}>Archive</Button>
            </>
          )}
          {hasPage && <ButtonLink href={`/opportunities/${o.id}`} variant="ghost" className="ml-auto sm:hidden">Open full page</ButtonLink>}
        </div>
      }
    >
      <div className="px-4 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip>{archived ? "Archived" : status}</StatusChip>
          {review && <StatusChip tone="info">In review</StatusChip>}
          <SetAsideTag code={o.setAsideCode} />
          {o.amendments > 0 && <StatusChip tone="info">{`Amendment ${o.amendments} issued`}</StatusChip>}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          <div className={fact}><dt className="type-caption mb-0.5 text-text-3">Agency</dt><dd className="text-text-1">{o.agency}</dd></div>
          <div className={fact}>
            <dt className="type-caption mb-0.5 text-text-3">Due</dt>
            <dd><span className="type-num text-text-1">{formatDateTime(o.dueDate, o.dueTime)}</span> <span className="type-caption text-text-3">{formatRelativeDays(o.dueDate)}</span></dd>
          </div>
          <div className={fact}><dt className="type-caption mb-0.5 text-text-3">Estimated value</dt><dd className="type-num text-text-1">{formatCurrencyFull(o.value)}</dd></div>
          <div className={fact}><dt className="type-caption mb-0.5 text-text-3">NAICS</dt><dd><span className="type-num text-text-1">{o.naics}</span> <span className="type-caption text-text-3">{o.naicsTitle}</span></dd></div>
        </dl>

        {o.reasons.length > 0 && (
        <section className="mt-6" aria-labelledby="pv-score">
          <h3 id="pv-score" className="type-title-m text-heading">Winnability</h3>
          <div className="mt-2 flex items-center gap-3">
            <ScoreMeter score={o.score} />
            <span className="type-label text-text-2">{scoreBand(o.score)}</span>
          </div>
          <ul className="mt-2">
            {[...o.reasons].sort((a, b) => Math.abs(b.points) - Math.abs(a.points)).slice(0, 3).map((r, i) => (
              <li key={i} className="type-body-s flex gap-3 py-2">
                <span className={`type-num w-8 shrink-0 text-right font-semibold ${r.points > 0 ? "text-success" : "text-warning"}`}>{r.points > 0 ? `+${r.points}` : r.points}</span>
                <span className="text-text-1">{r.text}{r.sourceN && <Cite n={r.sourceN} sources={o.sources} onOpen={openSource} />}</span>
              </li>
            ))}
          </ul>
        </section>
        )}

        <section className="mt-6" aria-labelledby="pv-sum">
          <h3 id="pv-sum" className="type-title-m text-heading">Summary</h3>
          {o.sources.length > 0 && <p className="type-caption text-text-3">Summary from {o.sources.length} sections of the solicitation</p>}
          <SummaryProse o={o} onOpen={openSource} className="type-body mt-2 text-text-1" />
        </section>

        {o.requirements.length > 0 && (
        <section className="mt-6" aria-labelledby="pv-req">
          <div className="flex items-baseline justify-between">
            <h3 id="pv-req" className="type-title-m text-heading">Requirements</h3>
            <Link href={`/opportunities/${o.id}?tab=requirements`} className="type-label text-accent">
              View all <span className="type-num-s">{o.requirements.length}</span>
            </Link>
          </div>
          <ul className="mt-1">
            {o.requirements.slice(0, 5).map((r) => (
              <li key={r.id} className="type-body-s flex items-start gap-3 py-2">
                <span className="type-num-s w-9 shrink-0 pt-0.5 text-text-3">{r.ref}</span>
                <span className="min-w-0 flex-1 text-text-1">{r.text}</span>
                <StatusChip>{r.status}</StatusChip>
              </li>
            ))}
          </ul>
          <p className="type-caption mt-1 text-text-3">First {Math.min(5, o.requirements.length)} of {o.requirements.length}</p>
        </section>
        )}

        <section className="mt-6" aria-labelledby="pv-dates">
          <h3 id="pv-dates" className="type-title-m text-heading">Key dates</h3>
          <ul className="mt-1">
            {o.keyDates.map((d) => (
              <li key={d.label} className="type-body-s flex items-baseline justify-between py-2">
                <span className="text-text-1">{d.label}</span>
                <span><span className="type-num text-text-1">{formatDate(d.date)}</span> <span className="type-caption text-text-3">{formatRelativeDays(d.date)}</span></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Drawer>
  );
}
