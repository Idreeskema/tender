/** Local mock data for pre-bid projects: funded work found before an RFP is issued. */

export type Stage = "Funded" | "Design" | "Procurement planning" | "RFP drafting" | "Advertised soon";

export interface Source {
  doc: string;
  where: string;
  date: string;
  excerpt: string;
  url: string;
}

export interface Person {
  name: string;
  role: string;
  org: string;
  confidence: number;
  basis: string;
  sourceLabel: string;
  url: string;
}

export interface Change {
  date: string;
  text: string;
}

export interface PreBid {
  id: string;
  title: string;
  agency: string;
  state: string;
  amount: number;
  fundingSource: string;
  stage: Stage;
  naics: string;
  /** RFP window as months from Dec 2026 (0 = Dec 2026, 12 = Dec 2027). p10..p90 outer, p25..p75 core. */
  window: { p10: number; p25: number; p75: number; p90: number };
  windowLabel: string;
  inYourStates: boolean;
  source: Source;
  changes: Change[];
  people: Person[];
}

export const preBidProjects: PreBid[] = [
  {
    id: "pb1",
    title: "Roof and envelope replacement, Westside middle schools (4 campuses)",
    agency: "Arlington ISD",
    state: "TX",
    amount: 14_200_000,
    fundingSource: "2025 bond, Proposition B",
    stage: "Procurement planning",
    naics: "236220",
    window: { p10: 1.5, p25: 2.5, p75: 4, p90: 5.5 },
    windowLabel: "Feb to May 2027",
    inYourStates: true,
    source: {
      doc: "Board of Trustees minutes",
      where: "Item 9.2, page 6",
      date: "Nov 18, 2026",
      excerpt: "Staff will release a request for competitive sealed proposals for Westside roof and envelope work in the second quarter, with award targeted for the April meeting to allow summer construction.",
      url: "#",
    },
    changes: [
      { date: "Nov 18, 2026", text: "Release moved from first quarter to second quarter. Award targeted April." },
      { date: "Sep 9, 2026", text: "Scope grew from 3 campuses to 4. Amount raised from $10.9M to $14.2M." },
      { date: "May 2, 2026", text: "First appearance in the bond project list at $10.9M." },
    ],
    people: [
      { name: "Marcus Hale", role: "Executive Director, Facilities", org: "Arlington ISD", confidence: 92, basis: "Named as project lead in two agenda items", sourceLabel: "Board agenda, Nov 18, page 6", url: "#" },
      { name: "Teresa Boyd", role: "Purchasing Manager", org: "Arlington ISD", confidence: 81, basis: "Listed as contact on prior CSP notices", sourceLabel: "Purchasing page, archived Oct 2026", url: "#" },
    ],
  },
  {
    id: "pb2",
    title: "Wastewater treatment plant headworks rehabilitation",
    agency: "City of Norman",
    state: "OK",
    amount: 9_400_000,
    fundingSource: "State revolving fund loan plus utility rates",
    stage: "Design",
    naics: "237110",
    window: { p10: 3, p25: 4.5, p75: 7, p90: 9 },
    windowLabel: "Apr to Aug 2027",
    inYourStates: true,
    source: {
      doc: "City Council study session packet",
      where: "Capital plan FY27, page 41",
      date: "Oct 27, 2026",
      excerpt: "Headworks rehabilitation, design 60 percent complete. Construction bid anticipated spring 2027 pending DEQ review of the revised screening layout.",
      url: "#",
    },
    changes: [
      { date: "Oct 27, 2026", text: "Design reported 60 percent complete. Bid window set to spring 2027." },
      { date: "Jul 14, 2026", text: "Loan application approved. Amount set at $9.4M." },
    ],
    people: [
      { name: "Priya Anand, P.E.", role: "Utilities Engineer", org: "City of Norman", confidence: 88, basis: "Presented the capital item to council", sourceLabel: "Council minutes, Oct 27, page 3", url: "#" },
    ],
  },
  {
    id: "pb3",
    title: "Student information system replacement",
    agency: "Louisiana Department of Education",
    state: "LA",
    amount: 6_800_000,
    fundingSource: "FY27 state appropriation, Act 410",
    stage: "RFP drafting",
    naics: "541512",
    window: { p10: 0.5, p25: 1.5, p75: 3, p90: 4.5 },
    windowLabel: "Jan to Apr 2027",
    inYourStates: true,
    source: {
      doc: "BESE finance committee minutes",
      where: "Item 4, page 2",
      date: "Dec 2, 2026",
      excerpt: "The Department reported that the request for proposals for the statewide student information system is in legal review and is expected to be advertised within 60 to 90 days.",
      url: "#",
    },
    changes: [
      { date: "Dec 2, 2026", text: "RFP reported in legal review. Advertising expected within 60 to 90 days." },
      { date: "Aug 20, 2026", text: "Appropriation confirmed in final budget." },
    ],
    people: [
      { name: "Dana Whitfield", role: "Chief Information Officer", org: "Louisiana Department of Education", confidence: 76, basis: "Quoted in committee minutes; title from agency directory", sourceLabel: "Agency directory, Nov 2026", url: "#" },
      { name: "Unnamed procurement lead", role: "State procurement officer", org: "Office of State Procurement", confidence: 38, basis: "Role inferred from prior RFPs of this type", sourceLabel: "Prior RFP 2022-114 cover page", url: "#" },
    ],
  },
  {
    id: "pb4",
    title: "Detention center HVAC and controls replacement",
    agency: "Bernalillo County",
    state: "NM",
    amount: 4_900_000,
    fundingSource: "General obligation bond 2024, series 2",
    stage: "Funded",
    naics: "238220",
    window: { p10: 4, p25: 6, p75: 9.5, p90: 12 },
    windowLabel: "Jun to Oct 2027",
    inYourStates: true,
    source: {
      doc: "County Commission budget hearing transcript",
      where: "FY27 capital schedule, line 118",
      date: "Nov 4, 2026",
      excerpt: "Detention HVAC, $4.9 million, scoping consultant to be selected first quarter; construction procurement to follow design.",
      url: "#",
    },
    changes: [
      { date: "Nov 4, 2026", text: "Consultant selection added ahead of construction procurement." },
    ],
    people: [
      { name: "Carlos Medina", role: "Deputy Director, Public Works", org: "Bernalillo County", confidence: 69, basis: "Sponsor on three prior detention projects", sourceLabel: "Commission agenda archive", url: "#" },
    ],
  },
  {
    id: "pb5",
    title: "Campus network core and wireless refresh",
    agency: "University of North Texas System",
    state: "TX",
    amount: 7_300_000,
    fundingSource: "Tuition revenue bond plus auxiliary reserves",
    stage: "Advertised soon",
    naics: "334210",
    window: { p10: 0.25, p25: 0.75, p75: 1.75, p90: 3 },
    windowLabel: "Dec 2026 to Feb 2027",
    inYourStates: true,
    source: {
      doc: "Board of Regents finance committee packet",
      where: "Attachment C, page 14",
      date: "Nov 20, 2026",
      excerpt: "Authority is requested to issue a solicitation for the system-wide network core and wireless refresh not to exceed $7.3 million, with responses due in January.",
      url: "#",
    },
    changes: [
      { date: "Nov 20, 2026", text: "Regents asked to authorize the solicitation. Not-to-exceed set at $7.3M." },
      { date: "Aug 12, 2026", text: "Project moved from FY28 to FY27 capital plan." },
    ],
    people: [
      { name: "Elena Vasquez", role: "Chief Information Officer", org: "UNT System", confidence: 90, basis: "Presenter on the regents item", sourceLabel: "Regents packet, Nov 20, page 14", url: "#" },
    ],
  },
  {
    id: "pb6",
    title: "Elementary school modular classroom additions, Phase 2",
    agency: "Tulsa Public Schools",
    state: "OK",
    amount: 3_600_000,
    fundingSource: "2023 bond, building fund",
    stage: "Design",
    naics: "236220",
    window: { p10: 2, p25: 3, p75: 5, p90: 7 },
    windowLabel: "Mar to Jun 2027",
    inYourStates: true,
    source: {
      doc: "Board of Education work session notes",
      where: "Facilities update, page 3",
      date: "Oct 12, 2026",
      excerpt: "Phase 2 modular additions at five elementary sites are in schematic design. Bidding is planned to follow the spring enrollment count.",
      url: "#",
    },
    changes: [
      { date: "Oct 12, 2026", text: "Bidding tied to the spring enrollment count." },
    ],
    people: [
      { name: "Alan Rooney", role: "Chief Operations Officer", org: "Tulsa Public Schools", confidence: 58, basis: "Facilities reports to this role per org chart", sourceLabel: "District org chart, 2026", url: "#" },
    ],
  },
];

export const WINDOW_MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
