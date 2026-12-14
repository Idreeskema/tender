import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { ButtonLink, ICON } from "@/components/ui";
import { ProposalsTable } from "@/components/proposal/proposals-table";
import { PROPOSALS } from "@/components/proposal/data";
import { Toolbar } from "@/components/pipeline/soft";

export const metadata: Metadata = { title: "Proposals" };

export default function ProposalsPage() {
  return (
    <div className="px-4 pb-6 md:px-6 md:pb-8">
      <Toolbar
        caption={
          <>
            <span className="type-num text-text-2">{PROPOSALS.length}</span> active, soonest due first. Compliance counts the
            requirements marked Met in each workspace.
          </>
        }
      >
        <ButtonLink href="/proposals/new" variant="primary" leftIcon={<Plus {...ICON} aria-hidden="true" />}>
          New proposal
        </ButtonLink>
      </Toolbar>
      <ProposalsTable />
    </div>
  );
}
