import type { Metadata } from "next";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";

export const metadata: Metadata = { title: "Terms of service" };

const SECTIONS = [
  ["Early access", "Tender is pre-release software. Features, data coverage, and pricing may change, and the service may be interrupted without notice."],
  ["Your account", "You are responsible for activity under your account and for keeping your password private. Use a work email and give accurate company details."],
  ["Solicitation data", "Summaries, scores, and match reasons are generated from public solicitation documents. Check the cited source before you rely on any of it in a bid. Tender does not submit bids or post to SAM.gov on your behalf."],
  ["Cancelling", "You can cancel from Settings at any time. Questions about these terms: legal@tender.example."]
];

export default function Page() {
  return (
    <>
      <MarketingHeader />
      <main id="main">
        <div className="mx-auto max-w-[808px] px-6 py-12 md:py-20">
          <h1 className="type-display-l text-heading">Terms of service</h1>
          <p className="type-body-l mt-4 text-text-2">This is a plain-language placeholder while Tender is in early access. It is not final legal text and will be replaced by terms reviewed by counsel before general availability.</p>
          <div className="mt-10 rounded-r6 border border-border bg-surface px-6 shadow-card sm:px-8">
            {SECTIONS.map(([h, p]) => (
              <section key={h} className="border-b border-border py-6 last:border-b-0">
                <h2 className="type-title-m text-heading">{h}</h2>
                <p className="type-body mt-2 text-text-2">{p}</p>
              </section>
            ))}
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
