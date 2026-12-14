import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { REQUESTS, getRequest } from "@/components/foia/data";
import { RequestDetail } from "@/components/foia/request-detail";
import { DetailSkeleton } from "@/components/foia/states";

export function generateStaticParams() {
  return REQUESTS.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const r = getRequest(id);
  return { title: r ? `${r.ref} · FOIA request` : "FOIA request" };
}

export default function FoiaRequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RequestLoader params={params} />
    </Suspense>
  );
}

async function RequestLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = getRequest(id);
  if (!request) notFound();
  return <RequestDetail request={request} />;
}
