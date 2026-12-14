import type { Metadata } from "next";
import { Suspense } from "react";
import { ProposalWizard, WizardCover } from "@/components/proposal-wizard/wizard";

export const metadata: Metadata = { title: "Create proposal" };

/** Full-screen wizard. It reads `?solicitation=<id>` on the client, so it sits inside a Suspense boundary. */
export default function NewProposalPage() {
  return (
    <Suspense fallback={<WizardCover />}>
      <ProposalWizard />
    </Suspense>
  );
}
