/**
 * Shared seed fixture for Tender. Every page reads from here so the same 12 opportunities
 * appear everywhere. All names, IDs, and people are fictional. "Today" is Dec 6, 2026
 * (see REFERENCE_NOW in format.ts).
 */

/* ------------------------------------------------------------------ types */

export type OpportunityStatus =
  | "Open"
  | "Watching"
  | "Bidding"
  | "No-bid"
  | "Submitted"
  | "Won"
  | "Lost";

export type RequirementStatus = "Met" | "Partial" | "Gap" | "Unreviewed";

export type SetAsideCode = "SB" | "8(a)" | "HUBZone" | "SDVOSB" | "WOSB" | "MWBE" | "Local";

export type BuyerLevel =
  | "Federal civilian"
  | "DoD"
  | "State agency"
  | "K-12 district"
  | "University"
  | "Municipal"
  | "Transit";

export interface SourceCitation {
  /** Marker number shown as [n]. Unique within one opportunity. */
  n: number;
  /** "Sec. L.4.2" */
  section: string;
  page: number;
  /** Quoted passage, at most 280 characters. */
  quote: string;
  document: string;
}

export interface SummarySentence {
  text: string;
  /** Citation markers that follow this sentence. */
  cites?: number[];
}

export interface Requirement {
  id: string;
  /** Clause reference such as "L.4.2" (render in mono). */
  ref: string;
  text: string;
  mandatory: boolean;
  /** Citation marker number into `sources`. */
  sourceN: number;
  status: RequirementStatus;
  /** Owner initials, or null when unassigned. */
  owner: string | null;
}

export interface ScoreReason {
  /** Signed contribution, e.g. 18 or -9. */
  points: number;
  text: string;
  sourceN?: number;
}

export interface KeyDate {
  label: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface Opportunity {
  /** URL-safe id, also used for ?o= deep links. */
  id: string;
  rank: number;
  agency: string;
  /** Short agency name for dense cells and cards. */
  agencyShort: string;
  buyerLevel: BuyerLevel;
  title: string;
  solicitationId: string;
  /** YYYY-MM-DD */
  dueDate: string;
  /** "4:00 PM CT" */
  dueTime: string;
  postedDate: string;
  /** Estimated value in dollars. */
  value: number;
  naics: string;
  naicsTitle: string;
  setAside: string;
  /** Short tag for the set-aside chip; null when none. */
  setAsideCode: SetAsideCode | null;
  place: string;
  state: string;
  /** Winnability 0 to 100. */
  score: number;
  status: OpportunityStatus;
  owner: string | null;
  amendments: number;
  contact: { name: string; role: string };
  summary: SummarySentence[];
  sources: SourceCitation[];
  requirements: Requirement[];
  reasons: ScoreReason[];
  keyDates: KeyDate[];
}

export type PipelineStageId = "watching" | "bid" | "no-bid" | "submitted" | "won";

export interface PipelineCard {
  id: string;
  /** Matches an Opportunity.id when the card is one of the 12. */
  opportunityId: string | null;
  title: string;
  agency: string;
  dueDate: string | null;
  value: number;
  score: number | null;
  owner: string | null;
  note?: string;
}

export interface PipelineStage {
  id: PipelineStageId;
  label: string;
  /** Headline count and total for the column header (whole pipeline, not just cards shown). */
  count: number;
  totalValue: number;
  cards: PipelineCard[];
}

export interface SavedSearch {
  id: string;
  name: string;
  criteria: string;
  frequency: "Instant" | "Daily" | "Weekly";
  lastRun: string;
  enabled: boolean;
  newMatches: number;
}

export interface AlertEvent {
  id: string;
  kind: "Amendment issued" | "New match" | "Due soon" | "Q&A posted";
  text: string;
  opportunityId: string | null;
  /** ISO with offset. */
  at: string;
  unread: boolean;
}

export interface TeamMember {
  initials: string;
  name: string;
  role: string;
  email: string;
}

export interface CompanyProfile {
  name: string;
  city: string;
  state: string;
  uei: string;
  cage: string;
  website: string;
  employees: number;
  states: string[];
  travelRadiusMiles: number;
  buyerTypes: BuyerLevel[];
  naics: { code: string; title: string; primary?: boolean }[];
  certifications: SetAsideCode[];
  contractMin: number;
  contractMax: number;
  pastPerformanceCount: number;
  capabilityStatement: string;
  team: TeamMember[];
}

export type UsRegion =
  | "Northeast"
  | "Mid-Atlantic"
  | "Southeast"
  | "Midwest"
  | "Southwest"
  | "Plains"
  | "Mountain"
  | "West"
  | "Pacific";

export interface UsState {
  code: string;
  name: string;
  region: UsRegion;
}

export interface CustomerType {
  id: BuyerLevel;
  label: string;
  examples: string;
}

export interface NaicsOption {
  code: string;
  title: string;
}

export interface PricingTier {
  id: "scout" | "capture" | "team";
  name: string;
  monthly: number;
  /** Per month when billed annually (2 months free). */
  annualMonthly: number;
  seats: string;
  savedSearches: string;
  winnability: string;
  proposalWorkspace: string;
  coverage: string;
  support: string;
  recommended?: boolean;
  note?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Quote {
  text: string;
  name: string;
  role: string;
  firm: string;
  place: string;
}

/* ------------------------------------------------------------ small helpers */

const src = (
  n: number,
  section: string,
  page: number,
  document: string,
  quote: string,
): SourceCitation => ({ n, section, page, document, quote });

const req = (
  id: string,
  ref: string,
  text: string,
  mandatory: boolean,
  sourceN: number,
  status: RequirementStatus,
  owner: string | null = null,
): Requirement => ({ id, ref, text, mandatory, sourceN, status, owner });

const why = (points: number, text: string, sourceN?: number): ScoreReason => ({
  points,
  text,
  sourceN,
});

const sent = (text: string, ...cites: number[]): SummarySentence => ({
  text,
  cites: cites.length ? cites : undefined,
});

/* ------------------------------------------------------- the 12 opportunities */

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "rfp-26-0418",
    rank: 1,
    agency: "Fort Worth ISD (TX)",
    agencyShort: "Fort Worth ISD",
    buyerLevel: "K-12 district",
    title: "Roof replacement, three elementary campuses",
    solicitationId: "RFP 26-0418",
    dueDate: "2026-12-19",
    dueTime: "2:00 PM CT",
    postedDate: "2026-11-12",
    value: 1_800_000,
    naics: "236220",
    naicsTitle: "Commercial and institutional building construction",
    setAside: "None (local preference)",
    setAsideCode: "Local",
    place: "Fort Worth, TX",
    state: "TX",
    score: 91,
    status: "Watching",
    owner: "RM",
    amendments: 0,
    contact: { name: "Elena Ruiz", role: "Purchasing Agent" },
    summary: [
      sent("The district seeks a contractor to replace modified-bitumen roofs on three elementary campuses during summer 2027.", 1),
      sent("Bidders must hold a manufacturer-certified roofing installer credential and show two comparable school projects in the last five years.", 2),
      sent("Award is to the highest-ranked proposal; price carries 40 of 100 points.", 3),
    ],
    sources: [
      src(1, "Sec. B", 4, "RFP 26-0418.pdf", "Contractor shall furnish all labor, materials, and equipment to remove and replace existing roof systems at Burton Hill, Maude Logan, and Greenbriar Elementary Schools."),
      src(2, "Sec. L.3", 12, "RFP 26-0418.pdf", "Offeror shall provide two (2) projects of similar scope completed for a public school owner within the past five (5) years."),
      src(3, "Sec. M", 18, "RFP 26-0418.pdf", "Evaluation criteria: Price (40 points), Qualifications and experience (30), Schedule (20), Local participation (10)."),
      src(4, "Sec. C.2", 7, "RFP 26-0418.pdf", "All work shall be performed when students are not in session between June 1 and August 8, 2027."),
    ],
    requirements: [
      req("r1", "L.3", "Two comparable school projects completed in the last 5 years", true, 2, "Met", "RM"),
      req("r2", "L.5", "Manufacturer-certified roofing installer credential", true, 2, "Met", "JT"),
      req("r3", "C.2", "Complete all work between June 1 and Aug 8, 2027", true, 4, "Partial", "RM"),
      req("r4", "L.7", "Performance and payment bonds at 100% of contract value", true, 1, "Met", "DK"),
      req("r5", "M.4", "Local participation plan for Tarrant County subcontractors", false, 3, "Unreviewed", null),
    ],
    reasons: [
      why(22, "NAICS 236220 is your primary code", 1),
      why(18, "Place of performance is in a state you selected", 1),
      why(12, "Value is within your usual $1M to $6M range"),
      why(-6, "Summer-only work window leaves 10 weeks for three campuses", 4),
    ],
    keyDates: [
      { label: "Pre-bid walkthrough", date: "2026-12-09" },
      { label: "Questions due", date: "2026-12-11" },
      { label: "Proposals due", date: "2026-12-19" },
    ],
  },
  {
    id: "w912dq-27-r-0041",
    rank: 2,
    agency: "USACE Omaha District",
    agencyShort: "USACE Omaha",
    buyerLevel: "DoD",
    title: "Levee gate rehabilitation, Fort Calhoun, NE",
    solicitationId: "W912DQ-27-R-0041",
    dueDate: "2027-01-22",
    dueTime: "4:00 PM CT",
    postedDate: "2026-11-18",
    value: 4_200_000,
    naics: "237990",
    naicsTitle: "Other heavy and civil engineering construction",
    setAside: "Small business",
    setAsideCode: "SB",
    place: "Fort Calhoun, NE",
    state: "NE",
    score: 86,
    status: "Bidding",
    owner: "RM",
    amendments: 2,
    contact: { name: "Dana Whitfield", role: "Contracting Officer" },
    summary: [
      sent("The Corps seeks a contractor to replace four slide gates and their operating machinery on the Fort Calhoun levee system.", 1),
      sent("Past performance on three comparable projects within 5 years is required.", 2),
      sent("Evaluation is best value; price is less important than technical.", 3),
    ],
    sources: [
      src(1, "Sec. B", 4, "W912DQ-27-R-0041.pdf", "The work consists of removal and replacement of four (4) slide gates, associated stems, and electrical operators at Stations 12+50 through 41+75."),
      src(2, "Sec. L.4.2", 31, "W912DQ-27-R-0041.pdf", "The offeror shall submit no more than three (3) past performance references for work of similar size and complexity completed within the last five (5) years."),
      src(3, "Sec. M", 34, "W912DQ-27-R-0041.pdf", "Award will be made on a best value basis. Technical evaluation factors, when combined, are significantly more important than price."),
      src(4, "Sec. B.1", 5, "W912DQ-27-R-0041.pdf", "The primary NAICS code for this acquisition is 237990 with a size standard of $45.0 million."),
      src(5, "Sec. L.6", 36, "W912DQ-27-R-0041.pdf", "Bid guarantee in the form of a bid bond equal to twenty percent (20%) of the bid price is required with the proposal."),
    ],
    requirements: [
      req("r1", "L.6", "Bid bond equal to 20% of bid price", true, 5, "Gap", null),
      req("r2", "L.4.2", "Three past performance references within 5 years", true, 2, "Partial", "RM"),
      req("r3", "L.4.3", "Technical approach with gate removal sequence and crane plan", true, 3, "Partial", "JT"),
      req("r4", "L.4.4", "Quality control plan per EM 385-1-1", true, 3, "Unreviewed", "DK"),
      req("r5", "L.4.5", "Accident prevention plan and site safety lead named", true, 3, "Met", "DK"),
      req("r6", "L.5.1", "Schedule with 270-day performance period", true, 1, "Met", "JT"),
      req("r7", "L.5.2", "Subcontracting plan if award exceeds $750K", false, 4, "Unreviewed", null),
      req("r8", "M.2", "Technical factors: approach, past performance, safety record", true, 3, "Met", "RM"),
      req("r9", "H.3", "Davis-Bacon wage determination NE20260014", true, 1, "Met", "RM"),
      req("r10", "H.9", "Work in levee flood season is restricted Mar 15 to Jun 30", true, 1, "Partial", "JT"),
      req("r11", "K.1", "Active SAM registration with representations and certifications", true, 4, "Met", "RM"),
      req("r12", "K.4", "Section 889 representation (covered telecom)", true, 4, "Met", "DK"),
      req("r13", "L.3", "Proposal volumes limited to 25 pages, 11-point type", true, 3, "Unreviewed", null),
      req("r14", "L.7", "Site visit attendance recommended Jan 6, 2027", false, 1, "Unreviewed", "JT"),
    ],
    reasons: [
      why(18, "NAICS 237990 is your primary code", 4),
      why(14, "Place of performance is in a state you selected", 1),
      why(11, "Value is within your usual $1M to $6M range"),
      why(-9, "Requires 3 past performance references within 5 years; you list 2", 2),
      why(-6, "Bid bond of 20% required", 5),
    ],
    keyDates: [
      { label: "Questions due", date: "2026-12-29" },
      { label: "Site visit", date: "2027-01-06" },
      { label: "Proposals due", date: "2027-01-22" },
    ],
  },
  {
    id: "36c25727q0112",
    rank: 3,
    agency: "VA Network Contracting Office 17",
    agencyShort: "VA NCO 17",
    buyerLevel: "Federal civilian",
    title: "HVAC controls upgrade, Temple VA Medical Center",
    solicitationId: "36C25727Q0112",
    dueDate: "2026-12-28",
    dueTime: "3:00 PM CT",
    postedDate: "2026-11-24",
    value: 865_000,
    naics: "238220",
    naicsTitle: "Plumbing, heating, and air-conditioning contractors",
    setAside: "SDVOSB",
    setAsideCode: "SDVOSB",
    place: "Temple, TX",
    state: "TX",
    score: 83,
    status: "Bidding",
    owner: "JT",
    amendments: 1,
    contact: { name: "Marcus Hale", role: "Contract Specialist" },
    summary: [
      sent("The VA seeks replacement of pneumatic HVAC controls with BACnet direct digital controls in Building 1 and Building 4.", 1),
      sent("Offerors must be verified SDVOSB firms listed in VetCert on the date of proposal submission.", 2),
      sent("Award is lowest price technically acceptable.", 3),
    ],
    sources: [
      src(1, "Sec. C.1", 6, "36C25727Q0112.pdf", "Replace existing pneumatic controls with BACnet/IP direct digital controls for 41 air handling units and associated terminal units."),
      src(2, "FAR 52.219-27", 22, "36C25727Q0112.pdf", "Offeror represents that it is a verified service-disabled veteran-owned small business listed in the VetCert database."),
      src(3, "Sec. M.1", 28, "36C25727Q0112.pdf", "The Government will award to the lowest priced offeror whose proposal is technically acceptable."),
    ],
    requirements: [
      req("r1", "52.219-27", "Verified SDVOSB status in VetCert", true, 2, "Met", "RM"),
      req("r2", "C.1", "BACnet/IP DDC for 41 air handling units", true, 1, "Met", "JT"),
      req("r3", "C.4", "Work in occupied hospital under ICRA Class III controls", true, 1, "Partial", "JT"),
      req("r4", "L.2", "Submit price on SF 1442 with unit pricing schedule", true, 3, "Unreviewed", "DK"),
      req("r5", "L.5", "Two references for healthcare facility controls work", true, 3, "Met", "RM"),
    ],
    reasons: [
      why(24, "You hold SDVOSB eligibility"),
      why(16, "NAICS 238220 is on your capability list"),
      why(14, "Place of performance is in a state you selected", 1),
      why(-8, "Price-only evaluation compresses margin", 3),
      why(-4, "Occupied-hospital infection control adds schedule risk", 1),
    ],
    keyDates: [
      { label: "Site visit", date: "2026-12-10" },
      { label: "Questions due", date: "2026-12-14" },
      { label: "Quotes due", date: "2026-12-28" },
    ],
  },
  {
    id: "tea-rfo-2027-009",
    rank: 4,
    agency: "Texas Education Agency",
    agencyShort: "Texas Education Agency",
    buyerLevel: "State agency",
    title: "Statewide student information system migration support",
    solicitationId: "TEA-RFO-2027-009",
    dueDate: "2027-01-15",
    dueTime: "2:00 PM CT",
    postedDate: "2026-11-30",
    value: 3_100_000,
    naics: "541512",
    naicsTitle: "Computer systems design services",
    setAside: "None",
    setAsideCode: null,
    place: "Austin, TX",
    state: "TX",
    score: 74,
    status: "Watching",
    owner: "DK",
    amendments: 0,
    contact: { name: "Priscilla Okafor", role: "Procurement Manager" },
    summary: [
      sent("TEA seeks migration support services for moving 1,200 districts to a replacement student information system over 30 months.", 1),
      sent("Vendors must show three state-level data migration engagements and hold SOC 2 Type II attestation.", 2),
      sent("Proposals are scored on approach, staffing, and cost, in that order of weight.", 3),
    ],
    sources: [
      src(1, "Sec. 2.1", 9, "TEA-RFO-2027-009.pdf", "The Contractor shall support up to 1,200 local education agencies in the phased migration of student records to the Agency-selected platform."),
      src(2, "Sec. 4.3", 17, "TEA-RFO-2027-009.pdf", "Respondent must provide three (3) references for statewide or multi-district data migration engagements and a current SOC 2 Type II report."),
      src(3, "Sec. 6", 24, "TEA-RFO-2027-009.pdf", "Technical approach 45%, staffing and key personnel 30%, cost 25%."),
    ],
    requirements: [
      req("r1", "4.3", "Three statewide data migration references", true, 2, "Gap", null),
      req("r2", "4.3", "Current SOC 2 Type II attestation", true, 2, "Partial", "DK"),
      req("r3", "2.1", "Support for up to 1,200 districts across 30 months", true, 1, "Partial", "DK"),
      req("r4", "5.2", "Key personnel resumes with FERPA training evidence", true, 3, "Unreviewed", "RM"),
      req("r5", "7.1", "Texas HUB subcontracting plan", false, 3, "Unreviewed", null),
    ],
    reasons: [
      why(20, "Place of performance is in a state you selected", 1),
      why(16, "NAICS 541512 is on your capability list"),
      why(12, "Value is within your usual range"),
      why(-14, "Requires 3 statewide migration references; you list 0", 2),
    ],
    keyDates: [
      { label: "Questions due", date: "2026-12-18" },
      { label: "Proposals due", date: "2027-01-15" },
      { label: "Oral presentations", date: "2027-02-10" },
    ],
  },
  {
    id: "47pf0027r0009",
    rank: 5,
    agency: "GSA Public Buildings Service, Region 7",
    agencyShort: "GSA PBS Region 7",
    buyerLevel: "Federal civilian",
    title: "Janitorial services, Fritz G. Lanham Federal Building",
    solicitationId: "47PF0027R0009",
    dueDate: "2027-01-08",
    dueTime: "2:00 PM CT",
    postedDate: "2026-11-19",
    value: 2_400_000,
    naics: "561720",
    naicsTitle: "Janitorial services",
    setAside: "8(a)",
    setAsideCode: "8(a)",
    place: "Fort Worth, TX",
    state: "TX",
    score: 71,
    status: "Bidding",
    owner: "DK",
    amendments: 1,
    contact: { name: "Terrence Boyd", role: "Contracting Officer" },
    summary: [
      sent("GSA seeks daily janitorial services for a 12-story federal building totaling 410,000 square feet, base year plus four options.", 1),
      sent("The acquisition is reserved for 8(a) program participants.", 2),
      sent("Evaluation is best value with past performance weighted above price.", 3),
    ],
    sources: [
      src(1, "Sec. C", 8, "47PF0027R0009.pdf", "The Contractor shall provide all supervision, labor, supplies, and equipment for daily janitorial services at 819 Taylor Street, Fort Worth, Texas."),
      src(2, "Sec. K", 41, "47PF0027R0009.pdf", "This acquisition is set aside for participants in the SBA 8(a) Business Development program."),
      src(3, "Sec. M", 47, "47PF0027R0009.pdf", "Past performance is significantly more important than price."),
    ],
    requirements: [
      req("r1", "K.2", "Active SBA 8(a) program participation", true, 2, "Gap", null),
      req("r2", "C.3", "Green Seal certified cleaning products", true, 1, "Unreviewed", null),
      req("r3", "L.4", "Three janitorial references of 200,000 sq ft or more", true, 3, "Gap", null),
      req("r4", "H.6", "Employees must pass GSA suitability determinations", true, 1, "Unreviewed", null),
      req("r5", "L.8", "Staffing plan with supervisor ratio 1:15", true, 3, "Unreviewed", null),
    ],
    reasons: [
      why(18, "Place of performance is in a state you selected", 1),
      why(12, "Value is within your usual range"),
      why(8, "Federal civilian is a buyer type you selected"),
      why(-22, "Reserved for 8(a) participants; your profile does not list 8(a)", 2),
      why(-5, "Facility services is outside your listed NAICS codes"),
    ],
    keyDates: [
      { label: "Site tour", date: "2026-12-15" },
      { label: "Questions due", date: "2026-12-18" },
      { label: "Proposals due", date: "2027-01-08" },
    ],
  },
  {
    id: "itb-27-014",
    rank: 6,
    agency: "University of Oklahoma",
    agencyShort: "Univ. of Oklahoma",
    buyerLevel: "University",
    title: "Parking structure repair, Lot 19",
    solicitationId: "ITB 27-014",
    dueDate: "2026-12-22",
    dueTime: "3:00 PM CT",
    postedDate: "2026-11-23",
    value: 1_200_000,
    naics: "236220",
    naicsTitle: "Commercial and institutional building construction",
    setAside: "None",
    setAsideCode: null,
    place: "Norman, OK",
    state: "OK",
    score: 68,
    status: "Watching",
    owner: "JT",
    amendments: 0,
    contact: { name: "Gordon Teague", role: "Purchasing Officer" },
    summary: [
      sent("The university seeks concrete repair and traffic-membrane replacement on levels 2 through 5 of the Lot 19 parking structure.", 1),
      sent("Award is to the lowest responsive bidder with a bid bond of 5 percent.", 2),
      sent("Substantial completion is required by Jan 15, 2027, before the spring semester begins.", 3),
    ],
    sources: [
      src(1, "Sec. 01 10 00", 3, "ITB 27-014.pdf", "Remove delaminated concrete, install patch repairs, and apply a pedestrian-grade traffic membrane over 118,000 square feet of deck."),
      src(2, "Sec. 3", 5, "ITB 27-014.pdf", "A bid bond of five percent (5%) of the bid amount shall accompany each bid."),
      src(3, "Sec. 01 11 00", 4, "ITB 27-014.pdf", "Substantial completion required by January 15, 2027. Liquidated damages are $2,500 per calendar day."),
    ],
    requirements: [
      req("r1", "3", "Bid bond of 5% of bid amount", true, 2, "Met", "DK"),
      req("r2", "01 11 00", "Substantial completion by Jan 15, 2027", true, 3, "Gap", "JT"),
      req("r3", "01 10 00", "118,000 sq ft traffic membrane applied by certified applicator", true, 1, "Partial", "JT"),
      req("r4", "4", "Oklahoma contractor license on bid envelope", true, 2, "Met", "RM"),
      req("r5", "5", "Non-collusion and E-Verify affidavits", true, 2, "Met", "DK"),
    ],
    reasons: [
      why(22, "NAICS 236220 is your primary code"),
      why(18, "Place of performance is in a state you selected"),
      why(10, "Value is within your usual $1M to $6M range"),
      why(-12, "Completion 24 days after award, with winter cure limits", 3),
      why(-10, "Low-bid award limits margin"),
    ],
    keyDates: [
      { label: "Mandatory pre-bid", date: "2026-12-10" },
      { label: "Bids due", date: "2026-12-22" },
      { label: "Substantial completion", date: "2027-01-15" },
    ],
  },
  {
    id: "80jsc027r0003",
    rank: 7,
    agency: "NASA Johnson Space Center",
    agencyShort: "NASA JSC",
    buyerLevel: "Federal civilian",
    title: "Facility security guard services",
    solicitationId: "80JSC027R0003",
    dueDate: "2027-02-03",
    dueTime: "4:30 PM CT",
    postedDate: "2026-12-01",
    value: 12_600_000,
    naics: "561612",
    naicsTitle: "Security guards and patrol services",
    setAside: "Small business",
    setAsideCode: "SB",
    place: "Houston, TX",
    state: "TX",
    score: 62,
    status: "Watching",
    owner: null,
    amendments: 0,
    contact: { name: "Alicia Fontenot", role: "Contracting Officer" },
    summary: [
      sent("NASA seeks armed and unarmed guard services at Johnson Space Center and Ellington Field, 24 hours a day, with a five-year ordering period.", 1),
      sent("Guards must hold Texas DPS licenses and meet NASA suitability requirements.", 2),
      sent("Evaluation weighs mission suitability, past performance, and price.", 3),
    ],
    sources: [
      src(1, "Sec. C.2", 11, "80JSC027R0003.pdf", "The Contractor shall provide approximately 96 full-time-equivalent guards across eleven posts, 24 hours per day, 365 days per year."),
      src(2, "Sec. H.5", 29, "80JSC027R0003.pdf", "All armed personnel shall hold a current Texas DPS Level III commission and meet NASA Procedural Requirements 1600.1."),
      src(3, "Sec. M.2", 52, "80JSC027R0003.pdf", "Mission Suitability (600 points), Past Performance (adjectival), Price (evaluated for reasonableness and realism)."),
    ],
    requirements: [
      req("r1", "H.5", "Texas DPS Level III commissions for armed guards", true, 2, "Gap", null),
      req("r2", "C.2", "96 FTE guard staffing across eleven posts", true, 1, "Gap", null),
      req("r3", "L.6", "Three guard contracts of 50 FTE or more", true, 3, "Gap", null),
      req("r4", "H.8", "Facility clearance (Secret) for the company", true, 2, "Unreviewed", null),
      req("r5", "M.2", "Phase-in plan within 60 days of award", true, 3, "Unreviewed", null),
    ],
    reasons: [
      why(20, "Place of performance is in a state you selected"),
      why(14, "You hold small business eligibility"),
      why(8, "Federal civilian is a buyer type you selected"),
      why(-18, "Guard services is outside your listed NAICS codes"),
      why(-10, "Requires a facility clearance; your profile lists none", 2),
    ],
    keyDates: [
      { label: "Industry day", date: "2026-12-16" },
      { label: "Questions due", date: "2027-01-08" },
      { label: "Proposals due", date: "2027-02-03" },
    ],
  },
  {
    id: "rfb-2000003417",
    rank: 8,
    agency: "Los Angeles Unified School District",
    agencyShort: "LAUSD",
    buyerLevel: "K-12 district",
    title: "Modular classroom installation, Phase 4",
    solicitationId: "RFB 2000003417",
    dueDate: "2027-01-29",
    dueTime: "2:00 PM PT",
    postedDate: "2026-12-02",
    value: 9_700_000,
    naics: "236220",
    naicsTitle: "Commercial and institutional building construction",
    setAside: "None",
    setAsideCode: null,
    place: "Los Angeles, CA",
    state: "CA",
    score: 58,
    status: "Watching",
    owner: "JT",
    amendments: 0,
    contact: { name: "Hector Alvarado", role: "Procurement Analyst" },
    summary: [
      sent("LAUSD seeks installation of 46 owner-furnished modular classrooms at eleven campuses over 14 months.", 1),
      sent("Bidders must hold a California Class B license and register with the district's prequalification program.", 2),
      sent("Award is to the lowest responsible bidder; a 5 percent bid bond is required.", 3),
    ],
    sources: [
      src(1, "Sec. 01 10 00", 14, "RFB 2000003417.pdf", "Install forty-six (46) owner-furnished modular classroom buildings, including foundations, utility connections, and site restoration."),
      src(2, "Sec. 3.1", 6, "RFB 2000003417.pdf", "Bidders shall be prequalified by the District's Office of Facilities Contracts and hold a valid California Class B license."),
      src(3, "Sec. 4", 8, "RFB 2000003417.pdf", "Award will be made to the lowest responsible and responsive bidder. A bid bond of five percent (5%) is required."),
    ],
    requirements: [
      req("r1", "3.1", "District prequalification approved before bid date", true, 2, "Gap", "JT"),
      req("r2", "3.1", "California Class B general building license", true, 2, "Gap", null),
      req("r3", "4", "Bid bond of 5%", true, 3, "Met", "DK"),
      req("r4", "01 10 00", "Install 46 modular classrooms across eleven campuses", true, 1, "Partial", "JT"),
      req("r5", "7.2", "Small business enterprise participation goal of 25%", false, 3, "Unreviewed", null),
    ],
    reasons: [
      why(22, "NAICS 236220 is your primary code"),
      why(10, "K-12 district is a buyer type you selected"),
      why(-18, "Place of performance is outside your selected states"),
      why(-8, "Requires California license and prequalification", 2),
      why(-6, "Value is above your usual $1M to $6M range"),
    ],
    keyDates: [
      { label: "Prequalification deadline", date: "2027-01-08" },
      { label: "Mandatory pre-bid", date: "2027-01-12" },
      { label: "Bids due", date: "2027-01-29" },
    ],
  },
  {
    id: "70rcsa27r00000008",
    rank: 9,
    agency: "Dept. of Homeland Security, CISA",
    agencyShort: "DHS CISA",
    buyerLevel: "Federal civilian",
    title: "Zero trust architecture assessment",
    solicitationId: "70RCSA27R00000008",
    dueDate: "2027-01-12",
    dueTime: "3:00 PM ET",
    postedDate: "2026-11-20",
    value: 5_500_000,
    naics: "541519",
    naicsTitle: "Other computer related services",
    setAside: "WOSB",
    setAsideCode: "WOSB",
    place: "Arlington, VA",
    state: "VA",
    score: 49,
    status: "Watching",
    owner: null,
    amendments: 2,
    contact: { name: "Naomi Sandoval", role: "Contracting Officer" },
    summary: [
      sent("CISA seeks assessment of zero trust maturity across 14 civilian agencies against the agency maturity model v2.", 1),
      sent("The work is reserved for women-owned small businesses.", 2),
      sent("Key personnel must hold CISSP and an active Public Trust determination.", 3),
    ],
    sources: [
      src(1, "Sec. C.3", 10, "70RCSA27R00000008.pdf", "The Contractor shall assess zero trust maturity for up to fourteen (14) Federal Civilian Executive Branch agencies using the CISA Zero Trust Maturity Model Version 2."),
      src(2, "Sec. K.1", 33, "70RCSA27R00000008.pdf", "This requirement is set aside for economically disadvantaged women-owned small business concerns."),
      src(3, "Sec. H.4", 24, "70RCSA27R00000008.pdf", "Key personnel shall hold an active CISSP and a favorably adjudicated Public Trust determination."),
    ],
    requirements: [
      req("r1", "K.1", "EDWOSB or WOSB certification in SBA repository", true, 2, "Met", "RM"),
      req("r2", "H.4", "CISSP and Public Trust for key personnel", true, 3, "Partial", "DK"),
      req("r3", "C.3", "Assessment methodology aligned to ZTMM v2", true, 1, "Met", "DK"),
      req("r4", "L.5", "Three federal cybersecurity assessments in 3 years", true, 1, "Partial", "RM"),
      req("r5", "L.9", "Section 508 conformance of deliverables", false, 1, "Met", "JT"),
    ],
    reasons: [
      why(14, "You hold WOSB eligibility", 2),
      why(8, "Federal civilian is a buyer type you selected"),
      why(-20, "Place of performance is outside your selected states"),
      why(-14, "Cybersecurity assessment is outside your listed NAICS codes"),
      why(-6, "Key personnel clearance requirement", 3),
    ],
    keyDates: [
      { label: "Questions due", date: "2026-12-17" },
      { label: "Proposals due", date: "2027-01-12" },
      { label: "Anticipated award", date: "2027-03-15" },
    ],
  },
  {
    id: "rfp-sca-27-00331",
    rank: 10,
    agency: "NYC School Construction Authority",
    agencyShort: "NYC SCA",
    buyerLevel: "K-12 district",
    title: "Boiler plant conversion, PS 134 Queens",
    solicitationId: "RFP SCA-27-00331",
    dueDate: "2027-02-11",
    dueTime: "11:00 AM ET",
    postedDate: "2026-12-03",
    value: 6_300_000,
    naics: "238220",
    naicsTitle: "Plumbing, heating, and air-conditioning contractors",
    setAside: "MWBE goal 30%",
    setAsideCode: "MWBE",
    place: "Queens, NY",
    state: "NY",
    score: 44,
    status: "No-bid",
    owner: "JT",
    amendments: 0,
    contact: { name: "Lorraine Chu", role: "Contract Administrator" },
    summary: [
      sent("The SCA seeks conversion of an oil-fired boiler plant to natural gas at PS 134, including new burners, piping, and controls.", 1),
      sent("A 30 percent MWBE participation goal applies to the contract value.", 2),
      sent("Bidders must be prequalified with the SCA at the required capacity rating.", 3),
    ],
    sources: [
      src(1, "Sec. 2", 7, "SCA-27-00331.pdf", "Convert existing No. 6 oil-fired boiler plant to dual-fuel natural gas, including burners, gas train, and building automation integration."),
      src(2, "Sec. 9", 31, "SCA-27-00331.pdf", "The Contractor shall achieve a minimum of thirty percent (30%) participation by certified M/WBE firms."),
      src(3, "Sec. 4", 12, "SCA-27-00331.pdf", "Only contractors prequalified with the Authority at a capacity rating of $6,000,000 or greater may submit."),
    ],
    requirements: [
      req("r1", "4", "SCA prequalification at $6M capacity", true, 3, "Gap", null),
      req("r2", "9", "30% certified MWBE participation", true, 2, "Gap", null),
      req("r3", "2", "Dual-fuel conversion with BAS integration", true, 1, "Partial", "JT"),
      req("r4", "11", "NYC DOB licensed master plumber and oil burner installer", true, 1, "Gap", null),
      req("r5", "14", "Prevailing wage reporting through LCP Tracker", true, 2, "Unreviewed", null),
    ],
    reasons: [
      why(16, "NAICS 238220 is on your capability list"),
      why(8, "K-12 district is a buyer type you selected"),
      why(-24, "Place of performance is outside your selected states"),
      why(-14, "Requires SCA prequalification at $6M capacity", 3),
      why(-8, "30% MWBE goal needs new subcontractors", 2),
    ],
    keyDates: [
      { label: "Pre-bid meeting", date: "2027-01-14" },
      { label: "Questions due", date: "2027-01-28" },
      { label: "Proposals due", date: "2027-02-11" },
    ],
  },
  {
    id: "fa301627r0017",
    rank: 11,
    agency: "U.S. Air Force, 502d Contracting Sq.",
    agencyShort: "USAF 502d CONS",
    buyerLevel: "DoD",
    title: "Runway lighting replacement, Lackland AFB",
    solicitationId: "FA301627R0017",
    dueDate: "2027-02-17",
    dueTime: "1:00 PM CT",
    postedDate: "2026-12-04",
    value: 18_900_000,
    naics: "237310",
    naicsTitle: "Highway, street, and bridge construction",
    setAside: "None",
    setAsideCode: null,
    place: "San Antonio, TX",
    state: "TX",
    score: 31,
    status: "No-bid",
    owner: "DK",
    amendments: 0,
    contact: { name: "Capt. Wesley Ames", role: "Contracting Officer" },
    summary: [
      sent("The Air Force seeks replacement of airfield lighting, cabling, and regulators on Runway 15/33 and associated taxiways.", 1),
      sent("Single-project bonding capacity of $20 million is required.", 2),
      sent("Work must keep the runway operational with no more than 72 consecutive hours of closure.", 3),
    ],
    sources: [
      src(1, "Sec. 01 11 00", 9, "FA301627R0017.pdf", "Replace edge, threshold, and centerline lighting and associated constant-current regulators on Runway 15/33 and Taxiways A through D."),
      src(2, "Sec. L.7", 37, "FA301627R0017.pdf", "The offeror shall provide evidence of single-project bonding capacity of not less than $20,000,000."),
      src(3, "Sec. 01 14 00", 12, "FA301627R0017.pdf", "The Contractor shall not close the runway for more than seventy-two (72) consecutive hours."),
    ],
    requirements: [
      req("r1", "L.7", "Single-project bonding capacity of $20M", true, 2, "Gap", null),
      req("r2", "L.4", "Three FAA L-8xx airfield lighting projects in 5 years", true, 1, "Gap", null),
      req("r3", "01 14 00", "Runway closures of 72 hours or less", true, 3, "Unreviewed", null),
      req("r4", "H.2", "FAA-certified electricians on crew", true, 1, "Unreviewed", null),
      req("r5", "L.9", "Phasing plan with airfield operations coordination", true, 3, "Unreviewed", null),
    ],
    reasons: [
      why(18, "Place of performance is in a state you selected"),
      why(8, "DoD is a buyer type you selected"),
      why(-22, "Value is more than 3x your usual range"),
      why(-16, "Requires $20M bonding capacity", 2),
      why(-10, "Airfield lighting experience is not on your capability list", 1),
    ],
    keyDates: [
      { label: "Site visit", date: "2027-01-13" },
      { label: "Questions due", date: "2027-01-27" },
      { label: "Proposals due", date: "2027-02-17" },
    ],
  },
  {
    id: "rfp-27-0206-net",
    rank: 12,
    agency: "Univ. of Illinois System",
    agencyShort: "Univ. of Illinois",
    buyerLevel: "University",
    title: "Campus network switch refresh, 14 buildings",
    solicitationId: "RFP 27-0206-NET",
    dueDate: "2026-12-16",
    dueTime: "2:00 PM CT",
    postedDate: "2026-11-09",
    value: 740_000,
    naics: "334210",
    naicsTitle: "Telephone apparatus manufacturing",
    setAside: "None",
    setAsideCode: null,
    place: "Urbana, IL",
    state: "IL",
    score: 22,
    status: "No-bid",
    owner: null,
    amendments: 3,
    contact: { name: "Bethany Cole", role: "Senior Buyer" },
    summary: [
      sent("The university seeks supply and installation of 212 access-layer switches across 14 academic buildings.", 1),
      sent("Vendors must be an authorized reseller of the selected switch manufacturer.", 2),
      sent("Award is based on total cost of ownership over five years.", 3),
    ],
    sources: [
      src(1, "Sec. 2.2", 6, "RFP 27-0206-NET.pdf", "Supply, configure, and install two hundred twelve (212) PoE+ access switches and decommission existing equipment in fourteen buildings."),
      src(2, "Sec. 4.1", 11, "RFP 27-0206-NET.pdf", "Respondent shall be an authorized partner at the Gold level or higher with the proposed manufacturer."),
      src(3, "Sec. 7", 15, "RFP 27-0206-NET.pdf", "Proposals are evaluated on five-year total cost of ownership including support and licensing."),
    ],
    requirements: [
      req("r1", "4.1", "Manufacturer Gold-level reseller authorization", true, 2, "Gap", null),
      req("r2", "2.2", "Install 212 PoE+ switches in 14 buildings", true, 1, "Gap", null),
      req("r3", "5.3", "Illinois Business Enterprise Program participation plan", false, 3, "Unreviewed", null),
      req("r4", "7", "Five-year total cost of ownership model", true, 3, "Unreviewed", null),
      req("r5", "8.2", "Certificate of insurance at $2M aggregate", true, 2, "Unreviewed", null),
    ],
    reasons: [
      why(8, "University is a buyer type you selected"),
      why(6, "Value is below your usual range but accepted"),
      why(-24, "Place of performance is outside your selected states"),
      why(-14, "Network equipment is outside your listed NAICS codes"),
      why(-6, "Due in 10 days with 3 amendments issued"),
    ],
    keyDates: [
      { label: "Questions due", date: "2026-12-09" },
      { label: "Proposals due", date: "2026-12-16" },
      { label: "Anticipated award", date: "2027-01-20" },
    ],
  },
];

export function getOpportunity(idOrSolicitation: string): Opportunity | undefined {
  return OPPORTUNITIES.find((o) => o.id === idOrSolicitation || o.solicitationId === idOrSolicitation);
}

/** Band for a winnability score. */
export function scoreBand(score: number): "Strong" | "Fair" | "Weak" | "Unlikely" {
  if (score >= 75) return "Strong";
  if (score >= 50) return "Fair";
  if (score >= 25) return "Weak";
  return "Unlikely";
}

/* --------------------------------------------------------------- pipeline */

function card(id: string, note?: string): PipelineCard {
  const o = OPPORTUNITIES.find((x) => x.id === id)!;
  return {
    id: `card-${o.id}`,
    opportunityId: o.id,
    title: o.title,
    agency: o.agencyShort,
    dueDate: o.dueDate,
    value: o.value,
    score: o.score,
    owner: o.owner,
    note,
  };
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "watching",
    label: "Watching",
    count: 6,
    totalValue: 33_900_000,
    cards: [card("rfp-26-0418"), card("tea-rfo-2027-009"), card("rfb-2000003417")],
  },
  {
    id: "bid",
    label: "Bid",
    count: 4,
    totalValue: 8_565_000,
    cards: [card("w912dq-27-r-0041"), card("36c25727q0112"), card("47pf0027r0009")],
  },
  {
    id: "no-bid",
    label: "No-bid",
    count: 3,
    totalValue: 25_940_000,
    cards: [card("fa301627r0017", "Exceeds bonding capacity"), card("rfp-sca-27-00331", "Missing license or certification")],
  },
  {
    id: "submitted",
    label: "Submitted",
    count: 2,
    totalValue: 3_100_000,
    cards: [
      {
        id: "card-sub-1",
        opportunityId: null,
        title: "Bridge deck sealing, US-69 corridor",
        agency: "Oklahoma Dept. of Transportation",
        dueDate: "2026-11-24",
        value: 2_200_000,
        score: 72,
        owner: "RM",
        note: "Submitted Nov 24. Award decision expected Jan.",
      },
      {
        id: "card-sub-2",
        opportunityId: null,
        title: "Cafeteria equipment replacement, four sites",
        agency: "Tulsa Public Schools",
        dueDate: "2026-12-01",
        value: 900_000,
        score: 64,
        owner: "DK",
      },
    ],
  },
  {
    id: "won",
    label: "Won",
    count: 1,
    totalValue: 1_400_000,
    cards: [
      {
        id: "card-won-1",
        opportunityId: null,
        title: "Gymnasium HVAC replacement",
        agency: "Norman Public Schools",
        dueDate: null,
        value: 1_400_000,
        score: null,
        owner: "JT",
        note: "Awarded Nov 18, 2026",
      },
    ],
  },
];

/** Headline for the pipeline page. Matches DEALS in components/pipeline/data.ts (weighted $7.38M; 10 open in Watch and Bid). */
export const PIPELINE_SUMMARY = { weighted: 7_400_000, active: 10 };

/* ---------------------------------------------------------- alerts / saved */

export const SAVED_SEARCHES: SavedSearch[] = [
  { id: "ss-1", name: "Texas schools, under $5M", criteria: "NAICS 236220 +2; TX; value under $5M", frequency: "Daily", lastRun: "7:00 AM", enabled: true, newMatches: 3 },
  { id: "ss-2", name: "Fed civil, SB, 8(a)", criteria: "8 NAICS; set-aside SB, 8(a)", frequency: "Instant", lastRun: "Dec 5", enabled: true, newMatches: 1 },
  { id: "ss-3", name: "Oklahoma higher ed", criteria: "NAICS 236220, 238220; OK; universities", frequency: "Weekly", lastRun: "Dec 1", enabled: true, newMatches: 0 },
  { id: "ss-4", name: "Army Corps civil works", criteria: "NAICS 237990; USACE districts; SB", frequency: "Instant", lastRun: "Dec 6", enabled: true, newMatches: 2 },
  { id: "ss-5", name: "SDVOSB facilities, South Central", criteria: "SDVOSB; TX, OK, LA, NM; NAICS 238220", frequency: "Daily", lastRun: "7:00 AM", enabled: false, newMatches: 0 },
  { id: "ss-6", name: "Large DoD construction", criteria: "DoD; value over $10M; NAICS 237310", frequency: "Weekly", lastRun: "Nov 29", enabled: false, newMatches: 0 },
];

export const ALERT_EVENTS: AlertEvent[] = [
  { id: "ev-1", kind: "Amendment issued", text: "Amendment 2 moved the due date and raised the bid bond on W912DQ-27-R-0041", opportunityId: "w912dq-27-r-0041", at: "2026-12-06T07:42:00-05:00", unread: true },
  { id: "ev-2", kind: "New match", text: "New match scored 83: HVAC controls upgrade, Temple VA Medical Center", opportunityId: "36c25727q0112", at: "2026-12-06T07:00:00-05:00", unread: true },
  { id: "ev-3", kind: "Due soon", text: "Campus network switch refresh at Univ. of Illinois is due in 10 days", opportunityId: "rfp-27-0206-net", at: "2026-12-06T07:00:00-05:00", unread: false },
  { id: "ev-4", kind: "Q&A posted", text: "Six questions answered on RFP 26-0418", opportunityId: "rfp-26-0418", at: "2026-12-05T16:20:00-05:00", unread: false },
  { id: "ev-5", kind: "Amendment issued", text: "Amendment 1 extended the site visit date on 36C25727Q0112", opportunityId: "36c25727q0112", at: "2026-12-04T11:05:00-05:00", unread: false },
];

/* ---------------------------------------------------- geography / capability */

export const US_REGIONS: UsRegion[] = [
  "Northeast",
  "Mid-Atlantic",
  "Southeast",
  "Midwest",
  "Southwest",
  "Plains",
  "Mountain",
  "West",
  "Pacific",
];

export const US_STATES: UsState[] = [
  { code: "AL", name: "Alabama", region: "Southeast" },
  { code: "AK", name: "Alaska", region: "Pacific" },
  { code: "AZ", name: "Arizona", region: "Southwest" },
  { code: "AR", name: "Arkansas", region: "Southeast" },
  { code: "CA", name: "California", region: "West" },
  { code: "CO", name: "Colorado", region: "Mountain" },
  { code: "CT", name: "Connecticut", region: "Northeast" },
  { code: "DE", name: "Delaware", region: "Mid-Atlantic" },
  { code: "FL", name: "Florida", region: "Southeast" },
  { code: "GA", name: "Georgia", region: "Southeast" },
  { code: "HI", name: "Hawaii", region: "Pacific" },
  { code: "ID", name: "Idaho", region: "Mountain" },
  { code: "IL", name: "Illinois", region: "Midwest" },
  { code: "IN", name: "Indiana", region: "Midwest" },
  { code: "IA", name: "Iowa", region: "Plains" },
  { code: "KS", name: "Kansas", region: "Plains" },
  { code: "KY", name: "Kentucky", region: "Southeast" },
  { code: "LA", name: "Louisiana", region: "Southwest" },
  { code: "ME", name: "Maine", region: "Northeast" },
  { code: "MD", name: "Maryland", region: "Mid-Atlantic" },
  { code: "MA", name: "Massachusetts", region: "Northeast" },
  { code: "MI", name: "Michigan", region: "Midwest" },
  { code: "MN", name: "Minnesota", region: "Midwest" },
  { code: "MS", name: "Mississippi", region: "Southeast" },
  { code: "MO", name: "Missouri", region: "Plains" },
  { code: "MT", name: "Montana", region: "Mountain" },
  { code: "NE", name: "Nebraska", region: "Plains" },
  { code: "NV", name: "Nevada", region: "West" },
  { code: "NH", name: "New Hampshire", region: "Northeast" },
  { code: "NJ", name: "New Jersey", region: "Mid-Atlantic" },
  { code: "NM", name: "New Mexico", region: "Southwest" },
  { code: "NY", name: "New York", region: "Northeast" },
  { code: "NC", name: "North Carolina", region: "Southeast" },
  { code: "ND", name: "North Dakota", region: "Plains" },
  { code: "OH", name: "Ohio", region: "Midwest" },
  { code: "OK", name: "Oklahoma", region: "Southwest" },
  { code: "OR", name: "Oregon", region: "West" },
  { code: "PA", name: "Pennsylvania", region: "Mid-Atlantic" },
  { code: "RI", name: "Rhode Island", region: "Northeast" },
  { code: "SC", name: "South Carolina", region: "Southeast" },
  { code: "SD", name: "South Dakota", region: "Plains" },
  { code: "TN", name: "Tennessee", region: "Southeast" },
  { code: "TX", name: "Texas", region: "Southwest" },
  { code: "UT", name: "Utah", region: "Mountain" },
  { code: "VT", name: "Vermont", region: "Northeast" },
  { code: "VA", name: "Virginia", region: "Mid-Atlantic" },
  { code: "WA", name: "Washington", region: "West" },
  { code: "WV", name: "West Virginia", region: "Mid-Atlantic" },
  { code: "WI", name: "Wisconsin", region: "Midwest" },
  { code: "WY", name: "Wyoming", region: "Mountain" },
];

/** Illustrative count used by the signup "live count" line: open solicitations per selected state. */
export function openSolicitationsForStates(stateCount: number): number {
  return stateCount * 321;
}

export const TRAVEL_RADIUS_OPTIONS = [
  { value: "50", label: "50 miles" },
  { value: "100", label: "100 miles" },
  { value: "250", label: "250 miles" },
  { value: "500", label: "500 miles" },
  { value: "any", label: "Anywhere in the selected states" },
];

export const CUSTOMER_TYPES: CustomerType[] = [
  { id: "Federal civilian", label: "Federal civilian", examples: "GSA, VA, Department of the Interior" },
  { id: "DoD", label: "DoD", examples: "Army Corps of Engineers, Air Force, Navy NAVFAC" },
  { id: "State agency", label: "State agencies", examples: "Texas Education Agency, Oklahoma DOT" },
  { id: "K-12 district", label: "K-12 districts", examples: "Fort Worth ISD, Tulsa Public Schools" },
  { id: "University", label: "Universities", examples: "University of Oklahoma, Texas A&M System" },
  { id: "Municipal", label: "Municipal", examples: "City of Tulsa, Harris County" },
  { id: "Transit", label: "Transit", examples: "DART, Capital Metro" },
];

export const NAICS_OPTIONS: NaicsOption[] = [
  { code: "236220", title: "Commercial and institutional building construction" },
  { code: "237310", title: "Highway, street, and bridge construction" },
  { code: "237990", title: "Other heavy and civil engineering construction" },
  { code: "238110", title: "Poured concrete foundation and structure contractors" },
  { code: "238160", title: "Roofing contractors" },
  { code: "238210", title: "Electrical contractors and other wiring installation" },
  { code: "238220", title: "Plumbing, heating, and air-conditioning contractors" },
  { code: "238910", title: "Site preparation contractors" },
  { code: "541330", title: "Engineering services" },
  { code: "541512", title: "Computer systems design services" },
  { code: "541519", title: "Other computer related services" },
  { code: "541611", title: "Administrative management and general management consulting" },
  { code: "561612", title: "Security guards and patrol services" },
  { code: "561720", title: "Janitorial services" },
  { code: "561730", title: "Landscaping services" },
  { code: "562910", title: "Remediation services" },
  { code: "811310", title: "Commercial and industrial machinery repair" },
  { code: "334210", title: "Telephone apparatus manufacturing" },
];

export const CERTIFICATIONS: { code: SetAsideCode; label: string; description: string }[] = [
  { code: "SB", label: "Small business (SB)", description: "Under the SBA size standard for your NAICS code" },
  { code: "8(a)", label: "8(a) Business Development", description: "SBA program participant" },
  { code: "HUBZone", label: "HUBZone", description: "Principal office in a Historically Underutilized Business Zone" },
  { code: "SDVOSB", label: "Service-disabled veteran-owned (SDVOSB)", description: "Verified in VetCert" },
  { code: "WOSB", label: "Women-owned small business (WOSB)", description: "Certified in the SBA repository" },
];

export const CAPABILITY_TAGS: string[] = [
  "HVAC controls",
  "Roofing",
  "Concrete repair",
  "Civil works",
  "Levee and flood control",
  "Electrical",
  "Mechanical",
  "Design-build",
  "Modular buildings",
  "Healthcare facilities",
  "K-12 construction",
  "Higher education facilities",
  "Parking structures",
  "Site work",
  "Energy retrofits",
  "Building automation",
];

export const PAST_PERFORMANCE_OPTIONS = [
  { value: "0", label: "None yet" },
  { value: "1-2", label: "1 to 2 projects" },
  { value: "3-5", label: "3 to 5 projects" },
  { value: "6-10", label: "6 to 10 projects" },
  { value: "10+", label: "More than 10 projects" },
];

export const SET_ASIDE_FILTERS: SetAsideCode[] = ["SB", "8(a)", "HUBZone", "SDVOSB", "WOSB"];

export const AGENCY_TYPE_OPTIONS = [
  { value: "federal", label: "Federal" },
  { value: "state", label: "State agency" },
  { value: "k12", label: "K-12 district" },
  { value: "university", label: "University" },
  { value: "municipal", label: "Municipal" },
];

export const DUE_DATE_OPTIONS = [
  { value: "7", label: "Next 7 days" },
  { value: "30", label: "Next 30 days" },
  { value: "60", label: "Next 60 days" },
  { value: "any", label: "Any time" },
];

/* ----------------------------------------------------------- company profile */

export const COMPANY_PROFILE: CompanyProfile = {
  name: "Delmar Mechanical",
  city: "Tulsa",
  state: "OK",
  uei: "K7QNR4M2TD91",
  cage: "8XK42",
  website: "delmarmechanical.example",
  employees: 64,
  states: ["TX", "OK", "LA", "NM"],
  travelRadiusMiles: 250,
  buyerTypes: ["Federal civilian", "DoD", "K-12 district", "University"],
  naics: [
    { code: "237990", title: "Other heavy and civil engineering construction", primary: true },
    { code: "238220", title: "Plumbing, heating, and air-conditioning contractors" },
    { code: "236220", title: "Commercial and institutional building construction" },
    { code: "238210", title: "Electrical contractors and other wiring installation" },
    { code: "238160", title: "Roofing contractors" },
    { code: "541512", title: "Computer systems design services" },
  ],
  certifications: ["SB", "SDVOSB", "WOSB"],
  contractMin: 1_000_000,
  contractMax: 6_000_000,
  pastPerformanceCount: 2,
  capabilityStatement:
    "Delmar Mechanical is a 64-person mechanical and civil contractor in Tulsa, Oklahoma. We replace HVAC plants and controls, rehabilitate water-control structures, and build school and university facilities across Texas, Oklahoma, Louisiana, and New Mexico.",
  team: [
    { initials: "RM", name: "Rosa Martinez", role: "Capture lead", email: "rmartinez@delmarmechanical.example" },
    { initials: "JT", name: "James Tran", role: "Estimator", email: "jtran@delmarmechanical.example" },
    { initials: "DK", name: "Dana Kowalski", role: "Contracts manager", email: "dkowalski@delmarmechanical.example" },
  ],
};

/* ------------------------------------------------------------------ marketing */

export const LANDING_FACTS = [
  { value: "11,214", label: "active solicitations" },
  { value: "$38.6B", label: "open value" },
  { value: "23 days", label: "median to due date" },
  { value: "15 min", label: "update interval" },
];

export const DATA_SOURCES = [
  "SAM.gov",
  "State procurement portals",
  "School district bid boards",
  "University purchasing sites",
  "Municipal and transit boards",
];

export const PROCESS_STEPS = [
  { name: "Collected", text: "Every 15 minutes Tender pulls new and amended solicitations from SAM.gov and 11,000 state, district, and municipal portals." },
  { name: "Read", text: "Each document is read end to end. Requirements, dates, bonding, and evaluation weights are extracted with the page and clause they came from." },
  { name: "Scored", text: "Each solicitation is compared with your NAICS codes, states, certifications, size range, and past performance. Every point has a stated reason." },
  { name: "Tracked", text: "Watch what fits, move it through Bid and Submitted, and get an alert when an amendment changes a date or a requirement." },
];

export const QUOTES: Quote[] = [
  {
    text: "I used to start Monday by opening eleven portals. Now I open one table and sort by due date.",
    name: "Priya Raman",
    role: "Proposal Manager",
    firm: "Delmar Mechanical",
    place: "Tulsa, OK",
  },
  {
    text: "The score told me why we would lose before I spent a week on the proposal. It was right about the bonding.",
    name: "Marcus Lindqvist",
    role: "Director of Business Development",
    firm: "Red River Civil",
    place: "Shreveport, LA",
  },
  {
    text: "Amendments used to arrive as a PDF nobody read. Now I see which clause moved.",
    name: "Tamika Brooks",
    role: "Contracts Manager",
    firm: "Brazos Valley Builders",
    place: "Waco, TX",
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "scout",
    name: "Scout",
    monthly: 89,
    annualMonthly: 74,
    seats: "1",
    savedSearches: "5",
    winnability: "Top 25 per week",
    proposalWorkspace: "None",
    coverage: "10 states",
    support: "Email",
  },
  {
    id: "capture",
    name: "Capture",
    monthly: 249,
    annualMonthly: 208,
    seats: "5",
    savedSearches: "25",
    winnability: "All",
    proposalWorkspace: "3 active",
    coverage: "All states",
    support: "Email, 1 business day",
    recommended: true,
    note: "Most small firms start here",
  },
  {
    id: "team",
    name: "Team",
    monthly: 690,
    annualMonthly: 575,
    seats: "15",
    savedSearches: "Unlimited",
    winnability: "All, with custom weights",
    proposalWorkspace: "Unlimited",
    coverage: "All states",
    support: "Named contact",
  },
];

export const PRICING_FAQ: FaqItem[] = [
  { q: "Where do the solicitations come from?", a: "SAM.gov, plus state procurement portals, school district bid boards, university purchasing sites, and municipal and transit boards. The Data sources page in Settings lists every portal and when it last synced." },
  { q: "Can I export my pipeline?", a: "Yes. Export the pipeline or any opportunity table as CSV from the page toolbar. Capture and Team plans can also export a proposal as .docx." },
  { q: "How is the winnability score calculated?", a: "Each solicitation gains or loses points for NAICS fit, place of performance, contract size, certifications, past performance, and bonding. Every point is listed with the clause that caused it." },
  { q: "What happens when I cancel?", a: "Cancel from Settings. Your account stays readable until the end of the billing period, and you can export your pipeline and proposals at any time." },
  { q: "Does Tender submit anything for me?", a: "No. Tender never posts to SAM.gov or any portal on your behalf. You submit your own proposals." },
];
