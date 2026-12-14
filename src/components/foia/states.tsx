import { FileSearch, SearchX } from "lucide-react";
import { Button, EmptyState, ICON_20 } from "@/components/ui";

export function FoiaSkeleton() {
  return (
    <div role="status" aria-label="Loading FOIA requests" className="flex min-h-full min-w-0 flex-col px-4 pb-8 md:px-6 md:pb-10">
      <div className="mb-4 flex items-center justify-between gap-4 md:mb-5">
        <div className="h-4 w-80 max-w-full rounded-full bg-surface-2 animate-skeleton" />
        <div className="h-10 w-32 rounded-full bg-surface-2 animate-skeleton" />
      </div>
      <div className="rounded-r4 border border-border bg-surface p-5 shadow-card md:p-6">
        <div className="h-5 w-48 rounded-full bg-surface-2 animate-skeleton" />
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-[24px] bg-bg p-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-[20px] md:h-[168px]" />
          ))}
        </div>
      </div>
      <div className="mt-4 rounded-r4 border border-border bg-surface pb-3 pt-5 shadow-card md:mt-6 md:pt-6">
        <div className="mx-5 h-5 w-28 rounded-full bg-surface-2 animate-skeleton md:mx-6" />
        <div className="mx-4 mt-5 flex h-9 items-center gap-2">
          {[44, 80, 84, 104, 80, 72, 80].map((w, i) => (
            <div key={i} className="h-9 rounded-full bg-surface-2 animate-skeleton" style={{ width: w }} />
          ))}
        </div>
        <div className="mx-4 mt-3 h-9 rounded-[14px] bg-bg" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="mx-4 flex h-14 items-center gap-4 px-3">
            <div className="flex-1 space-y-1.5">
              <div className="h-2.5 rounded-full bg-surface-2 animate-skeleton" style={{ width: `${52 + ((i * 13) % 30)}%` }} />
              <div className="h-2 w-24 rounded-full bg-surface-2 animate-skeleton" />
            </div>
            <div className="hidden h-2.5 w-28 rounded-full bg-surface-2 animate-skeleton md:block" />
            <div className="h-5 w-20 rounded-full bg-surface-2 animate-skeleton" />
            <div className="hidden h-2.5 w-20 rounded-full bg-surface-2 animate-skeleton lg:block" />
          </div>
        ))}
      </div>
      <span className="sr-only-ui">Loading FOIA requests</span>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading request" className="px-4 pb-8 md:px-6 md:pb-10" aria-busy="true">
      <div className="h-44 rounded-r4 border border-border bg-surface shadow-card" />
      <div className="mt-4 grid gap-4 md:mt-6 md:gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4 md:space-y-6">
          <div className="h-40 rounded-r4 border border-border bg-surface shadow-card" />
          <div className="h-64 rounded-r4 border border-border bg-surface shadow-card" />
        </div>
        <div className="h-72 rounded-r4 border border-border bg-surface shadow-card" />
      </div>
      <span className="sr-only-ui">Loading request</span>
    </div>
  );
}

/** No requests at all: first-run state with the primary action. */
export function EmptyRequests({ onNew }: { onNew: () => void }) {
  return (
    <EmptyState
      icon={<FileSearch {...ICON_20} />}
      title="No FOIA requests yet"
      description="After a contract is awarded, you can ask the agency for the winning proposal, evaluator scoresheets and pricing. Pick an awarded solicitation to start a draft."
      action={<Button variant="primary" onClick={onNew}>New request</Button>}
    />
  );
}

/** A status filter that matches nothing. */
export function EmptyFiltered({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <EmptyState
      icon={<SearchX {...ICON_20} />}
      title={`No ${label.toLowerCase()} requests`}
      description="Nothing is in this status right now. Show all requests to see the full list."
      action={<Button variant="secondary" onClick={onClear}>Show all requests</Button>}
    />
  );
}
