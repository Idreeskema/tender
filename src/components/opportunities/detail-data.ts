import { daysUntil, formatDate } from "@/lib/format";
import type { Opportunity, Requirement } from "@/lib/mock-data";

export type ReqKind = "Mandatory" | "Evaluation" | "Format";

export function reqKind(r: Requirement): ReqKind {
  if (/page limit|pages|font|margin|format|volume|electronic|file size|pdf/i.test(r.text)) return "Format";
  if (r.ref.startsWith("M")) return "Evaluation";
  return r.mandatory ? "Mandatory" : "Evaluation";
}

export interface DocFile {
  name: string;
  kind: string;
  pages: number | null;
  added: string;
}

export function documentsFor(o: Opportunity): DocFile[] {
  const main = o.sources[0]?.document ?? `${o.solicitationId}.pdf`;
  const docs: DocFile[] = [
    { name: main, kind: "Solicitation", pages: Math.max(...o.sources.map((s) => s.page)) + 18, added: o.postedDate },
  ];
  for (let i = 1; i <= o.amendments; i++) {
    docs.push({
      name: `${o.solicitationId} Amendment ${i}.pdf`,
      kind: "Amendment",
      pages: 2 + i,
      added: o.keyDates[0]?.date ?? o.postedDate,
    });
  }
  docs.push({ name: "Attachment 1 Price schedule.xlsx", kind: "Attachment", pages: null, added: o.postedDate });
  docs.push({ name: "Attachment 2 Wage determination.pdf", kind: "Attachment", pages: 11, added: o.postedDate });
  docs.push({ name: "Attachment 3 Site drawings.pdf", kind: "Attachment", pages: 24, added: o.postedDate });
  return docs;
}

/** Deterministic illustrative buyer stats derived from the opportunity id. */
export function buyerStats(o: Opportunity) {
  let h = 0;
  for (const c of o.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = (n: number, lo: number, hi: number) => lo + ((h >>> n) % (hi - lo + 1));
  return {
    awards36: r(1, 9, 41),
    smallBizShare: r(5, 28, 74),
    medianAward: Math.round((o.value * (0.7 + r(3, 0, 30) / 100)) / 1000) * 1000,
    avgBidders: r(7, 3, 9),
    medianDaysToAward: r(9, 38, 96),
    incumbent: r(11, 0, 1) === 1,
  };
}

export function timelineFor(o: Opportunity) {
  const items = [
    { label: "Solicitation posted", date: o.postedDate },
    ...o.keyDates.map((k) => ({ label: k.label, date: k.date })),
    ...Array.from({ length: o.amendments }, (_, i) => ({
      label: `Amendment ${i + 1} issued`,
      date: o.keyDates[0]?.date ?? o.postedDate,
    })),
  ];
  return items
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((i) => ({ ...i, formatted: formatDate(i.date), days: daysUntil(i.date) }));
}
