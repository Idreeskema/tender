import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreSkeleton, ExploreView } from "@/components/opportunities/ExploreView";

export const metadata: Metadata = { title: "Explore solicitations" };

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <ExploreView />
    </Suspense>
  );
}

function ExploreFallback() {
  return (
    <div className="max-w-[1600px] px-4 pb-8 md:px-6 md:pb-10">
      <div className="mb-4 h-10 rounded-full bg-surface animate-skeleton" />
      <div className="rounded-r6 bg-surface p-5 shadow-raise md:p-6">
        <div className="mb-5 h-10 w-64 rounded-r2 bg-surface-2 animate-skeleton" />
        <ExploreSkeleton />
      </div>
    </div>
  );
}
