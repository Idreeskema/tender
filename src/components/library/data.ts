/**
 * Mock data for the Library module. Firm: Delmar Mechanical, Tulsa OK (40 people, civil and mechanical).
 * Agencies and solicitation names echo components/pipeline/data.ts and lib/mock-data.ts.
 * "Today" in the app is Dec 6, 2026 (see REFERENCE_DATE in lib/format).
 */

export type FileKind = "docx" | "pdf";
export type Outcome = "Won" | "Lost" | "Not submitted";
export type IndexStatus = "Indexed" | "Processing";
export type AgencyType = "Federal civilian" | "DoD" | "State agency" | "K-12 district" | "University" | "Municipal";

export const AGENCY_TYPES: AgencyType[] = ["Federal civilian", "DoD", "State agency", "K-12 district", "University", "Municipal"];
export const OUTCOMES: Outcome[] = ["Won", "Lost", "Not submitted"];

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export type OutlineSection = { name: string; from: number; to: number };
export type Snippet = { id: string; section: string; text: string };

export type PastProposal = {
  id: string;
  fileName: string;
  kind: FileKind;
  sizeBytes: number;
  /** Null until a user links an uploaded file to a solicitation. */
  solicitation: string | null;
  solicitationNo: string | null;
  agency: string | null;
  agencyType: AgencyType | null;
  outcome: Outcome | null;
  /** ISO date, null when never submitted or not yet known. */
  submitted: string | null;
  year: number | null;
  contractValue: number | null;
  usedIn: number;
  status: IndexStatus;
  pages: number;
  uploadedBy: string;
  uploadedOn: string;
  outline: OutlineSection[];
  snippets: Snippet[];
  /** Added in this session, so the row flashes once. */
  isNew?: boolean;
};

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatPages(from: number, to: number): string {
  return from === to ? `p. ${from}` : `pp. ${from} to ${to}`;
}

/* ------------------------------------------------------------------ outline */

const SECTION_WEIGHTS: [string, number][] = [
  ["Cover letter and Executive Summary", 0.05],
  ["Understanding of the Work", 0.08],
  ["Technical Approach", 0.28],
  ["Project Schedule", 0.08],
  ["Management and Staffing Plan", 0.12],
  ["Safety and Quality Control", 0.1],
  ["Past Performance", 0.14],
  ["Pricing narrative", 0.07],
  ["Appendices", 0.08],
];

export function makeOutline(pages: number): OutlineSection[] {
  const out: OutlineSection[] = [];
  let start = 1;
  SECTION_WEIGHTS.forEach(([name, w], i) => {
    const last = i === SECTION_WEIGHTS.length - 1;
    const len = Math.max(1, Math.round(w * pages));
    const to = last ? pages : Math.min(pages, start + len - 1);
    if (start > pages) return;
    out.push({ name, from: start, to });
    start = to + 1;
  });
  return out;
}

const sn = (pid: string, n: number, section: string, text: string): Snippet => ({ id: `${pid}-s${n}`, section, text });

/* --------------------------------------------------------- past proposals */

type Seed = Omit<PastProposal, "outline" | "snippets" | "uploadedOn" | "uploadedBy"> & {
  uploadedBy?: string;
  uploadedOn?: string;
  snippets: [string, string][];
};

function build(s: Seed): PastProposal {
  const { snippets, uploadedBy = "Rosa Martinez", uploadedOn = "2026-11-03", ...rest } = s;
  return {
    ...rest,
    uploadedBy,
    uploadedOn,
    outline: makeOutline(s.pages),
    snippets: snippets.map(([section, text], i) => sn(s.id, i + 1, section, text)),
  };
}

export const PAST_PROPOSALS: PastProposal[] = [
  build({
    id: "pp-tcc",
    fileName: "TCC Metro HVAC Draft v3.docx",
    kind: "docx",
    sizeBytes: 2_310_000,
    solicitation: null,
    solicitationNo: null,
    agency: null,
    agencyType: null,
    outcome: null,
    submitted: null,
    year: null,
    contractValue: null,
    usedIn: 0,
    status: "Processing",
    pages: 29,
    uploadedBy: "Jonah Tran",
    uploadedOn: "2026-12-06",
    snippets: [
      ["Executive Summary", "Delmar will replace the Metro Campus air handlers floor by floor over the winter break, so classrooms are back in service before the spring term."],
      ["Technical Approach", "Variable frequency drives and a new direct digital control system cut fan energy by an estimated 30 percent without changing the building's ductwork."],
      ["Safety and Quality Control", "Every supervisor holds an OSHA 30 card, and our QC manager signs off before any ceiling is closed."],
    ],
  }),
  build({
    id: "pp-nps",
    fileName: "NPS-26-044 Gym HVAC Proposal FINAL.docx",
    kind: "docx",
    sizeBytes: 3_984_000,
    solicitation: "Gymnasium HVAC replacement",
    solicitationNo: "RFP NPS-26-044",
    agency: "Norman Public Schools",
    agencyType: "K-12 district",
    outcome: "Won",
    submitted: "2026-10-30",
    year: 2026,
    contractValue: 1_380_000,
    usedIn: 5,
    status: "Indexed",
    pages: 42,
    uploadedBy: "Jonah Tran",
    uploadedOn: "2026-11-19",
    snippets: [
      ["Executive Summary", "Delmar will replace the gymnasium's failing rooftop units with a four-unit dedicated outdoor air system, finished during summer break so no school day is lost to construction."],
      ["Technical Approach", "Rooftop crane picks are scheduled for Saturdays on a district-approved haul route, and temporary air handlers hold the gym within 5 degrees of setpoint during cutover."],
      ["Safety and Quality Control", "A designated site safety officer holding OSHA 30 verifies fall protection, hot work permits, and student-free zones at the start of every shift."],
      ["Past Performance", "Delmar has completed 11 mechanical replacements in occupied Oklahoma school buildings since 2017 without a single lost instructional day."],
    ],
  }),
  build({
    id: "pp-tps",
    fileName: "TPS-25-072 Webster HS Chiller Plant.pdf",
    kind: "pdf",
    sizeBytes: 6_390_000,
    solicitation: "Chiller plant replacement, Webster High School",
    solicitationNo: "RFP TPS-25-072",
    agency: "Tulsa Public Schools",
    agencyType: "K-12 district",
    outcome: "Won",
    submitted: "2025-08-14",
    year: 2025,
    contractValue: 2_450_000,
    usedIn: 7,
    status: "Indexed",
    pages: 58,
    uploadedBy: "Dana Kowalski",
    uploadedOn: "2025-09-02",
    snippets: [
      ["Understanding of the Work", "Webster High School's two 20-year-old chillers serve 310,000 square feet. Delmar sequences replacement so one chiller stays online through the cooling season."],
      ["Project Schedule", "Long-lead chillers are released for fabrication within five days of notice to proceed, protecting a 34-week procurement window and an August turnover."],
      ["Past Performance", "Delmar replaced the central plant at a Tulsa-area middle school in 2023 on a $1.9 million contract, finishing 11 days early with zero lost-time incidents."],
    ],
  }),
  build({
    id: "pp-gavins",
    fileName: "W912DQ-24-R-0019 Gavins Point Stilling Basin.pdf",
    kind: "pdf",
    sizeBytes: 14_890_000,
    solicitation: "Stilling basin repair, Gavins Point Dam, SD",
    solicitationNo: "W912DQ-24-R-0019",
    agency: "USACE Omaha District",
    agencyType: "DoD",
    outcome: "Won",
    submitted: "2024-09-18",
    year: 2024,
    contractValue: 3_900_000,
    usedIn: 9,
    status: "Indexed",
    pages: 96,
    uploadedBy: "Rosa Martinez",
    uploadedOn: "2024-10-04",
    snippets: [
      ["Technical Approach", "Dewatering uses a phased cofferdam with continuous turbidity monitoring, so slab repairs proceed without interrupting the releases required by the water control plan."],
      ["Safety and Quality Control", "Our Contractor Quality Control plan follows the three phases of control, preparatory, initial, and follow-up, with a CQC System Manager who reports to the project executive, not the superintendent."],
      ["Management and Staffing Plan", "A dedicated project manager, superintendent, and QC manager are named for the full period of performance. Key personnel substitutions require written Contracting Officer approval."],
      ["Technical Approach", "Underwater concrete inspection is performed by a commercial dive team under a written dive plan that meets EM 385-1-1 Section 30."],
      ["Past Performance", "Delmar completed Eufaula Lake spillway repairs for USACE Tulsa District in 2021, rated Satisfactory in CPARS for schedule, quality, and cost control."],
    ],
  }),
  build({
    id: "pp-odot",
    fileName: "ODOT-26-1187 I-44 Bridge Joint Replacement.docx",
    kind: "docx",
    sizeBytes: 5_660_000,
    solicitation: "Bridge joint replacement, I-44 corridor",
    solicitationNo: "ODOT-26-1187",
    agency: "Oklahoma Dept. of Transportation",
    agencyType: "State agency",
    outcome: "Lost",
    submitted: "2026-03-12",
    year: 2026,
    contractValue: 2_700_000,
    usedIn: 3,
    status: "Indexed",
    pages: 61,
    uploadedBy: "Rosa Martinez",
    uploadedOn: "2026-03-20",
    snippets: [
      ["Technical Approach", "Joint replacements are staged in half-width closures, keeping at least one lane open in each direction inside the ODOT lane rental windows."],
      ["Pricing narrative", "Unit prices assume a two-crew, night-shift production rate of 60 linear feet of joint per shift, supported by our production records from the US-69 deck work."],
      ["Executive Summary", "Delmar offers ODOT a crew that has sealed or repaired 31 bridge decks in District 8 and knows the corridor's traffic patterns by the hour."],
    ],
  }),
  build({
    id: "pp-va",
    fileName: "36C25725Q0245 OKC VA Boiler Plant.pdf",
    kind: "pdf",
    sizeBytes: 9_120_000,
    solicitation: "Boiler plant replacement, Oklahoma City VA Medical Center",
    solicitationNo: "36C25725Q0245",
    agency: "VA Network Contracting Office 17",
    agencyType: "Federal civilian",
    outcome: "Lost",
    submitted: "2025-04-02",
    year: 2025,
    contractValue: 1_950_000,
    usedIn: 2,
    status: "Indexed",
    pages: 74,
    uploadedBy: "Jonah Tran",
    uploadedOn: "2025-04-15",
    snippets: [
      ["Technical Approach", "Infection control risk assessment barriers, negative air, and daily particulate monitoring protect patient areas next to the boiler plant for the whole construction period."],
      ["Management and Staffing Plan", "Delmar assigns a superintendent with prior VA medical center experience who has completed the VA contractor orientation and holds a current OSHA 30 card."],
      ["Past Performance", "At the Jack C. Montgomery VA Medical Center in Muskogee, Delmar replaced two boilers while the plant stayed in service, earning an Exceptional CPARS rating."],
    ],
  }),
  build({
    id: "pp-ou",
    fileName: "ITB 26-009 Chilled Water Loop.docx",
    kind: "docx",
    sizeBytes: 2_960_000,
    solicitation: "Chilled water loop extension, Norman campus",
    solicitationNo: "ITB 26-009",
    agency: "University of Oklahoma",
    agencyType: "University",
    outcome: "Won",
    submitted: "2026-05-08",
    year: 2026,
    contractValue: 1_620_000,
    usedIn: 4,
    status: "Indexed",
    pages: 33,
    uploadedBy: "Dana Kowalski",
    uploadedOn: "2026-05-22",
    snippets: [
      ["Technical Approach", "The new 1,800-foot chilled water extension ties into the campus loop at two points, so a single valve closure never takes a building offline."],
      ["Project Schedule", "Excavation is limited to the semester-break windows published by OU Facilities Management, with trench plates and pedestrian detours on every open day."],
      ["Safety and Quality Control", "Utility locates, potholing, and a signed excavation permit come before every dig. No trench is left open overnight in a pedestrian area."],
    ],
  }),
  build({
    id: "pp-fwisd",
    fileName: "FWISD 25-0233 Roof Replacement.pdf",
    kind: "pdf",
    sizeBytes: 9_740_000,
    solicitation: "Roof replacement, two middle schools",
    solicitationNo: "RFP 25-0233",
    agency: "Fort Worth ISD",
    agencyType: "K-12 district",
    outcome: "Lost",
    submitted: "2025-09-30",
    year: 2025,
    contractValue: 1_700_000,
    usedIn: 3,
    status: "Indexed",
    pages: 49,
    uploadedBy: "Priya Raman",
    uploadedOn: "2025-10-14",
    snippets: [
      ["Technical Approach", "Tear-off proceeds in 40-foot sections with the roof dried in daily, backed by a 30-year no-dollar-limit manufacturer warranty inspected at 50 percent and at completion."],
      ["Pricing narrative", "Our price carries a 5 percent deck replacement allowance based on core cuts from the pre-bid walk. Unused allowance returns to the District by deductive change order."],
      ["Understanding of the Work", "Both campuses stay occupied. Noise-heavy work is held to the hours before the first bell and after the last dismissal."],
    ],
  }),
  build({
    id: "pp-gsa",
    fileName: "GSA 47PF0025R0031 Chiller Replacement.docx",
    kind: "docx",
    sizeBytes: 4_310_000,
    solicitation: "Chiller replacement, Fritz G. Lanham Federal Building",
    solicitationNo: "47PF0025R0031",
    agency: "GSA PBS Region 7",
    agencyType: "Federal civilian",
    outcome: "Not submitted",
    submitted: null,
    year: 2025,
    contractValue: 3_300_000,
    usedIn: 1,
    status: "Indexed",
    pages: 52,
    uploadedBy: "Dana Kowalski",
    uploadedOn: "2025-07-09",
    snippets: [
      ["Executive Summary", "Delmar proposes replacing both 400-ton chillers in two phases, so the Lanham Federal Building keeps cooling through occupied hours."],
      ["Technical Approach", "Refrigerant recovery and disposal follow EPA Section 608 rules, and each chiller is start-up tested with the manufacturer's field engineer present."],
      ["Management and Staffing Plan", "One accountable project manager coordinates with the GSA building manager weekly and posts a three-week look-ahead every Friday."],
    ],
  }),
  build({
    id: "pp-tulsa",
    fileName: "City of Tulsa Midtown Water Main.pdf",
    kind: "pdf",
    sizeBytes: 7_980_000,
    solicitation: "Water main replacement, Midtown phase 2",
    solicitationNo: "ITB TW-2025-044",
    agency: "City of Tulsa",
    agencyType: "Municipal",
    outcome: "Won",
    submitted: "2025-02-11",
    year: 2025,
    contractValue: 4_100_000,
    usedIn: 6,
    status: "Indexed",
    pages: 66,
    uploadedBy: "Rosa Martinez",
    uploadedOn: "2025-03-01",
    snippets: [
      ["Technical Approach", "Open-cut replacement proceeds block by block, with temporary service lines reconnecting each household within eight hours of shutoff."],
      ["Management and Staffing Plan", "A resident liaison posts notices 72 hours before any shutoff and answers the project hotline during working hours."],
      ["Safety and Quality Control", "Traffic control follows the MUTCD and the City's right-of-way permit, and every flagger holds a current ATSSA certification."],
    ],
  }),
  build({
    id: "pp-osu",
    fileName: "OSU-26-031 Boiler Plant Conversion.pdf",
    kind: "pdf",
    sizeBytes: 6_080_000,
    solicitation: "Boiler plant conversion, Stillwater campus",
    solicitationNo: "RFP OSU-26-031",
    agency: "Oklahoma State University",
    agencyType: "University",
    outcome: "Lost",
    submitted: "2026-01-22",
    year: 2026,
    contractValue: 5_200_000,
    usedIn: 2,
    status: "Indexed",
    pages: 71,
    uploadedBy: "Jonah Tran",
    uploadedOn: "2026-02-05",
    snippets: [
      ["Technical Approach", "Three condensing boilers replace the 1962 steam plant, cutting natural gas use by an estimated 22 percent and removing the chemical treatment shed."],
      ["Project Schedule", "Steam is kept available to the research buildings through a temporary package boiler during the 14-day tie-in outage."],
      ["Pricing narrative", "Our price separates equipment, installation, and controls so OSU can compare each against its own estimate."],
    ],
  }),
  build({
    id: "pp-omes",
    fileName: "OMES CP-2025-014 Capitol HVAC Controls.docx",
    kind: "docx",
    sizeBytes: 3_400_000,
    solicitation: "State Capitol HVAC controls modernization",
    solicitationNo: "CP-2025-014",
    agency: "Oklahoma Office of Management and Enterprise Services",
    agencyType: "State agency",
    outcome: "Won",
    submitted: "2025-06-03",
    year: 2025,
    contractValue: 1_240_000,
    usedIn: 4,
    status: "Indexed",
    pages: 38,
    uploadedBy: "Dana Kowalski",
    uploadedOn: "2025-06-17",
    snippets: [
      ["Technical Approach", "Controls move from pneumatic to BACnet one floor at a time on weekends, with the legislative session calendar protecting every committee room."],
      ["Safety and Quality Control", "Every point is verified in a documented functional test, witnessed by the commissioning agent, before a floor is turned back over."],
      ["Past Performance", "Delmar has migrated controls in 14 occupied public buildings and has never left a building without heating or cooling overnight."],
    ],
  }),
  build({
    id: "pp-keystone",
    fileName: "W912BV-25-R-0033 Keystone Spillway Gates.pdf",
    kind: "pdf",
    sizeBytes: 13_420_000,
    solicitation: "Spillway gate repair, Keystone Dam, OK",
    solicitationNo: "W912BV-25-R-0033",
    agency: "USACE Tulsa District",
    agencyType: "DoD",
    outcome: "Lost",
    submitted: "2025-06-20",
    year: 2025,
    contractValue: 6_800_000,
    usedIn: 2,
    status: "Indexed",
    pages: 88,
    uploadedBy: "Rosa Martinez",
    uploadedOn: "2025-07-02",
    snippets: [
      ["Technical Approach", "Hydraulic cylinders are rebuilt in a controlled shop, with pressure tests witnessed by the Government before they return to the dam."],
      ["Safety and Quality Control", "Work over water follows EM 385-1-1 Section 19: personal flotation, rescue boat on station, and a written fall protection plan for every gate."],
      ["Management and Staffing Plan", "Delmar names its key personnel, project manager, superintendent, and QC manager, and commits them for the period of performance."],
    ],
  }),
];

const GENERIC_SNIPPETS: [string, string][] = [
  ["Executive Summary", "Delmar Mechanical is a 40-person civil and mechanical contractor in Tulsa. We have delivered public work in Oklahoma and north Texas since 2009."],
  ["Safety and Quality Control", "Delmar's experience modification rate is 0.78 for 2026, and every supervisor holds an OSHA 30-hour card."],
  ["Management and Staffing Plan", "One project manager and one superintendent are accountable from notice to proceed through closeout."],
];

/** Builds the row for a file the user just added. Starts as Processing; the view flips it to Indexed. */
export function makeUploaded(id: string, fileName: string, sizeBytes: number, kind: FileKind): PastProposal {
  const pages = Math.min(120, Math.max(6, Math.round(sizeBytes / 130_000)));
  return {
    id,
    fileName,
    kind,
    sizeBytes,
    solicitation: null,
    solicitationNo: null,
    agency: null,
    agencyType: null,
    outcome: null,
    submitted: null,
    year: null,
    contractValue: null,
    usedIn: 0,
    status: "Processing",
    pages,
    uploadedBy: "Rosa Martinez",
    uploadedOn: "2026-12-06",
    outline: makeOutline(pages),
    snippets: GENERIC_SNIPPETS.map(([section, text], i) => sn(id, i + 1, section, text)),
    isNew: true,
  };
}

/* ------------------------------------------------------------- boilerplate */

export type BoilerplateBlock = {
  id: string;
  title: string;
  body: string;
  updated: string;
  updatedBy: string;
  usedIn: number;
};

export const BOILERPLATE: BoilerplateBlock[] = [
  {
    id: "bp-company",
    title: "Company overview",
    body:
      "Delmar Mechanical is a 40-person civil and mechanical contractor headquartered in Tulsa, Oklahoma. Since 2009 we have delivered HVAC, central plant, controls, and site utility work for school districts, universities, state agencies, and federal owners across Oklahoma, north Texas, and the Plains.\n\nWe self-perform piping, sheet metal, controls integration, and underground utilities, and we manage a bench of vetted subcontractors for roofing, electrical, and specialty scopes. Our work is led by named, full-time project managers and superintendents, not rotating crews.",
    updated: "2026-11-12",
    updatedBy: "Rosa Martinez",
    usedIn: 14,
  },
  {
    id: "bp-safety",
    title: "Safety program (EMR)",
    body:
      "Delmar's Experience Modification Rate (EMR) is 0.78 for 2026, down from 0.81 in 2025 and 0.84 in 2024, against an industry base of 1.00. Our three-year average TRIR is 1.1 and DART rate is 0.6. We have recorded no OSHA citations in the last five years.\n\nEvery supervisor holds an OSHA 30-hour card and every field employee holds OSHA 10. Each project has a site-specific Accident Prevention Plan, daily pre-task plans, and weekly toolbox talks. For USACE work we follow EM 385-1-1 and name a Site Safety and Health Officer.",
    updated: "2026-10-28",
    updatedBy: "Dana Kowalski",
    usedIn: 17,
  },
  {
    id: "bp-qc",
    title: "Quality control plan",
    body:
      "Delmar's quality control program follows the three phases of control. In the preparatory phase we review submittals, verify materials, and confirm the work sequence with the trades. In the initial phase we inspect the first installation of each feature of work with the owner's representative. In the follow-up phase we inspect daily and record results in a deficiency log that stays open until each item is corrected.\n\nA Quality Control Manager, who reports to the project executive and not to the superintendent, signs off before any feature of work is covered.",
    updated: "2026-09-15",
    updatedBy: "Jonah Tran",
    usedIn: 11,
  },
  {
    id: "bp-bonding",
    title: "Bonding capacity statement",
    body:
      "Delmar Mechanical is bonded by Travelers Casualty and Surety Company of America through its Tulsa office. Our single-project bonding capacity is $12 million and our aggregate capacity is $30 million. Current bonded backlog is $9.4 million, leaving more than $20 million of aggregate capacity available.\n\nA current letter from our surety agent is available on request and is attached to bid submissions that ask for it. We have never defaulted on a contract or had a bond claim made against us.",
    updated: "2026-11-30",
    updatedBy: "Dana Kowalski",
    usedIn: 9,
  },
  {
    id: "bp-insurance",
    title: "Insurance coverage",
    body:
      "Commercial general liability of $1 million per occurrence and $2 million aggregate, with a $5 million umbrella. Business auto liability of $1 million combined single limit. Workers' compensation at statutory limits with employer's liability of $1 million. Contractor's pollution liability of $2 million.\n\nCertificates of insurance are issued within one business day, with the owner named as additional insured and a waiver of subrogation where the contract requires one.",
    updated: "2026-08-04",
    updatedBy: "Rosa Martinez",
    usedIn: 12,
  },
  {
    id: "bp-sb",
    title: "Small business statement",
    body:
      "Delmar Mechanical is a small business under NAICS 236220, 237990, and 238220. We participate in the SBA 8(a) Business Development program through September 2028 and are registered in SAM.gov under UEI K7P4N2R9XJ3M. We are not a certified SDVOSB, HUBZone, or WOSB firm; where a solicitation requires one, we team with a certified partner.\n\nOn subcontract awards we favor Oklahoma small businesses and report subcontracting dollars each quarter.",
    updated: "2026-07-21",
    updatedBy: "Priya Raman",
    usedIn: 8,
  },
  {
    id: "bp-subs",
    title: "Subcontractor management plan",
    body:
      "Delmar prequalifies every subcontractor on safety record, financial strength, and past performance before it is invited to bid. Subcontractors submit their own site safety plan, attend the same weekly coordination meeting as our crews, and are paid within seven days of Delmar being paid.\n\nWe hold subcontractors to the same quality control phases we hold ourselves to, and we keep a named Delmar lead for each trade.",
    updated: "2026-06-09",
    updatedBy: "Jonah Tran",
    usedIn: 6,
  },
  {
    id: "bp-warranty",
    title: "Warranty and closeout",
    body:
      "Delmar provides a one-year warranty on all workmanship and passes through all manufacturer warranties, with a 30-day and an 11-month walkthrough with the owner. Closeout documents, including O&M manuals, as-built drawings, and attic stock, are delivered before final payment.\n\nOur warranty line is answered by a named Delmar service manager, and warranty calls are acknowledged within four business hours.",
    updated: "2026-05-18",
    updatedBy: "Rosa Martinez",
    usedIn: 7,
  },
];

/* -------------------------------------------------------- past performance */

export type CparsRating = "Exceptional" | "Very Good" | "Satisfactory" | "Marginal" | "Not rated";

export type PerformanceRecord = {
  id: string;
  project: string;
  agency: string;
  value: number;
  /** "Mar 2022 to Nov 2023" */
  period: string;
  scope: string;
  contactName: string;
  contactRole: string;
  contactPhone: string;
  rating: CparsRating;
};

export const PERFORMANCE: PerformanceRecord[] = [
  {
    id: "pf-gavins",
    project: "Stilling basin repair, Gavins Point Dam",
    agency: "USACE Omaha District",
    value: 3_900_000,
    period: "Mar 2022 to Nov 2023",
    scope: "Dewatered and repaired 4,200 square feet of stilling basin slab with underwater concrete, while the dam kept releasing to the water control plan.",
    contactName: "Daniel Hrabik",
    contactRole: "Contracting Officer's Representative",
    contactPhone: "(402) 555-0187",
    rating: "Very Good",
  },
  {
    id: "pf-muskogee",
    project: "Boiler replacement, Jack C. Montgomery VA Medical Center",
    agency: "VA Network Contracting Office 16",
    value: 1_780_000,
    period: "Sep 2021 to Jun 2022",
    scope: "Replaced two 600 HP boilers and the deaerator while the plant stayed in service, with infection control barriers around the surgical wing.",
    contactName: "Rhonda Teague",
    contactRole: "Contracting Officer",
    contactPhone: "(918) 555-0129",
    rating: "Exceptional",
  },
  {
    id: "pf-eufaula",
    project: "Spillway repair, Eufaula Lake",
    agency: "USACE Tulsa District",
    value: 2_150_000,
    period: "May 2020 to Apr 2021",
    scope: "Repaired spalled concrete and replaced gate seals on eight spillway bays, working from barges within the lake's pool restrictions.",
    contactName: "Mark Delacroix",
    contactRole: "Project Engineer",
    contactPhone: "(918) 555-0163",
    rating: "Satisfactory",
  },
  {
    id: "pf-webster",
    project: "Chiller plant replacement, Webster High School",
    agency: "Tulsa Public Schools",
    value: 2_450_000,
    period: "Jun 2024 to Aug 2025",
    scope: "Replaced two chillers, pumps, and the plant controls for a 310,000 square foot campus. One chiller stayed online through the cooling season.",
    contactName: "Karen Whitfield",
    contactRole: "Director of Facilities",
    contactPhone: "(918) 555-0142",
    rating: "Not rated",
  },
  {
    id: "pf-midtown",
    project: "Water main replacement, Midtown phase 2",
    agency: "City of Tulsa",
    value: 4_100_000,
    period: "Jul 2023 to Jan 2025",
    scope: "Replaced 3.1 miles of 6 to 12 inch cast iron main and 212 service connections, finishing 41 days ahead of the contract date.",
    contactName: "Aaron Pruett",
    contactRole: "Project Engineer, Water and Sewer",
    contactPhone: "(918) 555-0108",
    rating: "Not rated",
  },
  {
    id: "pf-capitol",
    project: "State Capitol HVAC controls modernization",
    agency: "Oklahoma Office of Management and Enterprise Services",
    value: 1_240_000,
    period: "Jan 2024 to Dec 2024",
    scope: "Converted pneumatic controls to BACnet across six floors on weekends, with full functional testing witnessed by the commissioning agent.",
    contactName: "Linda Marsh",
    contactRole: "Facilities Manager",
    contactPhone: "(405) 555-0176",
    rating: "Not rated",
  },
];

/* ------------------------------------------------------------------ resumes */

export type Resume = {
  id: string;
  name: string;
  role: string;
  years: number;
  certifications: string[];
  usedIn: number;
  updated: string;
};

export const RESUMES: Resume[] = [
  { id: "r-whitaker", name: "Tom Whitaker", role: "Project Executive", years: 28, certifications: ["PE (OK)", "OSHA 30"], usedIn: 18, updated: "2026-09-02" },
  { id: "r-bell", name: "Marcus Bell", role: "Senior Project Manager", years: 19, certifications: ["PMP", "LEED AP", "OSHA 30"], usedIn: 15, updated: "2026-10-14" },
  { id: "r-nguyen", name: "Carla Nguyen", role: "Superintendent", years: 22, certifications: ["OSHA 30", "First Aid and CPR"], usedIn: 13, updated: "2026-08-19" },
  { id: "r-herrera", name: "Luis Herrera", role: "Mechanical Lead", years: 16, certifications: ["OK Mechanical Journeyman", "EPA 608 Universal"], usedIn: 10, updated: "2026-07-07" },
  { id: "r-brooks", name: "Angela Brooks", role: "Quality Control Manager", years: 14, certifications: ["USACE CQM-C", "OSHA 30"], usedIn: 12, updated: "2026-11-03" },
  { id: "r-pruitt", name: "Hank Pruitt", role: "Site Safety and Health Officer", years: 17, certifications: ["CHST", "OSHA 510", "EM 385-1-1"], usedIn: 12, updated: "2026-10-21" },
  { id: "r-sato", name: "Evan Sato", role: "Senior Estimator", years: 11, certifications: ["CPE"], usedIn: 6, updated: "2026-05-30" },
  { id: "r-okafor", name: "Shawn Okafor", role: "Controls Lead", years: 12, certifications: ["Niagara 4 Certified", "OSHA 10"], usedIn: 5, updated: "2026-06-24" },
];

/* ----------------------------------------------------------- certifications */

export type Certification = {
  id: string;
  name: string;
  issuer: string;
  /** Registration or license number, shown in mono. */
  number: string;
  issued: string;
  expires: string;
  note?: string;
};

export const CERTIFICATIONS: Certification[] = [
  {
    id: "c-odot",
    name: "ODOT prequalification",
    issuer: "Oklahoma Dept. of Transportation",
    number: "PQ-2024-3318",
    issued: "2024-12-01",
    expires: "2026-11-30",
    note: "Renewal packet is with ODOT Contracts. Do not bid ODOT work until it posts.",
  },
  {
    id: "c-bond",
    name: "Bonding letter",
    issuer: "Travelers Casualty and Surety Company of America",
    number: "Single $12M, aggregate $30M",
    issued: "2026-01-02",
    expires: "2026-12-31",
    note: "Annual letter. Request the 2027 letter from the surety agent.",
  },
  {
    id: "c-sam",
    name: "SAM.gov registration",
    issuer: "General Services Administration",
    number: "UEI K7P4N2R9XJ3M",
    issued: "2026-02-14",
    expires: "2027-02-14",
    note: "Annual renewal. Registration must be active to be awarded a federal contract.",
  },
  {
    id: "c-ins",
    name: "Insurance certificate",
    issuer: "General liability and umbrella, Great American",
    number: "Policy GL-4471920",
    issued: "2026-03-01",
    expires: "2027-03-01",
  },
  {
    id: "c-lic",
    name: "Oklahoma mechanical contractor license",
    issuer: "Oklahoma Construction Industries Board",
    number: "License M-41872",
    issued: "2025-07-01",
    expires: "2027-06-30",
  },
  {
    id: "c-wc",
    name: "Workers' compensation certificate",
    issuer: "Oklahoma Workers' Compensation Commission",
    number: "Policy WC-883015",
    issued: "2026-09-15",
    expires: "2027-09-15",
  },
  {
    id: "c-sdvosb",
    name: "SDVOSB verification, teaming partner",
    issuer: "SBA VetCert, held by Redbud Facilities LLC",
    number: "VetCert 2203-1187",
    issued: "2025-03-22",
    expires: "2028-03-22",
    note: "Held by our teaming partner, not by Delmar. Used on VA set-asides.",
  },
  {
    id: "c-8a",
    name: "8(a) Business Development program",
    issuer: "U.S. Small Business Administration",
    number: "8(a) participant since 2019",
    issued: "2019-10-01",
    expires: "2028-09-30",
  },
];
