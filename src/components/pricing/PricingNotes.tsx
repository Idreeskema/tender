import Link from "next/link";
import type { ReactNode } from "react";

const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "What is a credit?",
    a: (
      <>
        One credit reads one solicitation in full: every attachment is parsed, requirements are extracted, and each
        one is linked to the page and paragraph it came from. Browsing, searching, filtering, and scoring from the
        listing data cost nothing. Re-reading a solicitation after an amendment costs one credit only if the
        amendment changes the documents. Credits reset on your billing date and do not roll over.
      </>
    ),
  },
  // TODO: confirm before launch: the $39 pack of 100 credits is a placeholder.
  {
    q: "What happens when I run out of credits?",
    a: (
      <>
        Search, alerts, your pipeline, and scores based on listing data keep working. New full reads pause until the
        next period, or until you add a pack of 100 for $39. We email you at 80 percent used so it never arrives as
        a surprise.
      </>
    ),
  },
  {
    q: "Where do the solicitations come from?",
    a: (
      <>
        Federal notices come from SAM.gov. State, school district, and university bids come from the procurement
        portals those bodies publish on. The states you pick decide which of those we watch for you. The sources are
        listed on the{" "}
        <Link href="/#sources" className="prose-link">
          home page
        </Link>
        , and every record links back to its original posting.
      </>
    ),
  },
  // TODO: confirm before launch: trial plan, 50 credits, and 90-day retention are placeholders.
  {
    q: "How does the 14-day trial work?",
    a: (
      <>
        You get the Pro plan with the states you choose at sign-up, 50 credits, and no card on file. On day 15 the
        account moves to read-only until you pick a plan. Your searches, pipeline, and notes are kept for 90 days.
      </>
    ),
  },
  {
    q: "Can I change plans or states mid-term?",
    a: (
      <>
        Upgrades apply immediately and are prorated. Downgrades and state changes take effect at the next billing
        period. On an annual plan, adding states or seats is prorated to your renewal date.
      </>
    ),
  },
  {
    q: "Can I export my pipeline?",
    a: (
      <>
        Yes, on every plan. The pipeline, notes, and requirement checklists export to CSV from Settings at any time,
        including after you cancel, for 90 days.
      </>
    ),
  },
  {
    q: "Do you offer a government or nonprofit discount?",
    a: <>No standing discount. Annual billing is the discount. For a multi-office contract, talk to us about Enterprise.</>,
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-8">
        <h2 id="faq-title" className="type-display-l text-heading">
          Questions about billing
        </h2>
        <dl className="rounded-r6 border border-border bg-surface px-6 shadow-card sm:px-8">
          {FAQ.map((item) => (
            <div key={item.q} className="grid gap-2 border-b border-border py-5 last:border-b-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8">
              <dt className="type-title-m text-heading">{item.q}</dt>
              <dd className="type-body text-text-2">{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const NOTES = [
  "Scores are estimates. A high score means a solicitation matches what your profile says; it does not predict an award, and the reasons behind each number are shown so you can disagree with them.",
  "Credits are metered because reading a 300-page solicitation costs us real compute. We would rather charge for that openly than cap your searches.",
  "Prices are in US dollars and exclude sales tax where it applies. Annual plans are non-refundable after 30 days; monthly plans stop at the end of the period you paid for.",
  "State coverage varies. Some districts publish on their own sites, and we say which portals we watch for each state in Settings, along with when each was last checked.",
];

export function HonestNotes() {
  return (
    <section aria-labelledby="notes-title">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-8">
        <h2 id="notes-title" className="type-display-l text-heading">
          What we would want to know
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2">
          {NOTES.map((n, i) => (
            <li key={i} className="rounded-r6 border border-border bg-surface p-6 shadow-card">
              <span className="type-num font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
              <p className="type-body mt-2 text-text-1">{n}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
