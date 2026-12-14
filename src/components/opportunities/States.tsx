import { AlertTriangle, SearchX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ICON_20 } from "@/components/ui/icons";

export function FeedSkeletonRows({ rows = 10 }: { rows?: number }) {
  return (
    <div aria-hidden className="bg-surface">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-12 items-center gap-4 px-4">
          <div className="size-4 rounded-r1 bg-surface-2 animate-skeleton" />
          <div className="h-1 w-14 rounded-full bg-surface-2 animate-skeleton" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2.5 rounded-r1 bg-surface-2 animate-skeleton" style={{ width: `${48 + ((i * 17) % 34)}%` }} />
          </div>
          <div className="hidden h-2.5 w-24 rounded-r1 bg-surface-2 animate-skeleton sm:block" />
          <div className="h-2.5 w-12 rounded-r1 bg-surface-2 animate-skeleton" />
          <div className="hidden h-5 w-16 rounded-r1 bg-surface-2 animate-skeleton md:block" />
        </div>
      ))}
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div role="status" aria-label="Loading opportunities" className="flex h-full flex-col px-4 pb-4 md:px-6 md:pb-6">
      <div className="shrink-0 pb-4 md:pb-5">
        <div className="h-4 w-72 max-w-full rounded-full bg-surface animate-skeleton" />
      </div>
      <div className="flex min-h-0 flex-1 gap-5">
        <div className="hidden w-[264px] shrink-0 space-y-4 rounded-r6 bg-surface p-5 shadow-raise xl:block">
          {Array.from({ length: 7 }).map((_, i) => <div key={i} className="h-8 rounded-full bg-surface-2 animate-skeleton" />)}
        </div>
        <div className="min-w-0 flex-1 overflow-hidden rounded-r6 bg-surface p-4 shadow-raise md:p-5">
          <div className="flex h-9 items-center gap-2">
            {[88, 88, 96, 92].map((w, i) => <div key={i} className="h-8 rounded-full bg-surface-2 animate-skeleton" style={{ width: w }} />)}
          </div>
          <div className="mt-3 h-10 rounded-[14px] bg-surface-2" />
          <FeedSkeletonRows />
        </div>
      </div>
      <span className="sr-only-ui">Loading opportunities</span>
    </div>
  );
}

const EMPTY_COPY: Record<string, { title: string; body: string }> = {
  hot: { title: "No hot leads right now", body: "Hot leads score 80 and above. New matches land here after the 8:00 AM sync." },
  warm: { title: "No warm leads right now", body: "Warm leads score 60 to 79. Widen your NAICS codes or states under Preferences to see more." },
  review: { title: "Nothing in review", body: "Items you open and leave undecided, or flag from the row menu, collect here until you watch, bid, or archive them." },
  archived: { title: "Nothing archived", body: "Archived solicitations appear here with a Restore action. Archive from the row menu or the archive icon." },
};

export function EmptyFeed({ onClear, tab = "all", filtered = true, onAdd }: { onClear: () => void; tab?: string; filtered?: boolean; onAdd?: () => void }) {
  const tabCopy = !filtered ? EMPTY_COPY[tab] : undefined;
  return (
    <div className="max-w-md px-6 py-12">
      <SearchX {...ICON_20} className="text-text-2" />
      <h2 className="type-title-m mt-3 text-heading">{tabCopy ? tabCopy.title : "No opportunities match these filters"}</h2>
      <p className="type-body mt-1 text-text-2">
        {tabCopy ? tabCopy.body : "Widen the NAICS list or clear the set-aside filter. Archived items are hidden unless you open the Archived view."}
      </p>
      <div className="mt-4 flex gap-2">
        {filtered ? <Button variant="primary" onClick={onClear}>Clear filters</Button> : onAdd && tab !== "archived" ? <Button variant="secondary" onClick={onAdd}>Add solicitation</Button> : null}
      </div>
    </div>
  );
}

export function ErrorPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="m-4 flex max-w-xl gap-3 rounded-r3 bg-chip-danger-bg p-4 md:m-6">
      <AlertTriangle {...ICON_20} className="mt-0.5 shrink-0 text-danger" />
      <div>
        <h2 className="type-title-m text-heading">We couldn&rsquo;t load SAM.gov results</h2>
        <p className="type-body mt-1 text-text-2">The request timed out after 30 seconds. Your filters are saved. Retry now, or check back after the 8:00 AM sync.</p>
        <div className="mt-3"><Button variant="secondary" onClick={onRetry}>Retry</Button></div>
      </div>
    </div>
  );
}
