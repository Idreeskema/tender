"use client";

import { ErrorPanel } from "@/components/opportunities/States";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorPanel onRetry={reset} />;
}
