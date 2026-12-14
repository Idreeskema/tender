import { OPPORTUNITIES } from "@/lib/mock-data";
import { daysUntil, formatCurrencyCompact, formatDateShort } from "@/lib/format";
import { DEALS, STAGES, dueDays, weightedValue, type Deal, type Stage } from "@/components/pipeline/data";

/** Local mock data for the Overview screen. Mirrors the shared 12-opportunity seed in DESIGN_BRIEF.md. */

export interface Match {
  id: string;
  sol: string;
  title: string;
  agency: string;
  due: string;
  value: number;
  score: number;
  setAside?: string;
  firstSeen: string;
}

export const newMatches: Match[] = [
  { id: "o1", sol: "RFP 26-0418", title: "Roof replacement, three elementary campuses", agency: "Fort Worth ISD", due: "2026-12-19", value: 1_800_000, score: 91, firstSeen: "6:12 AM" },
  { id: "o3", sol: "36C25727Q0112", title: "HVAC controls upgrade, Temple VA Medical Center", agency: "VA Network Contracting Office 17", due: "2026-12-28", value: 865_000, score: 83, setAside: "SDVOSB", firstSeen: "6:40 AM" },
  { id: "o4", sol: "TEA-RFO-2027-009", title: "Statewide student information system migration support", agency: "Texas Education Agency", due: "2027-01-15", value: 3_100_000, score: 74, firstSeen: "7:05 AM" },
];

export interface Deadline {
  id: string;
  sol: string;
  title: string;
  agency: string;
  due: string;
  time: string;
  value: number;
  status: string;
  step?: string;
}

/** Closing in the next 30 days among pursuits, watched and open matches, from the shared seed. */
export const dueThisWeek: Deadline[] = OPPORTUNITIES.filter(
  (o) => ["Watching", "Bidding", "Open"].includes(o.status) && daysUntil(o.dueDate) >= 0 && daysUntil(o.dueDate) <= 30,
)
  .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  .map((o) => ({
    id: o.id,
    sol: o.solicitationId,
    title: o.title,
    agency: o.agencyShort,
    due: o.dueDate,
    time: o.dueTime,
    value: o.value,
    status: o.status,
    step: (() => {
      const k = o.keyDates.find((d) => d.label !== "Proposals due" && d.label !== "Quotes due" && daysUntil(d.date) >= 0);
      return k ? `${k.label} ${formatDateShort(k.date)}` : undefined;
    })(),
  }));

export interface Amendment {
  id: string;
  sol: string;
  title: string;
  agency: string;
  amendment: string;
  detected: string;
  changes: { field: string; before: string; after: string }[];
}

export const amendments: Amendment[] = [
  {
    id: "a1",
    sol: "W912DQ-27-R-0041",
    title: "Levee gate rehabilitation, Fort Calhoun, NE",
    agency: "USACE Omaha District",
    amendment: "Amendment 2",
    detected: "7:18 AM",
    changes: [
      { field: "Proposals due", before: "Jan 15, 2027, 4:00 PM CT", after: "Jan 22, 2027, 4:00 PM CT" },
      { field: "Bid bond (Section L.7)", before: "10% of bid price", after: "20% of bid price" },
    ],
  },
  {
    id: "a2",
    sol: "47PF0027R0009",
    title: "Janitorial services, Fritz G. Lanham Federal Building",
    agency: "GSA Public Buildings Service, Region 7",
    amendment: "Amendment 1",
    detected: "Yesterday, 4:52 PM",
    changes: [{ field: "Site visit", before: "Dec 10, 2026, 10:00 AM CT", after: "Dec 14, 2026, 10:00 AM CT" }],
  },
];

/* Pipeline: derived from the same deals the Pipeline page uses, so both pages show the same figures. */

const sumValue = (list: Deal[]) => list.reduce((a, d) => a + d.value, 0);
const openDeals = DEALS.filter((d) => d.stage === "watch" || d.stage === "bid");

/** Same formulas as the Pipeline page header: weighted excludes No-bid; open is Watch plus Bid. */
export const pipelineTotals = {
  weighted: DEALS.filter((d) => d.stage !== "nobid").reduce((a, d) => a + weightedValue(d), 0),
  openValue: sumValue(openDeals),
  openCount: openDeals.length,
};

/** Stage order follows the board: Watch, Bid, Submitted, Won, then No-bid. */
export const pipeline = (["watch", "bid", "submitted", "won", "nobid"] as Stage[]).map((id) => {
  const list = DEALS.filter((d) => d.stage === id);
  return { id, stage: STAGES.find((s) => s.id === id)!.label, count: list.length, value: sumValue(list) };
});

export type StatKey = "open" | "matches" | "pipeline" | "median";
export type Period = "7d" | "30d";

export interface Stat {
  key: StatKey;
  label: string;
  value: string;
  note: string;
  href: string;
  /** Percent change per period (mock). `neutral` stats are not good or bad when they move. */
  change: Record<Period, number>;
  neutral?: boolean;
}

export const stats: Stat[] = [
  { key: "open", label: "Open in your states", value: "1,284", note: "37 more than last week", href: "/opportunities", change: { "7d": 3, "30d": 8.4 } },
  { key: "matches", label: "Matches scoring 70 or higher", value: "38", note: "7 new today", href: "/opportunities?minScore=70", change: { "7d": 22.6, "30d": 11.8 } },
  {
    key: "pipeline",
    label: "Weighted pipeline",
    value: formatCurrencyCompact(pipelineTotals.weighted),
    note: `${pipelineTotals.openCount} active pursuits, ${formatCurrencyCompact(pipelineTotals.openValue)} open`,
    href: "/pipeline",
    change: { "7d": 4.2, "30d": 12.5 },
  },
  { key: "median", label: "Median days to due date", value: "23", note: "Across your open matches", href: "/opportunities?sort=due&dir=asc", change: { "7d": -8, "30d": -14.8 }, neutral: true },
];

/** Agencies in the pipeline ranked by weighted value (same weights as the Pipeline page). */
export interface AgencyRow {
  name: string;
  deals: number;
  pursued: number;
  weighted: number;
  status: "Active" | "Watching" | "No-bid";
}

export const topAgencies: AgencyRow[] = (() => {
  const by = new Map<string, Deal[]>();
  for (const d of DEALS) by.set(d.agency, [...(by.get(d.agency) ?? []), d]);
  return [...by.entries()]
    .map(([name, list]) => {
      const live = list.filter((d) => d.stage !== "nobid");
      const status: AgencyRow["status"] = live.length === 0 ? "No-bid" : live.some((d) => d.stage !== "watch") ? "Active" : "Watching";
      return { name, deals: list.length, pursued: sumValue(live), weighted: live.reduce((a, d) => a + weightedValue(d), 0), status };
    })
    .sort((a, b) => b.weighted - a.weighted)
    .slice(0, 5);
})();

/** Opportunities matching the profile, by due week (week beginning Monday). */
export const dueWeeks = [
  { week: "Dec 7", count: 19 },
  { week: "Dec 14", count: 34 },
  { week: "Dec 21", count: 21 },
  { week: "Dec 28", count: 11 },
  { week: "Jan 4", count: 27 },
  { week: "Jan 11", count: 41 },
  { week: "Jan 18", count: 38 },
  { week: "Jan 25", count: 24 },
];

export interface Coverage {
  state: string;
  code: string;
  sources: number;
  open: number;
  checked: string;
  status: "fresh" | "delayed";
  note?: string;
}

export const coverage: Coverage[] = [
  { state: "Texas", code: "TX", sources: 214, open: 812, checked: "7:42 AM", status: "fresh" },
  { state: "Oklahoma", code: "OK", sources: 61, open: 196, checked: "7:42 AM", status: "fresh" },
  { state: "Louisiana", code: "LA", sources: 58, open: 163, checked: "5:10 AM", status: "delayed", note: "Louisiana Procurement portal timed out at 7:42 AM; last good read 5:10 AM." },
  { state: "New Mexico", code: "NM", sources: 33, open: 113, checked: "7:41 AM", status: "fresh" },
];

/* Briefing: everything the "needs you today" rows say is derived from the shared seed or the amendments above. */

export const asOf = { date: "Sunday, Dec 6", time: "7:42 AM ET" };

/** New matches since yesterday that score 70 or higher, and how many matches score 70 or higher in total. */
export const NEW_MATCH_COUNT = 7;
export const STRONG_MATCH_COUNT = 38;

/** Pursuits in Bid that close within 30 days, soonest first. */
export const closingBids = DEALS.filter((d) => d.stage === "bid" && dueDays(d) >= 0 && dueDays(d) <= 30)
  .sort((a, b) => a.due.localeCompare(b.due))
  .map((d) => ({ id: d.id, sol: d.solicitation, agency: d.agency, title: d.title, due: d.due, days: dueDays(d), value: d.value }));

/** Bonding line against the 20% bid bond the amended levee solicitation now asks for. */
export const bonding = { line: 3_000_000, required: 840_000 };

/** The four other agencies behind this morning's new matches (the top three are listed in full). */
export const moreAgencies = [
  { name: "Tulsa Public Schools", short: "Tulsa" },
  { name: "University of Oklahoma", short: "OU" },
  { name: "Norman Public Schools", short: "Norman" },
  { name: "Oklahoma Dept. of Transportation", short: "ODOT" },
];
