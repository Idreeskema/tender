import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard, AuthShell } from "@/components/auth/AuthShell";
import { DemoForm } from "@/components/auth/DemoForm";

export const metadata: Metadata = {
  title: "Book a demo",
  description: "A 30-minute walkthrough of Tender using solicitations from your own states and NAICS codes.",
};

const AGENDA = [
  { t: "5 min", d: "You tell us your states, NAICS codes, and typical contract size." },
  { t: "15 min", d: "We open real solicitations that match, with requirements and citations beside the source pages." },
  { t: "10 min", d: "Pipeline, alerts, and pricing for your team size. Questions." },
];

export default function BookDemoPage() {
  return (
    <AuthShell wide>
      <AuthCard
        title="See Tender on bids you could actually pursue"
        description="A 30-minute call with someone who has written proposals. We pull open solicitations from your states before we speak, so the demo is your market, not a sample."
        bodyClassName="grid overflow-hidden md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
        after={
          <>
            Prefer to look around first? The{" "}
            <Link href="/signup" className="prose-link">
              14-day trial
            </Link>{" "}
            needs no card.
          </>
        }
      >
        <div className="p-6 sm:p-8">
          <h2 className="type-title-l text-heading">Request a demo</h2>
          <p className="type-body-s mb-6 mt-1 text-text-2">We reply within one business day, Monday to Friday.</p>
          <DemoForm />
        </div>
        <div className="border-t border-border bg-surface-2 p-6 sm:p-8 md:border-l md:border-t-0">
          <h2 className="type-title-m text-heading">The 30 minutes</h2>
          <ol className="mt-4 space-y-3">
            {AGENDA.map((a) => (
              <li key={a.t} className="rounded-r3 border border-border bg-surface p-4">
                <p className="type-num font-semibold text-accent">{a.t}</p>
                <p className="type-body-s mt-1 text-text-1">{a.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </AuthCard>
    </AuthShell>
  );
}
