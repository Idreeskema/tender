import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OpportunityDetail } from "@/components/opportunities/OpportunityDetail";
import { getOpportunity } from "@/lib/mock-data";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const o = getOpportunity(id);
  return { title: o ? `${o.solicitationId} ${o.title}` : "Opportunity" };
}

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOpportunity(id);
  if (!o) notFound();
  return <OpportunityDetail o={o} />;
}

export default function OpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <Detail params={params} />
    </Suspense>
  );
}
