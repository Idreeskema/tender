import { Skeleton, SkeletonRows } from "@/components/ui";

/** Route-level loading state: caption row, pill tabs, toolbar, and a table card in the final layout. */
export function LibrarySkeleton() {
  return (
    <div className="flex min-h-full min-w-0 flex-col px-4 pb-8 md:px-6 md:pb-10" aria-busy="true">
      <div className="mb-4 flex items-center justify-between gap-6 md:mb-5">
        <p className="type-body-s min-w-0 text-text-3">Your past proposals and reusable content. Tender drafts from these.</p>
        <Skeleton className="h-10 w-32 shrink-0 rounded-full" />
      </div>
      <div className="flex h-9 items-center gap-2">
        {["w-32", "w-24", "w-36", "w-20", "w-28"].map((w, i) => (
          <Skeleton key={i} className={`h-9 ${w} rounded-full`} />
        ))}
      </div>
      <div className="mt-3 flex gap-2 md:mt-4">
        <Skeleton className="h-9 w-64 rounded-full" />
        <Skeleton className="h-9 w-48 rounded-full" />
        <Skeleton className="h-9 w-40 rounded-full" />
      </div>
      <div className="mt-3 overflow-hidden rounded-r4 border border-border bg-surface pb-3 pt-5 shadow-card md:mt-4 md:pt-6">
        <Skeleton className="mx-5 h-5 w-36 rounded-full md:mx-6" />
        <div className="mx-4 mt-5 h-9 rounded-[14px] bg-bg" />
        <div className="mx-4">
          <SkeletonRows rows={7} delayMs={0} columns={["w-6", "w-2/5", "w-24", "w-16", "w-20"]} />
        </div>
      </div>
    </div>
  );
}
