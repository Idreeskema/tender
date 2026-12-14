import type { Metadata } from "next";
import { MarketingFooter, MarketingHeader } from "@/components/marketing";

export const metadata: Metadata = { title: "Privacy policy" };

const SECTIONS = [
  ["What we collect", "The details you enter during signup: name, work email, company, optional website and phone, and your bidding preferences such as states, buyer types, and capabilities."],
  ["How we use it", "To match solicitations to your firm, send alerts you turn on, and operate your account. We do not sell your information."],
  ["Saved progress", "While you sign up, your answers are kept in this browser so you can come back. Your password is never stored there."],
  ["Your choices", "You can ask us to export or delete your data at any time: privacy@tender.example."]
];

export default function Page() {
  return (
    <>
      <MarketingHeader />
      <main id="main">
        <div className="mx-auto max-w-[808px] px-6 py-12 md:py-20">
          <h1 className="type-display-l text-heading">Privacy policy</h1>
          <p className="type-body-l mt-4 text-text-2">This is a plain-language placeholder while Tender is in early access. It is not final legal text and will be replaced by a policy reviewed by counsel before general availability.</p>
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
