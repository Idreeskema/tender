import { DEALS, type Deal } from "@/components/pipeline/data";
import { PROPOSALS } from "@/components/proposal/data";
import { formatDate } from "@/lib/format";

/* ------------------------------------------------------------------ */
/* Steps                                                               */
/* ------------------------------------------------------------------ */

export const STEPS = [
  { id: "solicitation", label: "Solicitation" },
  { id: "outline", label: "Outline" },
  { id: "context", label: "Context" },
  { id: "draft", label: "Draft" },
  { id: "export", label: "Export" },
] as const;

export const FIRM = "Delmar Mechanical";

/* ------------------------------------------------------------------ */
/* Pursuits (what the firm can write a proposal for)                   */
/* ------------------------------------------------------------------ */

export function pursuits(): Deal[] {
  return DEALS.filter((d) => d.stage === "watch" || d.stage === "bid").sort((a, b) => a.due.localeCompare(b.due));
}

/** Accepts a deal id (d2), a solicitation number, or a proposal id (levee-gate). */
export function findPursuit(key: string | null | undefined): Deal | undefined {
  if (!key) return undefined;
  const k = key.toLowerCase();
  return pursuits().find(
    (d) => d.id.toLowerCase() === k || d.solicitation.toLowerCase() === k || d.proposalId?.toLowerCase() === k,
  );
}

/** Existing workspace that matches the pursuit, else the levee-gate workspace. */
export function workspaceFor(deal: Deal | undefined): string {
  if (!deal) return "levee-gate";
  const hit = deal.proposalId ?? PROPOSALS.find((p) => p.solicitation === deal.solicitation)?.id;
  return hit ?? "levee-gate";
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export type SolFile = { name: string; bytes: number; pages: number };

export function solicitationFile(deal: Deal): SolFile {
  const h = hash(deal.solicitation);
  return {
    name: `${deal.solicitation.replace(/[^A-Za-z0-9]+/g, "-")}_Solicitation.pdf`,
    bytes: 1_400_000 + (h % 3_200_000),
    pages: 52,
  };
}

export function formatBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

/* ------------------------------------------------------------------ */
/* Solicitation requirements and the generated outline                 */
/* ------------------------------------------------------------------ */

export type ReqKind = "Instruction" | "Evaluation" | "Clause" | "Certification";

export type SolReq = {
  id: string;
  /** Clause number, such as L.4.2. */
  ref: string;
  page: number;
  kind: ReqKind;
  quote: string;
};

export type OutlineNode = {
  id: string;
  title: string;
  /** Requirement this entry answers, null for sections the user added. */
  reqId: string | null;
  children: OutlineNode[];
};

const SCOPE: Record<string, string> = {
  d1: "the tear-off, deck repair, and re-roofing sequence for each of the three campuses, including work during the school year",
  d2: "the sequence of gate removals and the crane plan",
  d3: "the controls migration sequence and how occupied clinical areas stay at temperature during cutover",
  d4: "the data migration approach, the cutover plan, and the support model for the statewide system",
  d5: "the staffing plan, supplies, and inspection routine for each floor of the building",
  d6: "the repair sequence for Lot 19 and how traffic is rerouted during construction",
  d7: "post coverage, shift structure, and relief coverage for each security post",
  d8: "the installation sequence, transport and crane logistics, and site coordination for Phase 4",
  d9: "the assessment method, the tools used, and the reporting format for the zero trust review",
  d13: "the modernization sequence for each elevator and how the school keeps access during the work",
};

export function scopeOf(deal: Deal): string {
  return SCOPE[deal.id] ?? "the work described in the statement of work";
}

const isIT = (d: Deal) => d.naics.startsWith("5415");

function setAsideText(deal: Deal): string {
  if (deal.setAside === "Local preference")
    return "Offerors claiming the local vendor preference shall show a business address in the district held for at least one year.";
  return `Offerors shall hold ${deal.setAside} status on the offer due date and attach proof of certification.`;
}

type ReqSpec = SolReq & { title: string; section: string };

function specs(deal: Deal): ReqSpec[] {
  const list: ReqSpec[] = [
    { id: "r1", section: "admin", ref: "L.2", page: 9, kind: "Instruction", title: "Cover letter and offer form", quote: "Submit a signed offer on the solicitation cover form. Offers shall remain valid for 180 days from the due date." },
    { id: "r2", section: "admin", ref: "K.1", page: 44, kind: "Certification", title: "SAM registration and certifications", quote: "Maintain an active SAM registration with current representations and certifications." },
  ];
  if (deal.setAside !== "None") {
    list.push({ id: "r3", section: "admin", ref: "K.4", page: 45, kind: "Certification", title: "Set-aside eligibility", quote: setAsideText(deal) });
  }
  list.push(
    { id: "r4", section: "exec", ref: "L.4.1", page: 30, kind: "Instruction", title: "Executive summary", quote: "Provide an executive summary of no more than two pages that states the offeror's understanding of the requirement and the key benefits of its approach." },
    { id: "r5", section: "tech", ref: "M.2", page: 40, kind: "Evaluation", title: "Technical approach", quote: "Technical approach is evaluated for understanding of the work, soundness of the plan, and risk to the Government." },
    { id: "r6", section: "tech", ref: "L.4.3", page: 31, kind: "Instruction", title: "Approach and sequence", quote: `Describe the technical approach, including ${scopeOf(deal)}.` },
    { id: "r7", section: "tech", ref: "L.4.4", page: 32, kind: "Instruction", title: "Schedule", quote: "Provide a schedule that fits the period of performance stated in Section F." },
    { id: "r8", section: "tech", ref: "L.4.5", page: 33, kind: "Instruction", title: "Key personnel", quote: "Identify key personnel and provide a resume for each. Key personnel shall be committed for the full period of performance." },
    { id: "r9", section: "tech", ref: "L.4.6", page: 33, kind: "Instruction", title: "Quality control", quote: "Provide a quality control plan that names the quality control manager." },
    { id: "r10", section: "tech", ref: "H.9", page: 17, kind: "Clause", title: "Safety plan", quote: "Provide a safety and health plan and name the person responsible for it. Accident prevention measures apply to all work under this contract." },
    { id: "r11", section: "past", ref: "M.3", page: 41, kind: "Evaluation", title: "Past performance", quote: "Past performance is evaluated for recency, relevance, and quality of the referenced projects." },
    { id: "r12", section: "past", ref: "L.4.2", page: 31, kind: "Instruction", title: "References", quote: "Submit no more than three past performance references for work of similar size and complexity completed within the last five years." },
    { id: "r13", section: "price", ref: "L.5.1", page: 35, kind: "Instruction", title: "Pricing", quote: "Submit pricing on the price schedule in Attachment 4. Prices shall be firm for 180 days from the due date." },
    isIT(deal)
      ? { id: "r14", section: "price", ref: "L.5.3", page: 36, kind: "Instruction", title: "Labor categories and rates", quote: "Provide fully burdened hourly rates for each labor category on the price schedule." }
      : { id: "r14", section: "price", ref: "H.3", page: 14, kind: "Clause", title: "Wage determination", quote: "Wages paid shall meet the applicable wage determination attached to the solicitation." },
    { id: "r15", section: "price", ref: "L.5.2", page: 35, kind: "Instruction", title: "Subcontracting plan", quote: "Submit a subcontracting plan if the award exceeds $750,000." },
  );
  return list;
}

const SECTION_TITLES: Record<string, string> = {
  admin: "Administrative response",
  exec: "Executive summary",
  tech: "Technical approach",
  past: "Past performance",
  price: "Pricing",
};
const SECTION_ORDER = ["admin", "exec", "tech", "past", "price"];

/** The section-level requirement is the first one listed for the group; the rest become subsections. */
const SECTION_HEAD: Record<string, string> = { admin: "r1", exec: "r4", tech: "r5", past: "r11", price: "r13" };

export type Solicitation = {
  reqs: SolReq[];
  reqById: Record<string, SolReq>;
  outline: OutlineNode[];
  pageCount: number;
};

export function buildSolicitation(deal: Deal): Solicitation {
  const all = specs(deal);
  const reqs: SolReq[] = all.map((s) => ({ id: s.id, ref: s.ref, page: s.page, kind: s.kind, quote: s.quote }));
  const outline: OutlineNode[] = SECTION_ORDER.map((sec) => {
    const group = all.filter((s) => s.section === sec);
    const head = group.find((s) => s.id === SECTION_HEAD[sec]);
    return {
      id: `s-${sec}`,
      title: SECTION_TITLES[sec],
      reqId: head?.id ?? null,
      children: group
        .filter((s) => s.id !== head?.id)
        .map((s) => ({ id: `c-${s.id}`, title: s.title, reqId: s.id, children: [] })),
    };
  });
  return {
    reqs,
    reqById: Object.fromEntries(reqs.map((r) => [r.id, r])),
    outline,
    pageCount: solicitationFile(deal).pages,
  };
}

/* ------------------------------------------------------------------ */
/* Mock solicitation pages                                             */
/* ------------------------------------------------------------------ */

const FILLER = [
  "Unless otherwise stated, references to the Contracting Officer include the authorized representative named on the cover form.",
  "Proposals that do not address every mandatory item in this section may be rejected without discussion.",
  "Offerors should cross-reference each response to the paragraph number in this solicitation.",
  "Questions about this section shall be submitted in writing before the question deadline on the cover page.",
  "The Government may award without discussions, so the initial proposal should be the offeror's best offer.",
  "Amendments to this section, if any, are listed on page 2 and control over earlier text.",
];

const PAGE_HEADING: Record<string, string> = {
  L: "Section L. Instructions to offerors",
  M: "Section M. Evaluation factors for award",
  H: "Section H. Special contract requirements",
  K: "Section K. Representations and certifications",
};

export type DocPage = {
  page: number;
  heading: string;
  blocks: ({ kind: "filler"; text: string } | { kind: "req"; req: SolReq })[];
};

export function buildPages(reqs: SolReq[]): DocPage[] {
  const pages = Array.from(new Set(reqs.map((r) => r.page))).sort((a, b) => a - b);
  return pages.map((page) => {
    const here = reqs.filter((r) => r.page === page);
    const blocks: DocPage["blocks"] = [{ kind: "filler", text: FILLER[page % FILLER.length] }];
    here.forEach((req, i) => {
      blocks.push({ kind: "req", req });
      blocks.push({ kind: "filler", text: FILLER[(page + i + 1) % FILLER.length] });
    });
    return { page, heading: PAGE_HEADING[here[0].ref[0]] ?? "Solicitation", blocks };
  });
}

export function pageRange(reqs: SolReq[], letter: string): string {
  const p = reqs.filter((r) => r.ref.startsWith(letter)).map((r) => r.page);
  if (p.length === 0) return "";
  return `${Math.min(...p)} to ${Math.max(...p)}`;
}

/* ------------------------------------------------------------------ */
/* Outline tree helpers                                                */
/* ------------------------------------------------------------------ */

export function flattenOutline(outline: OutlineNode[]): OutlineNode[] {
  return outline.flatMap((n) => [n, ...n.children]);
}

export function newId(): string {
  return `n-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/* ------------------------------------------------------------------ */
/* Context step: library suggestions and win themes                    */
/* ------------------------------------------------------------------ */

export type LibraryItem = { id: string; title: string; kind: string; detail: string; suggested: boolean };

export const LIBRARY_SUGGESTIONS: LibraryItem[] = [
  { id: "lib-pp", title: "Gymnasium HVAC replacement, Norman Public Schools", kind: "Past performance", detail: "Completed Nov 2026, $1.38M, CPARS favorable", suggested: true },
  { id: "lib-cap", title: "Corporate capabilities statement", kind: "Boilerplate", detail: "Updated Oct 2026, two pages", suggested: true },
  { id: "lib-safety", title: "Safety program and EMR letter", kind: "Policy", detail: "EMR 0.71, OSHA 30 and CHST credentials", suggested: true },
  { id: "lib-resumes", title: "Key personnel resumes", kind: "Resumes", detail: "Project manager, superintendent, QC manager", suggested: true },
  { id: "lib-qc", title: "Quality control plan, three-phase inspection", kind: "Plan", detail: "Aligned to EM 385-1-1", suggested: false },
  { id: "lib-closeout", title: "Warranty and closeout procedure", kind: "Policy", detail: "One-year warranty, 30-day closeout checklist", suggested: false },
];

export const DEFAULT_LIBRARY = LIBRARY_SUGGESTIONS.filter((l) => l.suggested).map((l) => l.id);

export const WIN_THEMES = [
  "Local crews and presence",
  "Safety record",
  "On-time delivery history",
  "Price discipline",
  "Minimal disruption to operations",
  "Key personnel continuity",
  "Small business partnerships",
  "Warranty and closeout",
];

/* ------------------------------------------------------------------ */
/* Draft                                                               */
/* ------------------------------------------------------------------ */

export type DraftCite = { section: string; page: number; quote: string; document: string; reqId?: string };
export type Paragraph = { id: string; text: string; cites: DraftCite[] };
export type Draft = Record<string, Paragraph[]>;

/** Library item a paragraph draws on, when the firm selected it in the Context step. */
const REQ_LIBRARY: Record<string, string> = { r4: "lib-cap", r8: "lib-resumes", r9: "lib-qc", r10: "lib-safety", r12: "lib-pp", r15: "lib-cap" };

function reqText(id: string, deal: Deal): string {
  const due = formatDate(deal.due);
  switch (id) {
    case "r1":
      return `${FIRM} submits this offer in response to ${deal.solicitation}, ${deal.title}, issued by ${deal.agency}. The offer is signed by an officer authorized to bind the company and remains valid for 180 days from the ${due} due date.`;
    case "r2":
      return `${FIRM} holds an active SAM registration with current representations and certifications. Our UEI and CAGE code appear on the offer form.`;
    case "r3":
      return `${FIRM} qualifies under the ${deal.setAside} requirement stated in Section K. Proof of status is attached as Appendix B.`;
    case "r4":
      return `${FIRM} understands that ${deal.agency} needs this work finished on schedule and without disruption to the people who use the facility. Our approach is built around ${scopeOf(deal)}. We have performed comparable work for public owners since 2011, and the key staff named in this proposal have worked together on the last six projects.`;
    case "r5":
      return `This section describes how ${FIRM} will perform the work and how each element answers the evaluation factors in Section M.`;
    case "r6":
      return `Our approach covers ${scopeOf(deal)}. Work is planned in phases so that no phase starts before the prior one has been inspected and accepted, and the ${deal.agency} point of contact approves the phase plan at kickoff.`;
    case "r7":
      return `The schedule fits the period of performance in Section F and holds two weeks of float before final acceptance. We report progress against the baseline every Friday.`;
    case "r8":
      return `Our project manager and superintendent are committed for the full period of performance. Resumes are in Appendix A. Neither will be replaced without the Contracting Officer's written consent.`;
    case "r9":
      return `Our quality control manager reports to the company president, not to the project manager. Three-phase inspections (preparatory, initial, follow-up) are documented for every definable feature of work.`;
    case "r10":
      return `Our safety lead holds OSHA 30 and CHST credentials, and our experience modification rate is 0.71. The safety plan is attached as Appendix C and is reviewed with every new worker before they start.`;
    case "r11":
      return `${FIRM}'s past performance is recent, relevant, and rated favorably. Each reference in this section falls within the last five years and is similar in size and complexity to this requirement.`;
    case "r12":
      return `We submit three references. 1. Gymnasium HVAC replacement, Norman Public Schools, completed Nov 2026, $1.38M. 2. Boiler plant replacement, Moore Public Schools, completed 2025, $2.1M. 3. Chiller plant upgrade, VA Oklahoma City, completed 2024, $1.7M.`;
    case "r13":
      return `Pricing follows the structure of the price schedule in Attachment 4. Prices are firm for 180 days from ${due}.`;
    case "r14":
      return isIT(deal)
        ? `Fully burdened hourly rates are shown for each labor category, with a not-to-exceed ceiling for the base period.`
        : `Labor is priced at the wage determination attached to the solicitation. Fringe and burden are shown on the price schedule.`;
    case "r15":
      return `${FIRM} will submit a subcontracting plan with its offer and commits to place at least 40 percent of subcontracted work with small businesses.`;
    default:
      return `${FIRM} addresses this requirement in the sections that follow.`;
  }
}

const ALT_TAIL = [
  "We confirm each commitment in writing at kickoff.",
  "Progress against this commitment is reported to the Contracting Officer every week.",
  "Any change is raised with the Contracting Officer before it is made.",
];

let pid = 0;
const para = (text: string, cites: DraftCite[]): Paragraph => ({ id: `p-${Date.now().toString(36)}-${++pid}`, text, cites });

export type DraftContext = {
  deal: Deal;
  sol: Solicitation;
  libraryIds: string[];
  themes: string[];
  context: string;
  fileName: string;
};

export function draftNode(node: OutlineNode, ctx: DraftContext, variant = 0, first = false): Paragraph[] {
  const { deal, sol, libraryIds, themes } = ctx;
  const req = node.reqId ? sol.reqById[node.reqId] : undefined;
  const out: Paragraph[] = [];
  if (!req) {
    out.push(
      para(
        `${FIRM} will address ${node.title.toLowerCase()} here. Add the points this section must cover, then use Regenerate to draft it again.`,
        [{ section: "Library", page: 1, quote: "Corporate capabilities statement", document: "Corporate capabilities statement" }],
      ),
    );
    return out;
  }
  let text = reqText(req.id, deal);
  if (variant > 0) text = `${text} ${ALT_TAIL[(variant - 1) % ALT_TAIL.length].replace("the Contracting Officer", deal.agency)}`;
  const cites: DraftCite[] = [
    { section: `Sec. ${req.ref}`, page: req.page, quote: req.quote, document: ctx.fileName, reqId: req.id },
  ];
  const libId = REQ_LIBRARY[req.id];
  const lib = libId && libraryIds.includes(libId) ? LIBRARY_SUGGESTIONS.find((l) => l.id === libId) : undefined;
  if (lib) cites.push({ section: "Library", page: 1, quote: `${lib.title}. ${lib.detail}.`, document: lib.title });
  out.push(para(text, cites));
  if (first && themes.length > 0) {
    out.push(
      para(
        `This proposal rests on ${themes.length === 1 ? "one theme" : `${themes.length} themes`}: ${themes.map((t) => t.toLowerCase()).join(", ")}. Each section ties back to ${themes.length === 1 ? "it" : "them"}.`,
        [{ section: "Context", page: 1, quote: "Win themes chosen in the Context step.", document: "Your context notes" }],
      ),
    );
  }
  return out;
}

export function generateDraft(outline: OutlineNode[], ctx: DraftContext): Draft {
  const draft: Draft = {};
  // Win themes go in the executive summary if it is still there, else in the first section.
  const themeTarget = (outline.find((s) => s.reqId === "r4") ?? outline[0])?.id;
  outline.forEach((section) => {
    draft[section.id] = draftNode(section, ctx, 0, section.id === themeTarget);
    section.children.forEach((c) => {
      draft[c.id] = draftNode(c, ctx);
    });
  });
  return draft;
}

export function wordsIn(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function draftWordCount(draft: Draft | null, outline: OutlineNode[]): number {
  if (!draft) return 0;
  return flattenOutline(outline).reduce((n, node) => n + (draft[node.id] ?? []).reduce((m, p) => m + wordsIn(p.text), 0), 0);
}

/** Requirements that still have an outline entry answering them. */
export function addressedCount(outline: OutlineNode[], reqs: SolReq[]): number {
  const linked = new Set(flattenOutline(outline).map((n) => n.reqId));
  return reqs.filter((r) => linked.has(r.id)).length;
}
