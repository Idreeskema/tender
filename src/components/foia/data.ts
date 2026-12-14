import { REFERENCE_DATE, daysUntil, formatDate } from "@/lib/format";

/* Mock data for the FOIA requests module. Agencies and solicitation numbers follow the rest of the app;
   awards are past solicitations Delmar Mechanical did not win. "Today" is Dec 6, 2026. */

export type FoiaStatus = "drafting" | "submitted" | "acknowledged" | "fulfilled" | "denied" | "appealed";

export const STATUSES: { id: FoiaStatus; label: string }[] = [
  { id: "drafting", label: "Drafting" },
  { id: "submitted", label: "Submitted" },
  { id: "acknowledged", label: "Acknowledged" },
  { id: "fulfilled", label: "Fulfilled" },
  { id: "denied", label: "Denied" },
  { id: "appealed", label: "Appealed" },
];

export function statusLabel(s: FoiaStatus): string {
  return STATUSES.find((x) => x.id === s)!.label;
}

/* ------------------------------------------------------------------ documents */

export type DocKey = "proposal" | "scoresheets" | "price" | "notes" | "contract";

export const DOC_DEFS: { key: DocKey; label: string; hint: string; phrase: string }[] = [
  {
    key: "proposal",
    label: "Winning proposal",
    hint: "Technical and management volumes",
    phrase: "The complete technical and management proposal submitted by the awardee, including attachments",
  },
  {
    key: "scoresheets",
    label: "Evaluator scoresheets",
    hint: "Individual scores by criterion",
    phrase: "All individual evaluator scoresheets and the consensus or summary scoring for each offeror",
  },
  {
    key: "price",
    label: "Price proposal",
    hint: "Bid tabulation and cost breakdown",
    phrase: "The awardee's price proposal and the bid tabulation for all offerors",
  },
  {
    key: "notes",
    label: "Evaluation notes",
    hint: "Narratives and the selection memo",
    phrase: "Evaluation committee narratives, notes and the source selection or award recommendation memo",
  },
  {
    key: "contract",
    label: "Contract and amendments",
    hint: "Executed contract, all modifications",
    phrase: "The executed contract and all amendments or modifications issued to date",
  },
];

export function docLabel(k: DocKey): string {
  return DOC_DEFS.find((d) => d.key === k)!.label;
}

export type DocState = "received" | "pending" | "withheld";

/* ------------------------------------------------------------------ jurisdictions */

export type Jurisdiction = "TX" | "OK" | "FED" | "CA" | "IL";

export type Rule = {
  law: string;
  cite: string;
  /** Short statement of the response clock. */
  clock: string;
  /** Days the agency has to respond, and how they are counted. */
  days: number;
  kind: "business" | "calendar";
  detail: string;
  appeal: string;
};

export const RULES: Record<Jurisdiction, Rule> = {
  TX: {
    law: "Texas Public Information Act",
    cite: "Tex. Gov't Code ch. 552",
    clock: "10 business days",
    days: 10,
    kind: "business",
    detail:
      "The agency must produce the records or ask the Attorney General for a ruling within 10 business days. It may also notify third parties whose information is requested.",
    appeal: "Ask the Attorney General's Open Records Division to review the agency's decision.",
  },
  OK: {
    law: "Oklahoma Open Records Act",
    cite: "51 O.S. 24A.1 et seq.",
    clock: "Prompt and reasonable",
    days: 15,
    kind: "calendar",
    detail:
      "Oklahoma sets no fixed deadline. The agency must respond promptly and reasonably. Tender tracks a 15 day follow-up date and reminds you when it passes.",
    appeal: "Send a written appeal to the agency's records custodian, then consider a civil action.",
  },
  FED: {
    law: "Freedom of Information Act",
    cite: "5 U.S.C. 552",
    clock: "20 business days",
    days: 20,
    kind: "business",
    detail:
      "The agency must determine within 20 business days whether it will comply. In unusual circumstances it can extend that by 10 business days with written notice.",
    appeal: "File an administrative appeal within 90 days of the adverse determination.",
  },
  CA: {
    law: "California Public Records Act",
    cite: "Cal. Gov't Code 7920.000 et seq.",
    clock: "10 calendar days",
    days: 10,
    kind: "calendar",
    detail:
      "The agency must say within 10 calendar days whether it holds disclosable records. It can extend that by up to 14 days for stated reasons.",
    appeal: "Write to the agency's counsel asking for reconsideration, or seek court review.",
  },
  IL: {
    law: "Illinois Freedom of Information Act",
    cite: "5 ILCS 140",
    clock: "5 business days",
    days: 5,
    kind: "business",
    detail:
      "The agency must respond within 5 business days and can extend once by 5 more business days with written notice.",
    appeal: "Request review by the Attorney General's Public Access Counselor within 60 days.",
  },
};

/* ------------------------------------------------------------------ awards */

export type Award = {
  id: string;
  agency: string;
  jurisdiction: Jurisdiction;
  solicitation: string;
  title: string;
  awardee: string;
  value: number;
  awarded: string;
};

export const AWARDS: Award[] = [
  { id: "aw1", agency: "Fort Worth ISD", jurisdiction: "TX", solicitation: "RFP 25-0377", title: "Re-roofing, Western Hills campuses", awardee: "Lone Star Roofing Systems", value: 2_140_000, awarded: "2026-10-14" },
  { id: "aw2", agency: "Tulsa Public Schools", jurisdiction: "OK", solicitation: "RFB TPS-26-062", title: "Boiler replacement, McLain High School", awardee: "Cimarron Mechanical LLC", value: 1_320_000, awarded: "2026-09-22" },
  { id: "aw3", agency: "Oklahoma Dept. of Transportation", jurisdiction: "OK", solicitation: "ODOT-26-1884", title: "Culvert rehabilitation, SH-51", awardee: "Redbud Civil Contractors", value: 3_870_000, awarded: "2026-08-27" },
  { id: "aw4", agency: "University of Oklahoma", jurisdiction: "OK", solicitation: "ITB 26-031", title: "Chiller plant upgrade, Gould Hall", awardee: "Zenith Building Services", value: 2_950_000, awarded: "2026-10-02" },
  { id: "aw5", agency: "VA Network Contracting Office 17", jurisdiction: "FED", solicitation: "36C25726Q0388", title: "Chiller replacement, San Antonio VA campus", awardee: "Alamo Mechanical JV", value: 1_740_000, awarded: "2026-11-03" },
  { id: "aw6", agency: "USACE Omaha District", jurisdiction: "FED", solicitation: "W912DQ-26-R-0019", title: "Pump station repairs, Missouri River levee", awardee: "Prairie Heavy Civil", value: 5_210_000, awarded: "2026-09-09" },
  { id: "aw7", agency: "GSA Public Buildings Service, Region 7", jurisdiction: "FED", solicitation: "47PF0026R0021", title: "Elevator modernization, federal building", awardee: "Summit Vertical Inc.", value: 1_960_000, awarded: "2026-10-21" },
  { id: "aw8", agency: "Texas Education Agency", jurisdiction: "TX", solicitation: "TEA-RFO-2026-004", title: "Data portal accessibility remediation", awardee: "Brightpath Digital", value: 1_150_000, awarded: "2026-08-12" },
  { id: "aw9", agency: "Los Angeles Unified School District", jurisdiction: "CA", solicitation: "RFB 2000003102", title: "Modular classroom installation, Phase 3", awardee: "Westbridge Modular", value: 8_400_000, awarded: "2026-09-30" },
  { id: "aw10", agency: "Univ. of Illinois System", jurisdiction: "IL", solicitation: "RFP 26-0190-NET", title: "Building automation controls, six buildings", awardee: "Northfield Controls", value: 1_470_000, awarded: "2026-11-10" },
];

export function getAward(id: string): Award | undefined {
  return AWARDS.find((a) => a.id === id);
}

/* ------------------------------------------------------------------ contacts */

export type Contact = { name: string; title: string; email: string; phone: string; channel: string };

const CONTACTS: Record<string, Contact> = {
  aw1: { name: "Office of Public Information", title: "Records Management", email: "publicinfo@fwisd.example", phone: "(817) 555-0142", channel: "GovQA portal" },
  aw2: { name: "Legal Services", title: "Open Records Custodian", email: "openrecords@tulsaschools.example", phone: "(918) 555-0118", channel: "Email or mail" },
  aw3: { name: "Legal Division", title: "Open Records Coordinator", email: "openrecords@odot.example", phone: "(405) 555-0126", channel: "Email" },
  aw4: { name: "Office of Legal Counsel", title: "Records Custodian", email: "openrecords@ou.example", phone: "(405) 555-0187", channel: "Email" },
  aw5: { name: "VISN 17 FOIA Office", title: "FOIA Officer", email: "foia.visn17@va.example", phone: "(817) 555-0170", channel: "FOIA public portal" },
  aw6: { name: "Omaha District FOIA Office", title: "FOIA Officer", email: "cenwo-foia@usace.example", phone: "(402) 555-0133", channel: "FOIA public portal" },
  aw7: { name: "Region 7 FOIA Requester Service Center", title: "FOIA Public Liaison", email: "gsa-r7-foia@gsa.example", phone: "(817) 555-0109", channel: "FOIA public portal" },
  aw8: { name: "Public Information Coordinator", title: "Legal Services", email: "pir@tea.example", phone: "(512) 555-0194", channel: "Email" },
  aw9: { name: "Public Records Unit", title: "Office of the General Counsel", email: "publicrecords@lausd.example", phone: "(213) 555-0161", channel: "NextRequest portal" },
  aw10: { name: "University Counsel", title: "FOIA Officer", email: "foia@uillinois.example", phone: "(217) 555-0152", channel: "Email" },
};

export function contactFor(awardId: string): Contact {
  return CONTACTS[awardId] ?? { name: "Public records office", title: "Records custodian", email: "records@agency.example", phone: "(555) 555-0100", channel: "Email" };
}

/* ------------------------------------------------------------------ requests */

export type Message = {
  id: string;
  from: "agency" | "us";
  at: string;
  who: string;
  via: string;
  subject: string;
  body: string;
};

export type ReceivedFile = { name: string; size: string; at: string; doc: DocKey; note?: string };

export type FoiaRequest = {
  id: string;
  ref: string;
  title: string;
  awardId: string;
  status: FoiaStatus;
  docs: { key: DocKey; state: DocState }[];
  drafted: string;
  submitted?: string;
  acknowledged?: string;
  closed?: string;
  appealed?: string;
  /** Statutory (or tracked) response date. Absent while drafting. */
  due?: string;
  messages: Message[];
  files: ReceivedFile[];
  denialReason?: string;
  letter: string;
};

const ME = "Rosa Martinez";

let n = 0;
const m = (from: Message["from"], at: string, who: string, via: string, subject: string, body: string): Message => ({
  id: `m${++n}`,
  from,
  at,
  who,
  via,
  subject,
  body,
});

export function buildLetter(award: Award, docs: DocKey[], date: string = REFERENCE_DATE): string {
  const rule = RULES[award.jurisdiction];
  const c = contactFor(award.id);
  const items = DOC_DEFS.filter((d) => docs.includes(d.key))
    .map((d, i) => `${i + 1}. ${d.phrase}.`)
    .join("\n");
  return [
    "Delmar Mechanical",
    "Tulsa, Oklahoma",
    "",
    formatDate(date),
    "",
    `${c.name}, ${award.agency}`,
    "",
    `Re: Public records request under the ${rule.law} (${rule.cite})`,
    `${award.solicitation}, ${award.title}`,
    "",
    `To the records custodian:`,
    "",
    `Under the ${rule.law}, Delmar Mechanical requests electronic copies of the following records for ${award.solicitation}, ${award.title}, awarded to ${award.awardee} on ${formatDate(award.awarded)}:`,
    "",
    items || "(Select at least one record to request.)",
    "",
    "If you withhold or redact any record, please cite the specific exemption for each and release all reasonably segregable portions. If fees will exceed $50, please send an estimate before processing.",
    "",
    "Please confirm receipt and tell us the date you expect to respond. Contact me with any questions about scope.",
    "",
    "Sincerely,",
    ME,
    "Delmar Mechanical",
    "rmartinez@delmarmechanical.example",
  ].join("\n");
}

function req(
  num: number,
  awardId: string,
  title: string,
  docKeys: DocKey[],
  status: FoiaStatus,
  dates: Pick<FoiaRequest, "drafted" | "submitted" | "acknowledged" | "closed" | "appealed" | "due">,
  messages: Message[],
  files: ReceivedFile[] = [],
  docStates: Partial<Record<DocKey, DocState>> = {},
  denialReason?: string,
): FoiaRequest {
  const award = getAward(awardId)!;
  return {
    id: `foia-2026-${String(num).padStart(3, "0")}`,
    ref: `FOIA-2026-${String(num).padStart(3, "0")}`,
    title,
    awardId,
    status,
    docs: docKeys.map((key) => ({ key, state: docStates[key] ?? "pending" })),
    ...dates,
    messages,
    files,
    denialReason,
    letter: buildLetter(award, docKeys, dates.submitted ?? dates.drafted),
  };
}

const filed = (at: string, ref: string, channel: string, scope: string) =>
  m("us", at, ME, channel, "Request filed", `Filed ${ref} for ${scope}. Sent from Delmar Mechanical.`);

export const REQUESTS: FoiaRequest[] = [
  req(
    15,
    "aw4",
    "Winning proposal and scoring, Gould Hall chiller plant",
    ["proposal", "scoresheets", "notes"],
    "drafting",
    { drafted: "2026-12-04" },
    [m("us", "2026-12-04", ME, "Tender", "Draft saved", "Letter drafted for the proposal, scoresheets and evaluation notes. Review before filing.")],
  ),
  req(
    14,
    "aw1",
    "Winning proposal and pricing, Western Hills re-roofing",
    ["proposal", "scoresheets", "price"],
    "acknowledged",
    { drafted: "2026-11-18", submitted: "2026-11-20", acknowledged: "2026-11-23", due: "2026-12-07" },
    [
      filed("2026-11-20", "FOIA-2026-014", "GovQA portal", "the winning proposal, scoresheets and price proposal"),
      m("agency", "2026-11-23", "Office of Public Information", "GovQA portal", "Request received", "Assigned tracking number PIR-26-1187. We expect to respond within 10 business days of receipt."),
      m("us", "2026-12-02", ME, "GovQA portal", "Scope confirmed", "Confirmed that we want the individual evaluator scoresheets for every offeror, not only the awardee."),
      m("agency", "2026-12-03", "Office of Public Information", "GovQA portal", "Third-party notice sent", "The district notified the awardee that its proposal was requested. The awardee has 10 business days to object."),
    ],
  ),
  req(
    13,
    "aw2",
    "Evaluator scoresheets, McLain High School boiler replacement",
    ["scoresheets", "notes"],
    "submitted",
    { drafted: "2026-11-30", submitted: "2026-12-01", due: "2026-12-16" },
    [filed("2026-12-01", "FOIA-2026-013", "Email", "the evaluator scoresheets and evaluation notes")],
  ),
  req(
    12,
    "aw5",
    "Proposal and contract file, San Antonio VA chiller replacement",
    ["proposal", "price", "contract"],
    "submitted",
    { drafted: "2026-11-11", submitted: "2026-11-12", due: "2026-12-11" },
    [filed("2026-11-12", "FOIA-2026-012", "FOIA public portal", "the winning proposal, price proposal and contract file")],
  ),
  req(
    11,
    "aw10",
    "Proposal and scoring, six-building automation controls",
    ["proposal", "scoresheets", "price", "notes"],
    "acknowledged",
    { drafted: "2026-11-21", submitted: "2026-11-23", acknowledged: "2026-11-24", due: "2026-12-08" },
    [
      filed("2026-11-23", "FOIA-2026-011", "Email", "the winning proposal, scoresheets, price proposal and evaluation notes"),
      m("agency", "2026-11-24", "University Counsel", "Email", "Extension taken", "We are extending the response period by five business days under 5 ILCS 140/3(e) because the request covers a large number of records."),
    ],
  ),
  req(
    10,
    "aw6",
    "Winning proposal and selection memo, Missouri River pump stations",
    ["proposal", "scoresheets", "notes"],
    "acknowledged",
    { drafted: "2026-10-27", submitted: "2026-10-28", acknowledged: "2026-11-02", due: "2026-11-27" },
    [
      filed("2026-10-28", "FOIA-2026-010", "FOIA public portal", "the winning proposal, scoresheets and selection memo"),
      m("agency", "2026-11-02", "Omaha District FOIA Office", "FOIA public portal", "Acknowledgment", "Your request is in the complex processing track. Control number W912DQ-26-F-0211."),
      m("agency", "2026-11-18", "Omaha District FOIA Office", "Email", "Status update", "Your request is still in the queue. We have no estimated completion date."),
      m("us", "2026-12-03", ME, "Email", "Follow-up on overdue response", "The 20 business day response period ended Nov 27. Please send a determination or the written notice of extension."),
    ],
  ),
  req(
    9,
    "aw3",
    "Proposal, scoring and contract, SH-51 culvert rehabilitation",
    ["proposal", "scoresheets", "contract"],
    "fulfilled",
    { drafted: "2026-10-05", submitted: "2026-10-06", acknowledged: "2026-10-09", closed: "2026-11-04", due: "2026-11-05" },
    [
      filed("2026-10-06", "FOIA-2026-009", "Email", "the winning proposal, scoresheets and contract"),
      m("agency", "2026-10-09", "Legal Division", "Email", "Request received", "We are collecting the records. Please allow up to three weeks."),
      m("agency", "2026-11-04", "Legal Division", "Email", "Records produced", "Attached are the records responsive to your request. There is no charge. This closes the request."),
    ],
    [
      { name: "ODOT-26-1884_Redbud-Civil_Technical-Proposal.pdf", size: "18.4 MB", at: "2026-11-04", doc: "proposal" },
      { name: "ODOT-26-1884_Evaluator-Scoresheets_All-Offerors.pdf", size: "2.1 MB", at: "2026-11-04", doc: "scoresheets", note: "Evaluator names redacted" },
      { name: "ODOT-26-1884_Executed-Contract.pdf", size: "3.6 MB", at: "2026-11-04", doc: "contract" },
      { name: "ODOT-26-1884_Amendments-1-to-3.pdf", size: "940 KB", at: "2026-11-04", doc: "contract" },
    ],
    { proposal: "received", scoresheets: "received", contract: "received" },
  ),
  req(
    6,
    "aw7",
    "Proposal, scoresheets and selection memo, federal building elevators",
    ["proposal", "scoresheets", "notes"],
    "fulfilled",
    { drafted: "2026-10-25", submitted: "2026-10-26", acknowledged: "2026-10-28", closed: "2026-11-20", due: "2026-11-23" },
    [
      filed("2026-10-26", "FOIA-2026-006", "FOIA public portal", "the winning proposal, scoresheets and selection memo"),
      m("agency", "2026-10-28", "Region 7 FOIA Requester Service Center", "FOIA public portal", "Acknowledgment", "Tracking number 2027-FOI-00418. Simple track."),
      m("agency", "2026-11-20", "Region 7 FOIA Requester Service Center", "FOIA public portal", "Partial release", "We are releasing the proposal and scoresheets with redactions. The selection memo is withheld in full under Exemption 5 (deliberative process)."),
    ],
    [
      { name: "47PF0026R0021_Summit-Vertical_Proposal_Redacted.pdf", size: "11.2 MB", at: "2026-11-20", doc: "proposal", note: "Redacted under Exemption 4" },
      { name: "47PF0026R0021_Technical-Evaluation-Scoresheets.pdf", size: "1.4 MB", at: "2026-11-20", doc: "scoresheets", note: "Redacted" },
    ],
    { proposal: "received", scoresheets: "received", notes: "withheld" },
  ),
  req(
    8,
    "aw8",
    "Proposal and evaluation notes, data portal remediation",
    ["proposal", "scoresheets", "price", "notes"],
    "denied",
    { drafted: "2026-09-30", submitted: "2026-10-01", acknowledged: "2026-10-05", closed: "2026-10-19" },
    [
      filed("2026-10-01", "FOIA-2026-008", "Email", "the winning proposal, scoresheets, price proposal and evaluation notes"),
      m("agency", "2026-10-05", "Public Information Coordinator", "Email", "Request received", "Logged as PIR-26-0902. We will respond within the statutory period."),
      m("agency", "2026-10-19", "Public Information Coordinator", "Email", "Request denied", "The agency is withholding all requested records under Tex. Gov't Code 552.104 (information related to competition or bidding) and has asked the Attorney General to confirm."),
    ],
    [],
    { proposal: "withheld", scoresheets: "withheld", price: "withheld", notes: "withheld" },
    "The agency cited Tex. Gov't Code 552.104 (information related to competition or bidding) and withheld all four records.",
  ),
  req(
    7,
    "aw9",
    "Proposal and scoresheets, Phase 3 modular classrooms",
    ["proposal", "scoresheets", "price"],
    "appealed",
    { drafted: "2026-10-07", submitted: "2026-10-08", acknowledged: "2026-10-12", closed: "2026-10-28", appealed: "2026-11-09", due: "2026-12-09" },
    [
      filed("2026-10-08", "FOIA-2026-007", "NextRequest portal", "the winning proposal, scoresheets and price proposal"),
      m("agency", "2026-10-12", "Public Records Unit", "NextRequest portal", "Request received", "Request R-48812 is assigned to a records analyst."),
      m("agency", "2026-10-28", "Public Records Unit", "NextRequest portal", "Request denied", "The district declined to release the scoresheets and price proposal, citing the contract's trade secret provisions and the pending protest period."),
      m("us", "2026-11-09", ME, "Letter", "Appeal filed", "Delmar Mechanical asks the General Counsel to reconsider. Prices in an awarded contract are public records, and no protest is pending."),
      m("agency", "2026-11-13", "Office of the General Counsel", "Letter", "Appeal received", "We will answer the appeal in writing by Dec 9, 2026."),
    ],
    [],
    { proposal: "withheld", scoresheets: "withheld", price: "withheld" },
    "The district withheld the scoresheets and price proposal as trade secret material and cited a protest period that has ended.",
  ),
].sort((a, b) => b.ref.localeCompare(a.ref));

export function getRequest(id: string): FoiaRequest | undefined {
  return REQUESTS.find((r) => r.id === id);
}

/* ------------------------------------------------------------------ derived */

export type DueInfo = { days: number | null; label: string; tone: "neutral" | "warning" | "danger"; closed: boolean };

/** Response-clock label for a request: "in 5 days", "9 days overdue", "Closed Nov 4", or "Not filed". */
export function dueInfo(r: FoiaRequest): DueInfo {
  if (r.status === "fulfilled" || r.status === "denied") {
    return { days: null, label: r.closed ? `Closed ${formatDate(r.closed)}` : "Closed", tone: "neutral", closed: true };
  }
  if (r.status === "drafting" || !r.due) return { days: null, label: "Not filed", tone: "neutral", closed: false };
  const d = daysUntil(r.due);
  if (d < 0) return { days: d, label: `${-d} ${-d === 1 ? "day" : "days"} overdue`, tone: "danger", closed: false };
  if (d === 0) return { days: d, label: "due today", tone: "warning", closed: false };
  return { days: d, label: `in ${d} ${d === 1 ? "day" : "days"}`, tone: d <= 3 ? "warning" : "neutral", closed: false };
}

export function lastActivity(r: FoiaRequest): { at: string; text: string; from: Message["from"] } {
  const last = r.messages[r.messages.length - 1];
  return { at: last.at, text: last.subject, from: last.from };
}

export function receivedCount(r: FoiaRequest): number {
  return r.docs.filter((d) => d.state === "received").length;
}

export function addDays(iso: string, count: number, kind: "business" | "calendar"): string {
  const [y, mo, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  let left = count;
  while (left > 0) {
    dt.setUTCDate(dt.getUTCDate() + 1);
    const dow = dt.getUTCDay();
    if (kind === "calendar" || (dow !== 0 && dow !== 6)) left--;
  }
  return dt.toISOString().slice(0, 10);
}

export function nextRequestNumber(all: FoiaRequest[]): number {
  return Math.max(0, ...all.map((r) => Number(r.ref.slice(-3)))) + 1;
}

const SHORT: Record<DocKey, string> = {
  proposal: "proposal",
  scoresheets: "scoresheets",
  price: "pricing",
  notes: "evaluation notes",
  contract: "contract",
};

/** "Proposal, scoresheets and pricing" */
function requestTitle(docs: DocKey[]): string {
  const names = DOC_DEFS.filter((d) => docs.includes(d.key)).map((d) => SHORT[d.key]);
  const text = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? "Records");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function createRequest(all: FoiaRequest[], award: Award, docs: DocKey[], letter: string, file: boolean): FoiaRequest {
  const num = nextRequestNumber(all);
  const rule = RULES[award.jurisdiction];
  const today = REFERENCE_DATE;
  const ref = `FOIA-2026-${String(num).padStart(3, "0")}`;
  const names = DOC_DEFS.filter((d) => docs.includes(d.key)).map((d) => d.label.toLowerCase());
  return {
    id: ref.toLowerCase(),
    ref,
    title: `${requestTitle(docs)}, ${award.title}`,
    awardId: award.id,
    status: file ? "submitted" : "drafting",
    docs: docs.map((key) => ({ key, state: "pending" as DocState })),
    drafted: today,
    submitted: file ? today : undefined,
    due: file ? addDays(today, rule.days, rule.kind) : undefined,
    messages: [
      file
        ? m("us", today, ME, contactFor(award.id).channel, "Request filed", `Filed ${ref} for ${names.join(", ")}. Sent from Delmar Mechanical.`)
        : m("us", today, ME, "Tender", "Draft saved", `Letter drafted for ${names.join(", ")}. Review before filing.`),
    ],
    files: [],
    letter,
  };
}
