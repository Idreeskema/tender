import {
  getContent,
  type Criterion,
  type ProposalContent,
  type Proposal,
  type Requirement,
  type SectionId,
} from "@/components/proposal/data";

export type Evaluator = {
  id: string;
  name: string;
  /** Column heading in the criterion matrix. */
  short: string;
  /** The one-line question this persona asks of every proposal. */
  question: string;
  /** Points added to or taken from every criterion score. */
  offset: number;
  /** How much each section counts toward this persona's overall score. */
  emphasis: Record<SectionId, number>;
  praise: string;
  concern: string;
};

export const EVALUATORS: Evaluator[] = [
  {
    id: "procurement",
    name: "Skeptical procurement reviewer",
    short: "Procurement",
    question: "Does every claim trace back to a clause in the solicitation?",
    offset: -5,
    emphasis: { exec: 1, tech: 1.2, past: 1.3, price: 0.8 },
    praise: "The clause is cited in the text, so the claim can be checked quickly.",
    concern: "As written, a reviewer cannot verify the claim and would mark the clause unmet.",
  },
  {
    id: "owner",
    name: "Pragmatic program owner",
    short: "Program owner",
    question: "Can this team deliver on the schedule it is promising?",
    offset: 0,
    emphasis: { exec: 1.2, tech: 1.4, past: 1, price: 0.7 },
    praise: "It reads like something a delivery team could execute on the stated dates.",
    concern: "A program owner would not accept this without a named person and a date.",
  },
  {
    id: "budget",
    name: "Cost-focused budget officer",
    short: "Budget officer",
    question: "Is the price realistic, complete and easy to defend?",
    offset: -2,
    emphasis: { exec: 0.7, tech: 0.8, past: 0.8, price: 1.8 },
    praise: "It leaves little room for a cost surprise after award.",
    concern: "A budget officer would flag this as a likely change order or scope gap.",
  },
  {
    id: "enduser",
    name: "End-user advocate",
    short: "End user",
    question: "Will the people who use the result be well served?",
    offset: 3,
    emphasis: { exec: 1.3, tech: 1.2, past: 0.9, price: 0.6 },
    praise: "The people affected can tell what changes for them.",
    concern: "Readers who depend on the result get no sense of how it will work for them.",
  },
  {
    id: "admin",
    name: "Risk-averse administrator",
    short: "Administrator",
    question: "What could go wrong, and who carries the risk?",
    offset: -6,
    emphasis: { exec: 1, tech: 1, past: 1.5, price: 1 },
    praise: "It lowers the chance of a protest or a failed inspection.",
    concern: "An administrator would treat this as an open risk with no owner.",
  },
  {
    id: "gatekeeper",
    name: "Technical gatekeeper",
    short: "Technical",
    question: "Is the method sound enough to pass on engineering merit?",
    offset: -3,
    emphasis: { exec: 0.6, tech: 2, past: 1, price: 0.6 },
    praise: "The method is specific enough to be judged as engineering.",
    concern: "A technical reviewer would score this as unproven until the method is shown.",
  },
];

export const DEFAULT_EVALUATORS = ["procurement", "owner", "budget"];

export type Band = "Strong" | "Fair" | "Weak" | "Unlikely";

export function band(score: number): Band {
  if (score >= 75) return "Strong";
  if (score >= 50) return "Fair";
  if (score >= 25) return "Weak";
  return "Unlikely";
}

export type Finding = {
  sectionId: SectionId;
  sectionTitle: string;
  /** Cite as printed in the draft, such as "2.3". */
  cite: string;
  before: string;
  /** Solicitation clause shown in mono, when the finding is about one. */
  ref?: string;
  after: string;
  page?: number;
  quote?: string;
  /** Clause number, for the citation popover. */
  clause?: string;
};

export type EvaluatorResult = {
  evaluator: Evaluator;
  overall: number;
  byCriterion: Record<SectionId, number>;
  worked: Finding[];
  fix: Finding[];
};

export type Report = {
  content: ProposalContent;
  results: EvaluatorResult[];
  average: number;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic value in [0, 1) for a string seed. */
export function seeded(seed: string): number {
  let t = (hash(seed) + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

const PLACEHOLDER = /\[NEEDS INPUT[^\]]*\]/g;

function openItems(body: string): number {
  return (body.match(PLACEHOLDER) ?? []).length;
}

function sectionOf(content: ProposalContent, id: SectionId) {
  return content.sections.find((s) => s.id === id)!;
}

const VERB: Record<"partial" | "missing" | "unclear", string> = {
  partial: "only partly answers",
  missing: "has no answer for",
  unclear: "does not clearly answer",
};

function pickEvaluators(ids: string[]): Evaluator[] {
  return EVALUATORS.filter((e) => ids.includes(e.id));
}

export function buildReport(proposal: Proposal, selected: string[]): Report {
  const content = getContent(proposal.id);
  const evaluators = pickEvaluators(selected);
  const results = evaluators.map((ev) => scoreEvaluator(proposal.id, content, ev));
  const average = results.length ? Math.round(results.reduce((a, r) => a + r.overall, 0) / results.length) : 0;
  return { content, results, average };
}

function scoreEvaluator(pid: string, content: ProposalContent, ev: Evaluator): EvaluatorResult {
  const byCriterion = {} as Record<SectionId, number>;
  for (const c of content.criteria) {
    const body = sectionOf(content, c.id).body;
    const jitter = (seeded(`${pid}:${ev.id}:${c.id}`) - 0.5) * 14;
    byCriterion[c.id] = clamp(Math.round(c.base + ev.offset + jitter - 2 * openItems(body)), 18, 96);
  }
  let num = 0;
  let den = 0;
  for (const c of content.criteria) {
    const w = c.weight * ev.emphasis[c.id];
    num += w * byCriterion[c.id];
    den += w;
  }
  const overall = Math.round(num / den);

  const rank = (c: { sectionId: SectionId; key: string }) =>
    ev.emphasis[c.sectionId] * 10 + seeded(`${pid}:${ev.id}:${c.key}`) * 6;

  type Cand = { sectionId: SectionId; key: string; req?: Requirement; open?: number };
  const toFinding = (cand: Cand, kind: "worked" | "fix"): Finding => {
    const sec = sectionOf(content, cand.sectionId);
    if (cand.req) {
      const req = cand.req;
      const cite = req.proposalCite ?? sec.cite;
      const base = { sectionId: sec.id, sectionTitle: sec.title, cite, ref: req.ref, page: req.page, quote: req.text, clause: req.ref };
      if (kind === "worked") {
        return { ...base, before: `Section ${cite} answers clause `, after: `. ${ev.praise}` };
      }
      const verb = VERB[req.status as "partial" | "missing" | "unclear"];
      return { ...base, before: `Section ${cite} ${verb} clause `, after: `. ${ev.concern}` };
    }
    const n = cand.open ?? 0;
    return {
      sectionId: sec.id,
      sectionTitle: sec.title,
      cite: sec.cite,
      before: `Section ${sec.cite} still has ${n} open input ${n === 1 ? "item" : "items"} that a reviewer will read as blanks. `,
      after: ev.concern,
    };
  };

  const workedCands: Cand[] = content.requirements
    .filter((r) => r.status === "met" && r.section)
    .map((r) => ({ sectionId: r.section!, key: `w:${r.id}`, req: r }));
  const fixCands: Cand[] = [
    ...content.requirements
      .filter((r) => r.status !== "met" && r.section)
      .map((r) => ({ sectionId: r.section!, key: `f:${r.id}`, req: r })),
    ...content.sections
      .filter((s) => openItems(s.body) > 0)
      .map((s) => ({ sectionId: s.id, key: `o:${s.id}`, open: openItems(s.body) })),
  ];

  const top = (cands: Cand[]) => [...cands].sort((a, b) => rank(b) - rank(a)).slice(0, 2);
  const worked = top(workedCands).map((c) => toFinding(c, "worked"));
  let fix = top(fixCands).map((c) => toFinding(c, "fix"));

  if (worked.length === 0) {
    const best = [...content.criteria].sort((a, b) => byCriterion[b.id] - byCriterion[a.id])[0];
    const sec = sectionOf(content, best.id);
    worked.push({ sectionId: sec.id, sectionTitle: sec.title, cite: sec.cite, before: `Section ${sec.cite} is the strongest part of the draft. `, after: ev.praise });
  }
  if (fix.length === 0) {
    const worst = [...content.criteria].sort((a, b) => byCriterion[a.id] - byCriterion[b.id])[0];
    const sec = sectionOf(content, worst.id);
    fix = [
      {
        sectionId: sec.id,
        sectionTitle: sec.title,
        cite: sec.cite,
        before: `Section ${sec.cite} scored lowest. Add one measurable result so this reviewer has something to credit. `,
        after: ev.concern,
      },
    ];
  }

  return { evaluator: ev, overall, byCriterion, worked, fix };
}

/** Criteria this persona weighs most for the given proposal, heaviest first. */
export function focusCriteria(ev: Evaluator, criteria: Criterion[], count = 2): Criterion[] {
  return [...criteria].sort((a, b) => b.weight * ev.emphasis[b.id] - a.weight * ev.emphasis[a.id]).slice(0, count);
}

export type StageLabels = string[];

export function stagesFor(ev: Evaluator, content: ProposalContent): StageLabels {
  const l = content.groupOrder.find((g) => g.endsWith(" L")) ?? content.groupOrder[0];
  const m = content.groupOrder.find((g) => g.endsWith(" M"));
  const focus = focusCriteria(ev, content.criteria, 1)[0];
  return [
    `Reading ${l}`,
    "Reading your draft, section by section",
    `Scoring ${focus.name.toLowerCase()}`,
    m ? `Checking claims against ${m}` : "Checking claims against the evaluation criteria",
    "Writing findings",
  ];
}

/** Mock file size, stable per proposal. */
export function mockFileSize(pid: string): string {
  return `${(1.8 + seeded(`${pid}:size`) * 1.6).toFixed(1)} MB`;
}

export function mockFileName(proposal: Proposal): string {
  return `${proposal.id}-proposal-v${proposal.version}.docx`;
}
