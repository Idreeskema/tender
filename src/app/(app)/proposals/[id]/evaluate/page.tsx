import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PROPOSALS } from "@/components/proposal/data";
import { EvaluationFlow } from "@/components/evaluation/evaluation-flow";

export function generateStaticParams() {
  return PROPOSALS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = PROPOSALS.find((x) => x.id === id);
  return { title: p ? `Simulate an evaluation: ${p.title}` : "Simulate an evaluation" };
}

export default function EvaluatePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div aria-busy="true" className="fixed inset-0 z-dialog bg-bg" />}>
      <EvaluateLoader params={params} />
    </Suspense>
  );
}

async function EvaluateLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proposal = PROPOSALS.find((x) => x.id === id);
  if (!proposal) notFound();
  return <EvaluationFlow proposal={proposal} />;
}
