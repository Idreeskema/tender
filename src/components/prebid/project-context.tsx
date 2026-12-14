import { ExternalLink } from "lucide-react";
import { SectionHead, iconSm } from "@/components/overview/bits";

type Fact = { label: string; value: string; source: string; url: string };
type QA = { q: string; a: string; source: string; url: string };
type Ctx = { facts: Fact[]; qa: QA[] };

/* MOCK DATA: all figures, dates, document names and links below are illustrative placeholders, not extracted from real solicitations. */
const CONTEXT: Record<string, Ctx> = {
  pb1: {
    facts: [
      { label: "Bonding", value: "5% bid bond; 100% performance and payment bonds", source: "Instructions to Bidders, p. 4", url: "#" },
      { label: "Site visit", value: "Mandatory walk-through of all 4 campuses, one visit per campus", source: "Pre-bid notice, p. 1", url: "#" },
      { label: "Prebid conference", value: "Held on site at the first campus, 10:00 a.m.", source: "Pre-bid notice, p. 1", url: "#" },
      { label: "Site conditions", value: "Occupied buildings; roof work limited to summer break", source: "Drawings sheet G-001", url: "#" },
      { label: "Insurance", value: "$2M general liability, $5M umbrella", source: "General Conditions, p. 18", url: "#" },
      { label: "Key dates", value: "Questions due 7 days before bid opening", source: "Q&A log #1", url: "#" },
    ],
    qa: [
      { q: "Is asbestos abatement included in the base bid?", a: "No. Abatement is a separate owner contract.", source: "Q&A log #3", url: "#" },
      { q: "Are alternate roofing systems acceptable?", a: "Only with an approved substitution request.", source: "Q&A log #7", url: "#" },
    ],
  },
  pb2: {
    facts: [
      { label: "Bonding", value: "10% bid security; 100% performance and payment bonds", source: "Bid Form, p. 2", url: "#" },
      { label: "Site visit", value: "Optional but recommended; plant escort required", source: "Instructions to Bidders, p. 6", url: "#" },
      { label: "Prebid conference", value: "Virtual, link in addendum 1", source: "Addendum 1, p. 1", url: "#" },
      { label: "Site conditions", value: "Plant stays in service; bypass pumping required during work", source: "Drawings sheet G-001", url: "#" },
      { label: "Insurance", value: "$1M per occurrence; pollution liability $2M", source: "Supplementary Conditions, p. 9", url: "#" },
      { label: "Key dates", value: "Substantial completion within 420 calendar days of notice to proceed", source: "Specs 00 52 00, p. 3", url: "#" },
    ],
    qa: [
      { q: "Is the existing grit system to be reused?", a: "Reuse the classifier; replace the auger and drive.", source: "Q&A log #4", url: "#" },
      { q: "Are Oklahoma-based subcontractors preferred?", a: "No preference; local participation is scored only informally.", source: "Q&A log #9", url: "#" },
    ],
  },
  pb3: {
    facts: [
      { label: "Bonding", value: "Performance bond waived; 5% proposal security", source: "RFP Section 4.2, p. 12", url: "#" },
      { label: "Site visit", value: "Not applicable; vendor demo sessions replace visits", source: "RFP Section 2, p. 6", url: "#" },
      { label: "Prebid conference", value: "Virtual vendor conference, attendance recommended", source: "RFP Section 2, p. 5", url: "#" },
      { label: "Site conditions", value: "Hosting must be state-approved cloud; student data stays in the US", source: "RFP Attachment C, p. 3", url: "#" },
      { label: "Insurance", value: "$5M cyber liability, $1M professional liability", source: "Contract Terms, p. 21", url: "#" },
      { label: "Key dates", value: "Written questions due 14 days before proposals; go-live target before the next school year", source: "Q&A log #2", url: "#" },
    ],
    qa: [
      { q: "Is migration of 10 years of history required?", a: "Seven years of records must be migrated.", source: "Q&A log #5", url: "#" },
      { q: "May proposals use subcontracted hosting?", a: "Yes, if the host is disclosed and approved.", source: "Q&A log #8", url: "#" },
    ],
  },
  pb4: {
    facts: [
      { label: "Bonding", value: "5% bid bond; 100% performance and payment bonds", source: "Instructions to Bidders, p. 3", url: "#" },
      { label: "Site visit", value: "Mandatory, with background check clearance 5 days prior", source: "Pre-bid notice, p. 2", url: "#" },
      { label: "Prebid conference", value: "On site at the detention center, security screening applies", source: "Pre-bid notice, p. 1", url: "#" },
      { label: "Site conditions", value: "Occupied secure facility; work phased by housing unit", source: "Drawings sheet G-001", url: "#" },
      { label: "Insurance", value: "$2M general liability; workers' compensation per statute", source: "General Conditions, p. 15", url: "#" },
      { label: "Key dates", value: "Phasing plan due 30 days after award", source: "Specs 01 10 00, p. 6", url: "#" },
    ],
    qa: [
      { q: "Can tools be left on site overnight?", a: "No. Tools are checked in and out daily.", source: "Q&A log #2", url: "#" },
      { q: "Is a BAS integrator already selected?", a: "No. The bidder proposes an approved integrator.", source: "Q&A log #6", url: "#" },
    ],
  },
  pb5: {
    facts: [
      { label: "Bonding", value: "No bonds required for equipment purchase", source: "ITB Section 3, p. 7", url: "#" },
      { label: "Site visit", value: "Optional closet and data room walk-through", source: "ITB Section 2, p. 4", url: "#" },
      { label: "Prebid conference", value: "Virtual, recording posted afterward", source: "Addendum 1, p. 1", url: "#" },
      { label: "Site conditions", value: "Cutover only in overnight and break windows", source: "Technical Requirements, p. 9", url: "#" },
      { label: "Insurance", value: "$2M general liability; $3M cyber liability", source: "Contract Terms, p. 14", url: "#" },
      { label: "Key dates", value: "Equipment delivery within 90 days of purchase order", source: "Q&A log #3", url: "#" },
    ],
    qa: [
      { q: "Is E-Rate or state cooperative pricing accepted?", a: "Cooperative contract pricing is accepted with proof of eligibility.", source: "Q&A log #4", url: "#" },
      { q: "Are alternates to the named switch vendor allowed?", a: "Yes, if they meet the stated specs.", source: "Q&A log #10", url: "#" },
    ],
  },
  pb6: {
    facts: [
      { label: "Bonding", value: "5% bid bond; 100% performance and payment bonds", source: "Instructions to Bidders, p. 4", url: "#" },
      { label: "Site visit", value: "Mandatory at each addition site", source: "Pre-bid notice, p. 1", url: "#" },
      { label: "Prebid conference", value: "Held at the district facilities office, 2:00 p.m.", source: "Pre-bid notice, p. 1", url: "#" },
      { label: "Site conditions", value: "Active campuses; modular set restricted to non-school hours", source: "Drawings sheet G-001", url: "#" },
      { label: "Insurance", value: "$1M general liability, $2M umbrella", source: "General Conditions, p. 16", url: "#" },
      { label: "Key dates", value: "Units must be occupancy-ready before the fall semester", source: "Q&A log #1", url: "#" },
    ],
    qa: [
      { q: "Will the district supply the site utilities?", a: "Utilities stub-outs are by the owner; final connections by the contractor.", source: "Q&A log #5", url: "#" },
      { q: "Are lease-purchase modular units acceptable?", a: "No. Units must be purchased outright.", source: "Q&A log #11", url: "#" },
    ],
  },
};

function SourceLink({ label, url }: { label: string; url: string }) {
  return (
    <a href={url} className="inline-flex items-center gap-1">
      {label} <ExternalLink {...iconSm} aria-hidden />
      <span className="sr-only"> (opens source document)</span>
    </a>
  );
}

export function ProjectContext({ projectId }: { projectId: string }) {
  const ctx = CONTEXT[projectId];
  if (!ctx) return null;

  return (
    <section aria-labelledby={`ctx-${projectId}`}>
      <SectionHead id={`ctx-${projectId}`} title="Project context" meta="Extracted from solicitation documents" />
      <ul>
        {ctx.facts.map((f) => (
          <li key={f.label} className="grid gap-x-3 gap-y-0.5 border-b border-border py-2.5 last:border-b-0 sm:grid-cols-[120px_1fr]">
            <span className="type-caption pt-0.5 text-text-3">{f.label}</span>
            <div>
              <p className="type-body-s text-text-1">{f.value}</p>
              <p className="type-caption mt-0.5 text-text-3">
                <SourceLink label={f.source} url={f.url} />
              </p>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="type-body-s mt-4 font-medium text-heading">Questions already answered for other bidders</h3>
      <ul>
        {ctx.qa.map((x) => (
          <li key={x.q} className="border-b border-border py-2.5 last:border-b-0">
            <p className="type-body-s font-medium text-heading">{x.q}</p>
            <p className="type-body-s text-text-1">{x.a}</p>
            <p className="type-caption mt-0.5 text-text-3">
              <SourceLink label={x.source} url={x.url} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
