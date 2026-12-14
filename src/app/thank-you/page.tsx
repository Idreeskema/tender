import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard, AuthShell } from "@/components/auth/AuthShell";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Request received" };

const NEXT = [
  { t: "Within 1 business day", d: "A Tender solutions lead emails two or three times that fit your calendar." },
  { t: "Before the call", d: "We pull open solicitations from your states and NAICS codes so the demo uses your market." },
  { t: "On the call", d: "30 minutes, screen share, no slides. Bring a solicitation you are weighing if you have one." },
];

export default function ThankYouPage() {
  return (
    <AuthShell>
      <p className="type-label mb-3 flex items-center justify-center gap-2 text-success">
        <CircleCheck size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
        Request received
      </p>
      <AuthCard
        title="Thank you. We will be in touch."
        description="A confirmation is on its way to your inbox. If it has not arrived in ten minutes, check spam for a message from demo@tender.example."
        after={
          <Link href="/pricing" className="type-label">
            See pricing
          </Link>
        }
      >
        <h2 className="type-title-m text-heading">What happens next</h2>
        <ol className="mt-3">
          {NEXT.map((n, i) => (
            <li key={n.t} className="flex gap-3 border-t border-border py-3 first:border-t-0">
              <span className="type-num w-5 shrink-0 font-semibold text-text-3">{i + 1}</span>
              <div>
                <p className="type-label text-text-1">{n.t}</p>
                <p className="type-body-s mt-0.5 text-text-2">{n.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <ButtonLink href="/signup" variant="primary" size="lg" className="mt-4 w-full">
          Start 14-day trial while you wait
        </ButtonLink>
      </AuthCard>
    </AuthShell>
  );
}
