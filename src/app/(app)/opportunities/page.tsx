import type { Metadata } from "next";
import { Suspense } from "react";
import { OpportunitiesFeed } from "@/components/opportunities/OpportunitiesFeed";
import { FeedSkeleton } from "@/components/opportunities/States";

export const metadata: Metadata = { title: "Opportunities" };

export default function OpportunitiesPage() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <OpportunitiesFeed />
    </Suspense>
  );
}
