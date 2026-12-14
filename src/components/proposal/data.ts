export type ReqStatus = "met" | "partial" | "missing" | "unclear";
export type SectionId = "exec" | "tech" | "past" | "price";

export type Requirement = {
  id: string;
  /** Clause in the solicitation, rendered in mono. */
  ref: string;
  page: number;
  /** Heading the clause sits under, such as "Section L". */
  group: string;
  text: string;
  mandatory: boolean;
  status: ReqStatus;
  owner: string | null;
  /** Where the proposal answers it. */
  section: SectionId | null;
  proposalCite: string | null;
};

export type SectionDef = {
  id: SectionId;
  title: string;
  cite: string;
  /** Target words used by the heuristic score. */
  target: number;
  body: string;
};

export type Criterion = {
  id: SectionId;
  name: string;
  weight: number;
  /** Base score before adjusting for the draft. */
  base: number;
  rfp: string;
};

export type FormCheck = { id: string; name: string; status: "done" | "missing" | "unclear"; note: string };

export type Proposal = {
  id: string;
  title: string;
  agency: string;
  solicitation: string;
  due: string;
  value: number;
  version: number;
  saved: string;
  owner: string;
  reviews: number;
};

export type ProposalContent = {
  requirements: Requirement[];
  groupOrder: string[];
  sections: SectionDef[];
  criteria: Criterion[];
  forms: FormCheck[];
  aiDrafts: Record<SectionId, string>;
  /** Page limit for the volume that is counted, and where the solicitation states it. */
  pageLimit: number;
  pageLimitRef: string;
  /** Pages that live outside the editor (cover, contents, appendices). */
  pageBase: number;
  /** How the evaluation is run, shown above the buyer score. */
  evalNote: string;
  /** Source documents named in the "Draft with AI" status line. */
  draftSources: string;
};

export const PROPOSALS: Proposal[] = [
  { id: "levee-gate", title: "Levee gate rehabilitation, Fort Calhoun, NE", agency: "USACE Omaha District", solicitation: "W912DQ-27-R-0041", due: "2027-01-22", value: 4_200_000, version: 3, saved: "2m ago", owner: "Rosa Martinez", reviews: 2 },
  { id: "hvac-temple", title: "HVAC controls upgrade, Temple VA Medical Center", agency: "VA Network Contracting Office 17", solicitation: "36C25727Q0112", due: "2026-12-28", value: 865_000, version: 2, saved: "1h ago", owner: "Jonah Tran", reviews: 1 },
  { id: "gsa-janitorial", title: "Janitorial services, Fritz G. Lanham Federal Building", agency: "GSA Public Buildings Service, Region 7", solicitation: "47PF0027R0009", due: "2027-01-08", value: 2_400_000, version: 1, saved: "Yesterday", owner: "Dana Kowalski", reviews: 0 },
  { id: "tulsa-elevator", title: "Elevator modernization, Central High School", agency: "Tulsa Public Schools", solicitation: "RFQ TPS-27-031", due: "2026-12-10", value: 1_100_000, version: 4, saved: "12m ago", owner: "Jonah Tran", reviews: 3 },
];

const r = (
  id: string, group: string, ref: string, page: number, text: string, mandatory: boolean,
  status: ReqStatus, owner: string | null, section: SectionId | null, proposalCite: string | null,
): Requirement => ({ id, group, ref, page, text, mandatory, status, owner, section, proposalCite });

/* ------------------------------------------------------------------ */
/* USACE Omaha, levee gate rehabilitation. Best value, 25-page volume. */
/* ------------------------------------------------------------------ */

const LEVEE: ProposalContent = {
  groupOrder: ["Section L", "Section M", "Section H", "Section K"],
  pageLimit: 25,
  pageLimitRef: "L.3",
  pageBase: 9,
  evalNote: "Best value. Technical factors combined are significantly more important than price (Section M.2).",
  draftSources: "Sections B, H, L and M",
  requirements: [
    r("q1", "Section L", "L.6", 36, "Provide a bid bond equal to 20 percent of the bid price on Standard Form 24 with the proposal.", true, "missing", "DK", null, null),
    r("q2", "Section L", "L.4.2", 31, "Submit no more than three past performance references for work of similar size and complexity completed within the last five years.", true, "partial", "RM", "past", "3.1"),
    r("q3", "Section L", "L.4.3", 32, "Describe the technical approach, including the sequence of gate removals and the crane plan.", true, "partial", "JT", "tech", "2.1"),
    r("q4", "Section L", "L.4.4", 33, "Provide a quality control plan consistent with EM 385-1-1.", true, "unclear", "DK", "tech", "2.4"),
    r("q5", "Section L", "L.4.5", 33, "Provide an accident prevention plan and name the site safety lead.", true, "met", "DK", "tech", "2.3"),
    r("q6", "Section L", "L.5.1", 35, "Provide a schedule that fits the 270-day performance period.", true, "met", "JT", "tech", "2.2"),
    r("q7", "Section L", "L.5.2", 35, "Submit a subcontracting plan if the award exceeds $750,000.", false, "unclear", null, "price", "4.2"),
    r("q8", "Section L", "L.3", 3, "Proposal volumes shall not exceed 25 pages, 11-point type, one-inch margins.", true, "unclear", null, null, null),
    r("q9", "Section M", "M.2", 40, "Technical factors are approach, past performance, and safety record, and are significantly more important than price.", true, "met", "RM", "tech", "2.2"),
    r("q10", "Section M", "M.3", 41, "Past performance is evaluated for recency, relevance, and quality of the referenced projects.", true, "partial", "RM", "past", "3.2"),
    r("q11", "Section H", "H.3", 14, "Wages paid shall meet Davis-Bacon wage determination NE20260014.", true, "met", "RM", "price", "4.1"),
    r("q12", "Section H", "H.9", 17, "Work on the levee is restricted during flood season, March 15 to June 30.", true, "partial", "JT", "exec", "1.2"),
    r("q13", "Section K", "K.1", 44, "Maintain an active SAM registration with current representations and certifications.", true, "met", "RM", null, null),
  ],
  sections: [
    {
      id: "exec",
      title: "Executive summary",
      cite: "1",
      target: 150,
      body:
        "1.1 Our team has replaced 11 slide gates since 2019, including the Gavins Point spillway project for this district. We offer the Corps four new gates, stems, and operators at Stations 12+50 through 41+75 in the 270 days the solicitation allows [Req L.5.1].\n\n1.2 Work starts July 6, 2027, after the June 30 end of the flood-season restriction, and all four gates are commissioned by March 10, 2028, before the restriction begins again [Req H.9]. The project manager, [NEEDS INPUT: name and years on gate work], will be on site weekly.",
    },
    {
      id: "tech",
      title: "Technical approach",
      cite: "2",
      target: 420,
      body:
        "2.1 Sequence. Work proceeds one gate at a time from Station 12+50 downstream, so no more than one gate is out of service at once. A 250-ton crawler crane sets each gate from the landside [Req L.4.3].\n\n2.2 Schedule. Each gate takes eight weeks from stem removal to operator commissioning. Electrical work on gate four overlaps commissioning of gate three, which holds the total to 270 days [Req L.5.1].\n\n2.3 Safety. Our accident prevention plan is attached as Appendix C, and our site safety lead holds the OSHA 30 and CHST credentials [Req L.4.5].\n\n2.4 Quality control. [NEEDS INPUT: QC manager name and CQM certification date. The plan must follow EM 385-1-1.]",
    },
    {
      id: "past",
      title: "Past performance",
      cite: "3",
      target: 300,
      body:
        "3.1 References. We submit two references that meet the five-year recency requirement [Req L.4.2]:\n\n1. Gavins Point spillway gate replacement, USACE Omaha District, completed Aug 2024, $3.8M.\n2. Lake Texoma outlet gate rehabilitation, USACE Tulsa District, completed May 2023, $2.9M.\n\n[NEEDS INPUT: third reference, with contracting officer contact and CPARS rating]",
    },
    {
      id: "price",
      title: "Pricing response",
      cite: "4",
      target: 120,
      body:
        "4.1 Price schedule. Unit prices for all CLINs are in Attachment 4 on the structure issued in the solicitation. Labor is priced at Davis-Bacon wage determination NE20260014 [Req H.3]. Prices are firm for 180 days from the proposal due date.\n\nMobilization is priced at 6 percent of the total. The bid bond premium is carried as a separate line.",
    },
  ],
  criteria: [
    { id: "exec", name: "Understanding of the requirement", weight: 10, base: 66, rfp: "M.4" },
    { id: "tech", name: "Technical approach", weight: 40, base: 62, rfp: "M.2" },
    { id: "past", name: "Past performance", weight: 30, base: 58, rfp: "M.3" },
    { id: "price", name: "Price reasonableness", weight: 20, base: 70, rfp: "M.5" },
  ],
  forms: [
    { id: "f1", name: "SF 1442, Solicitation, offer, and award", status: "done", note: "Signed Dec 4" },
    { id: "f2", name: "SF 24, Bid bond", status: "missing", note: "Quote from Travelers received, bond not issued" },
    { id: "f3", name: "Representations and certifications in SAM.gov", status: "unclear", note: "Expires Jan 30, 2027. Confirm still active at award" },
    { id: "f4", name: "Amendments 0001 and 0002 acknowledged", status: "done", note: "Acknowledged on SF 1442 block 14" },
  ],
  aiDrafts: {
    exec:
      "\n\n1.3 We offer the Corps a team that has delivered comparable gate work on time, and a schedule that respects the flood-season restriction in Section H.9 [Req H.9]. [NEEDS INPUT: one measurable outcome from the Gavins Point project, such as days saved or change orders avoided]",
    tech:
      "\n\n2.5 Levee protection during work. A stoplog bulkhead is set upstream of each gate before the old stem is pulled [Req L.4.3]. [NEEDS INPUT: bulkhead design loads and the engineer of record]\n\nA subcontracting plan will be submitted if the award passes $750,000 [Req L.5.2]. [NEEDS INPUT: small business goals by category]",
    past:
      "\n\n3.2 Relevance. Both references involve removal and replacement of hydraulically operated steel gates in active levee systems, which maps to the relevance factor in Section M.3 [Req M.3]. [NEEDS INPUT: contract-level quality ratings from CPARS]",
    price:
      "\n\n4.2 Basis of price. Unit prices assume work inside the published windows and no more than one gate out of service at a time [Req H.9]. [NEEDS INPUT: escalation assumption for steel after month 6]",
  },
};

/* ------------------------------------------------------------------ */
/* VA NCO 17, Temple HVAC controls. SDVOSB set-aside, LPTA, 20 pages.  */
/* ------------------------------------------------------------------ */

const HVAC: ProposalContent = {
  groupOrder: ["Section C", "Section L", "Section M", "FAR clauses"],
  pageLimit: 20,
  pageLimitRef: "L.4",
  pageBase: 8,
  evalNote: "Lowest price technically acceptable (Section M.1). Technical is pass or fail, so the score below shows how close the draft is to acceptable, not a ranking.",
  draftSources: "Sections C, L and M and FAR 52.219-27",
  requirements: [
    r("q1", "FAR clauses", "52.219-27", 22, "Offeror must be a verified service-disabled veteran-owned small business listed in VetCert on the date of submission.", true, "met", "RM", "exec", "1.1"),
    r("q2", "Section C", "C.1", 6, "Replace pneumatic controls with BACnet/IP direct digital controls for 41 air handling units and associated terminal units in Buildings 1 and 4.", true, "met", "JT", "tech", "2.1"),
    r("q3", "Section C", "C.2", 8, "Verify every control point against the sequence of operations and provide a 12-month warranty on controllers and sensors.", true, "partial", "JT", "tech", "2.2"),
    r("q4", "Section C", "C.4", 9, "Work in occupied hospital areas follows ICRA Class III controls with negative-pressure containment and daily monitoring.", true, "partial", "JT", "tech", "2.3"),
    r("q5", "Section C", "C.6", 11, "An air handler serving patient areas may be shut down for no more than four hours, with 72 hours notice to Facilities.", true, "unclear", "JT", "tech", "2.4"),
    r("q6", "Section C", "C.8", 14, "Contractor staff complete VA Privacy and Information Security training and PIV background screening before badge issue.", true, "missing", "DK", null, null),
    r("q7", "Section L", "L.2", 26, "Submit price on SF 1442 using the unit pricing schedule attached to the solicitation.", true, "met", "DK", "price", "4.1"),
    r("q8", "Section L", "L.4", 26, "Quote volume shall not exceed 20 pages, 11-point type.", true, "met", null, null, null),
    r("q9", "Section L", "L.5", 27, "Provide two references for healthcare facility controls work completed in the last three years.", true, "partial", "RM", "past", "3.1"),
    r("q10", "Section L", "L.6", 27, "Acknowledge Amendment 0001 on SF 1442.", true, "met", "DK", null, null),
    r("q11", "Section M", "M.1", 28, "Award goes to the lowest priced offeror whose quote is technically acceptable.", true, "met", null, "price", "4.2"),
    r("q12", "Section M", "M.2", 29, "Past performance is rated Acceptable, Unacceptable, or Neutral, based on relevance and CPARS ratings.", true, "partial", "RM", "past", "3.2"),
  ],
  sections: [
    {
      id: "exec",
      title: "Cover letter and status",
      cite: "1",
      target: 120,
      body:
        "1.1 Delmar Mechanical and Rio Verde Controls, LLC submit this quote under 36C25727Q0112. Rio Verde Controls is a verified service-disabled veteran-owned small business, VetCert ID on SF 1442, and performs more than 50 percent of the cost of contract performance incurred for personnel [Req 52.219-27].\n\n1.2 We will replace the pneumatic controls on 41 air handling units in Buildings 1 and 4 with BACnet/IP direct digital controls, without taking any patient-area air handler out of service for more than four hours.",
    },
    {
      id: "tech",
      title: "Technical approach",
      cite: "2",
      target: 380,
      body:
        "2.1 Scope. We install BACnet/IP controllers on all 41 air handling units and their terminal units, and integrate them to the Building 1 head-end over the existing VA network [Req C.1]. Graphics are built from the as-found sequences, not rewritten.\n\n2.2 Commissioning and warranty. Every point is checked against the sequence of operations with a VA engineer witnessing the first five units. Controllers and sensors carry a 12-month warranty from acceptance [Req C.2]. [NEEDS INPUT: whether the VA wants a trend log review at month 6]\n\n2.3 Infection control. Work areas are sealed under ICRA Class III with negative-pressure containment, HEPA-filtered exhaust, and a daily log signed by the infection control nurse [Req C.4].\n\n2.4 Shutdowns. [NEEDS INPUT: shutdown schedule by air handler, with the units that serve the surgical suite and dialysis flagged]",
    },
    {
      id: "past",
      title: "Past performance",
      cite: "3",
      target: 250,
      body:
        "3.1 References. We submit two references for healthcare controls work within three years [Req L.5]:\n\n1. Scott and White Hospital, Temple, TX. BACnet upgrade of 22 air handlers, completed Mar 2025, $610K.\n2. [NEEDS INPUT: second healthcare reference, with owner contact and CPARS or equivalent rating]",
    },
    {
      id: "price",
      title: "Price",
      cite: "4",
      target: 100,
      body:
        "4.1 Pricing schedule. Unit prices for all line items are entered on the schedule attached to SF 1442 [Req L.2]. Total quoted price is $812,400, firm for 90 days from the due date.\n\n4.2 Basis. We priced to be technically acceptable at the lowest sound price [Req M.1]. Labor is priced at the Service Contract Act wage determination attached to the solicitation.",
    },
  ],
  criteria: [
    { id: "exec", name: "SDVOSB eligibility", weight: 10, base: 78, rfp: "52.219-27" },
    { id: "tech", name: "Technical acceptability", weight: 40, base: 64, rfp: "M.1" },
    { id: "past", name: "Past performance", weight: 15, base: 56, rfp: "M.2" },
    { id: "price", name: "Price", weight: 35, base: 72, rfp: "M.1" },
  ],
  forms: [
    { id: "f1", name: "SF 1442, Solicitation, offer, and award", status: "done", note: "Signed by Rio Verde Controls Dec 3" },
    { id: "f2", name: "VetCert verification for Rio Verde Controls", status: "done", note: "Verified, expires Aug 2028" },
    { id: "f3", name: "Teaming agreement with Rio Verde Controls", status: "unclear", note: "Out for signature since Dec 4" },
    { id: "f4", name: "Amendment 0001 acknowledged", status: "done", note: "Acknowledged on SF 1442 block 14" },
  ],
  aiDrafts: {
    exec:
      "\n\n1.3 Delmar Mechanical will serve as the mechanical subcontractor and Rio Verde Controls as prime, which keeps the limitation on subcontracting under FAR 52.219-14 [Req 52.219-27]. [NEEDS INPUT: percentage of labor each firm will self-perform]",
    tech:
      "\n\n2.5 Staff screening. All field staff complete VA Privacy and Information Security training and PIV screening before they are badged [Req C.8]. [NEEDS INPUT: number of staff and the date PIV applications were submitted]",
    past:
      "\n\n3.2 Relevance. Both projects replaced pneumatic controls in occupied healthcare buildings, which maps to the relevance factor in Section M.2 [Req M.2]. [NEEDS INPUT: CPARS or customer survey ratings]",
    price:
      "\n\n4.3 Options. Option pricing for a second-year trend log review is shown separately and is not part of the evaluated price [Req M.1]. [NEEDS INPUT: option price from Rio Verde Controls]",
  },
};

/* ------------------------------------------------------------------ */
/* GSA PBS Region 7, Lanham janitorial. 8(a), best value tradeoff.     */
/* ------------------------------------------------------------------ */

const JANITORIAL: ProposalContent = {
  groupOrder: ["Section C", "Section L", "Section M"],
  pageLimit: 30,
  pageLimitRef: "L.3.2",
  pageBase: 6,
  evalNote: "Best value tradeoff. Technical and past performance combined are more important than price; staffing realism is checked against the wage determination (Section M.2).",
  draftSources: "Sections C, L and M and wage determination 2015-5169",
  requirements: [
    r("q1", "Section C", "C.3.1", 10, "Service is performed between 5 PM and 1 AM, Monday through Friday, excluding federal holidays.", true, "met", "DK", "tech", "2.1"),
    r("q2", "Section C", "C.3.4", 12, "Special event and after-hours service is provided within four hours of a request from the contracting officer representative.", false, "unclear", "DK", "tech", "2.5"),
    r("q3", "Section C", "C.5.2", 16, "All employees pass Public Trust suitability screening before they are given access to the building.", true, "missing", "DK", null, null),
    r("q4", "Section L", "L.3.2", 17, "Technical volume shall not exceed 30 pages, 11-point type, one-inch margins.", true, "unclear", null, null, null),
    r("q5", "Section L", "L.4.2", 18, "Provide a staffing plan with labor hours by shift for 412,000 square feet across 11 floors.", true, "partial", "DK", "tech", "2.2"),
    r("q6", "Section L", "L.4.3", 19, "Provide a quality control plan with inspection frequency and a sample checklist.", true, "partial", "DK", "tech", "2.3"),
    r("q7", "Section L", "L.4.4", 19, "Use cleaning products certified to Green Seal GS-37 and list each product.", true, "missing", "JT", "tech", "2.4"),
    r("q8", "Section L", "L.4.5", 20, "Provide a 30-day transition plan from the incumbent.", true, "missing", "DK", null, null),
    r("q9", "Section L", "L.4.6", 20, "Name a program manager and two shift supervisors, with resumes.", true, "partial", "PR", "exec", "1.2"),
    r("q10", "Section L", "L.5.1", 22, "Provide three past performance references for custodial work of at least 200,000 square feet in the last three years.", true, "missing", "DK", "past", "3.1"),
    r("q11", "Section L", "L.5.2", 23, "Show wage and fringe by labor category using Service Contract Act wage determination 2015-5169, revision 31.", true, "unclear", "DK", "price", "4.1"),
    r("q12", "Section L", "L.6.1", 24, "Include the current SBA 8(a) program participation letter.", true, "met", "DK", "exec", "1.1"),
    r("q13", "Section M", "M.1", 29, "Award is a best value tradeoff. Technical and past performance combined are more important than price.", true, "met", null, "tech", "2.2"),
    r("q14", "Section M", "M.2", 29, "Staffing realism is evaluated by comparing proposed hours against the government estimate.", true, "unclear", "DK", "tech", "2.2"),
  ],
  sections: [
    {
      id: "exec",
      title: "Company and team",
      cite: "1",
      target: 160,
      body:
        "1.1 Delmar Facility Services is an 8(a) program participant, eligible through September 2028. The SBA participation letter is attached as Appendix A [Req L.6.1].\n\n1.2 Key personnel. [NEEDS INPUT: program manager name, and two shift supervisors with resumes]",
    },
    {
      id: "tech",
      title: "Technical approach",
      cite: "2",
      target: 500,
      body:
        "2.1 Service hours. A crew starts at 5 PM each weekday and finishes by 1 AM, with trash and restroom service completed on every floor before midnight [Req C.3.1].\n\n2.2 Staffing. [NEEDS INPUT: labor hours by shift and floor for 412,000 square feet, compared with the government estimate]",
    },
    {
      id: "past",
      title: "Past performance",
      cite: "3",
      target: 300,
      body:
        "3.1 References. [NEEDS INPUT: three custodial contracts of at least 200,000 square feet in the last three years, with contact and CPARS rating]",
    },
    {
      id: "price",
      title: "Price",
      cite: "4",
      target: 150,
      body:
        "4.1 Wage basis. Labor categories are priced at the wage and fringe rates in wage determination 2015-5169, revision 31 [Req L.5.2]. [NEEDS INPUT: labor category table and total evaluated price]",
    },
  ],
  criteria: [
    { id: "exec", name: "Management and key personnel", weight: 15, base: 54, rfp: "M.2" },
    { id: "tech", name: "Technical approach and staffing", weight: 35, base: 50, rfp: "M.1" },
    { id: "past", name: "Past performance", weight: 25, base: 52, rfp: "M.3" },
    { id: "price", name: "Price", weight: 25, base: 66, rfp: "M.1" },
  ],
  forms: [
    { id: "f1", name: "SF 1449, Solicitation and offer", status: "unclear", note: "Block 30 signatory not yet confirmed" },
    { id: "f2", name: "SBA 8(a) participation letter", status: "done", note: "Dated Sep 12, 2026" },
    { id: "f3", name: "Wage determination 2015-5169 rev 31 reviewed", status: "done", note: "Dana Kowalski, Dec 3" },
    { id: "f4", name: "Public Trust screening forms (SF 85P)", status: "missing", note: "Not started for the 38 proposed staff" },
  ],
  aiDrafts: {
    exec:
      "\n\n1.3 Delmar Facility Services has operated custodial contracts in federal buildings since 2017, and all work on this contract will be directed from our Tulsa office. [NEEDS INPUT: current headcount and any federal contracts held today]",
    tech:
      "\n\n2.3 Quality control. A QC supervisor inspects 10 percent of each floor nightly against a written checklist, and results are given to the contracting officer representative every Monday [Req L.4.3]. [NEEDS INPUT: sample inspection checklist]\n\n2.4 Green cleaning. All chemicals are Green Seal GS-37 certified [Req L.4.4]. [NEEDS INPUT: product list with Green Seal certificate numbers]",
    past:
      "\n\n3.2 Relevance. [NEEDS INPUT: square footage and service hours for each reference, to show relevance under Section M.3]",
    price:
      "\n\n4.2 Basis of price. Hours follow the staffing plan in section 2.2 and are priced with the fringe rate in the wage determination [Req L.5.2]. [NEEDS INPUT: overhead, G&A and profit rates]",
  },
};

/* ------------------------------------------------------------------ */
/* Tulsa Public Schools, elevator RFQ. Due in four days, draft ready.   */
/* ------------------------------------------------------------------ */

const ELEVATOR: ProposalContent = {
  groupOrder: ["Instructions", "Evaluation", "Scope"],
  pageLimit: 12,
  pageLimitRef: "I-3",
  pageBase: 10,
  evalNote: "Lowest evaluated quote among firms that meet the scope and hold a current Oklahoma elevator contractor license (E-1).",
  draftSources: "the scope, instructions and evaluation pages",
  requirements: [
    r("q1", "Instructions", "I-1", 2, "Submit one original and one electronic copy of the quote by 2:00 PM CT on December 10, 2026.", true, "met", "JT", "exec", "1.1"),
    r("q2", "Instructions", "I-3", 3, "Quote shall not exceed 12 pages including attachments.", true, "met", null, null, null),
    r("q3", "Instructions", "I-5", 4, "Include a signed non-collusion affidavit and Oklahoma tax clearance.", true, "met", "DK", "exec", "1.2"),
    r("q4", "Evaluation", "E-1", 6, "Contractor holds a current Oklahoma elevator contractor license and employs licensed mechanics.", true, "met", "JT", "past", "3.1"),
    r("q5", "Evaluation", "E-2", 6, "Provide three references for school or public building elevator modernization within five years.", true, "met", "JT", "past", "3.2"),
    r("q6", "Evaluation", "E-4", 7, "Quote includes a lump sum price by elevator and a unit price for door operator replacement.", true, "met", "DK", "price", "4.1"),
    r("q7", "Scope", "S-2.1", 9, "Replace controllers, machines, and hoistway doors on four traction elevators with ADA-compliant equipment.", true, "met", "JT", "tech", "2.1"),
    r("q8", "Scope", "S-2.4", 10, "Work on one elevator at a time and keep three in service whenever school is in session.", true, "met", "JT", "tech", "2.2"),
    r("q9", "Scope", "S-3.2", 12, "Complete all work between June 1 and August 14, 2027 and pass state inspection before school opens.", true, "met", "JT", "tech", "2.3"),
    r("q10", "Scope", "S-4.1", 14, "Provide a five-year parts and labor warranty and 24-hour emergency call-out.", false, "met", "DK", "price", "4.2"),
  ],
  sections: [
    {
      id: "exec",
      title: "Cover and submittal",
      cite: "1",
      target: 100,
      body:
        "1.1 Delmar Mechanical submits this quote for RFQ TPS-27-031 before the 2:00 PM CT deadline on December 10, 2026. One original and one electronic copy are enclosed [Req I-1].\n\n1.2 The signed non-collusion affidavit and Oklahoma tax clearance certificate are attached as Appendix A [Req I-5].",
    },
    {
      id: "tech",
      title: "Technical approach",
      cite: "2",
      target: 300,
      body:
        "2.1 Equipment. We replace controllers, machines, and hoistway doors on all four traction elevators with equipment from Otis, the original manufacturer, which keeps parts and software support under one warranty [Req S-2.1]. Cab interiors and call buttons meet 2010 ADA Standards.\n\n2.2 Occupied building. Elevators are taken down one at a time, and the other three stay in service whenever school is in session. The 3,100 students and staff keep access to every floor [Req S-2.4].\n\n2.3 Schedule. Mobilization is June 1, 2027. Each elevator takes ten weeks, the fourth is complete by August 6, and the state inspector is booked for the week of August 9, ahead of the August 14 deadline [Req S-3.2].",
    },
    {
      id: "past",
      title: "Qualifications and references",
      cite: "3",
      target: 200,
      body:
        "3.1 Licensing. Delmar Mechanical holds Oklahoma elevator contractor license EC-4471, current through March 2028, and employs six licensed elevator mechanics [Req E-1].\n\n3.2 References [Req E-2]:\n\n1. Norman Public Schools, Norman North High School, four-elevator modernization, completed Aug 2024, $1.3M.\n2. Union Public Schools, Tulsa, two-elevator replacement, completed Aug 2023, $740K.\n3. City of Broken Arrow, Municipal Building, modernization of three elevators, completed Jun 2022, $910K.",
    },
    {
      id: "price",
      title: "Price and warranty",
      cite: "4",
      target: 150,
      body:
        "4.1 Price. The lump sum price is $1,087,500, shown by elevator in Attachment 1: $268,400 each for Elevators 1 and 2, and $275,350 each for Elevators 3 and 4. Door operator replacement is quoted at $9,850 per opening [Req E-4].\n\n4.2 Warranty. All equipment carries a five-year parts and labor warranty, with a technician on call 24 hours a day within 90 minutes of the school [Req S-4.1].",
    },
  ],
  criteria: [
    { id: "exec", name: "Responsive submittal", weight: 10, base: 82, rfp: "I-1" },
    { id: "tech", name: "Scope and schedule", weight: 30, base: 74, rfp: "E-3" },
    { id: "past", name: "License and references", weight: 25, base: 78, rfp: "E-1" },
    { id: "price", name: "Evaluated price", weight: 35, base: 68, rfp: "E-4" },
  ],
  forms: [
    { id: "f1", name: "Non-collusion affidavit", status: "done", note: "Notarized Dec 4" },
    { id: "f2", name: "Oklahoma tax clearance certificate", status: "done", note: "Issued Nov 30" },
    { id: "f3", name: "Elevator contractor license EC-4471", status: "done", note: "Current through Mar 2028" },
    { id: "f4", name: "OEM quote from Otis", status: "done", note: "Received Dec 5, matches Attachment 1" },
  ],
  aiDrafts: {
    exec:
      "\n\n1.3 Questions. Our point of contact for this quote is Jonah Tran, and we are available to answer questions at any time before award [Req I-1].",
    tech:
      "\n\n2.4 Inspection readiness. We submit a pre-inspection checklist for each elevator one week before the state inspection, so findings can be corrected before school opens [Req S-3.2].",
    past:
      "\n\n3.3 Relevance. All three references were done in occupied public buildings on traction elevators, matching the scope of this quote [Req E-2].",
    price:
      "\n\n4.3 Validity. Prices are firm for 120 days from the due date, and steel and copper escalation is not passed on [Req E-4].",
  },
};

const CONTENT: Record<string, ProposalContent> = {
  "levee-gate": LEVEE,
  "hvac-temple": HVAC,
  "gsa-janitorial": JANITORIAL,
  "tulsa-elevator": ELEVATOR,
};

export function getContent(id: string): ProposalContent {
  return CONTENT[id] ?? LEVEE;
}

export const WORDS_PER_PAGE = 500;

const PLACEHOLDER = /\[NEEDS INPUT[^\]]*\]/g;

function words(text: string): number {
  return text.replace(PLACEHOLDER, "").split(/\s+/).filter(Boolean).length;
}

export function pageEstimate(texts: Record<SectionId, string>, c: ProposalContent): number {
  return c.pageBase + c.sections.reduce((a, s) => a + words(texts[s.id]), 0) / WORDS_PER_PAGE;
}

export function initialTexts(c: ProposalContent): Record<SectionId, string> {
  return Object.fromEntries(c.sections.map((s) => [s.id, s.body])) as Record<SectionId, string>;
}

export const BUYER_NOTE =
  "Heuristic estimate of how a technical evaluator might rate your draft against Section M. It is not a prediction of award. Ranges widen when the draft has open [NEEDS INPUT] items.";

export const STATUS_LABEL: Record<ReqStatus, string> = {
  met: "Met",
  partial: "Partial",
  missing: "Missing",
  unclear: "Unclear",
};
