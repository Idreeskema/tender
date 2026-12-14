import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PROPOSALS } from "@/components/proposal/data";
import { Workspace } from "@/components/proposal/workspace";

export function generateStaticParams() {
  return PROPOSALS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = PROPOSALS.find((x) => x.id === id);
  return { title: p ? p.title : "Proposal" };
}

export default function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full flex-col gap-3 p-4 lg:p-5" aria-busy="true">
          <div className="h-32 shrink-0 rounded-r4 border border-border bg-surface shadow-card" />
          <div className="min-h-0 flex-1 rounded-r4 border border-border bg-surface shadow-card" />
        </div>
      }
    >
      <ProposalLoader params={params} />
    </Suspense>
  );
}

async function ProposalLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = PROPOSALS.find((x) => x.id === id);
  if (!proposal) notFound();
  return <Workspace proposal={proposal} />;
}
