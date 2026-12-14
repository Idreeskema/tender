import type { Metadata } from "next";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { Faq, HonestNotes } from "@/components/pricing/PricingNotes";
import { PricingTable } from "@/components/pricing/PricingTable";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Tender plans from $99 a month. Federal bids on every plan, state and district portals priced per state, 14-day free trial.",
};

export default function PricingPage() {
  return (
    <>
      <MarketingHeader />
      <main id="main">
        <div className="mx-auto max-w-[1248px] px-6">
          <header className="pb-8 pt-12 md:pb-10 md:pt-20">
            <h1 className="type-display-xl max-w-[22ch] text-heading">Pricing that tracks the size of your capture team</h1>
            <p className="type-body-l mt-4 max-w-[62ch] text-text-2">
              Federal solicitations are included on every plan. You pay for the states you bid in, the people who
              use Tender, and how many solicitations you have it read in full. Try any of it free for 14 days.
            </p>
          </header>

          <PricingTable />

          <div className="space-y-16 py-16 md:py-20">
            <Faq />
            <HonestNotes />
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
