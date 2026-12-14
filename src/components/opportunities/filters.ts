import { daysUntil } from "@/lib/format";
import { OPPORTUNITIES, type BuyerLevel, type Opportunity, type OpportunityStatus } from "@/lib/mock-data";

export type SortKey = "score" | "title" | "due" | "value" | "status";
export type SortDir = "asc" | "desc";
export type Tab = "all" | "hot" | "warm" | "review" | "archived";

/** Lead tiers derive from the winnability score unless the user overrides the tier. */
export type Tier = "hot" | "warm" | "cool";
export const HOT_MIN = 80;
export const WARM_MIN = 60;

export interface Filters {
  q: string;
  tab: Tab;
  state: string[];
  agency: string[]; // federal | state | k12 | university | municipal
  naics: string[];
  setAside: string[];
  min: number | null; // dollars
  max: number | null;
  due: "any" | "7" | "30" | "60";
  minScore: number;
  status: string[];
  sort: SortKey;
  dir: SortDir;
}

export const DEFAULT_SORT: { sort: SortKey; dir: SortDir } = { sort: "score", dir: "desc" };

const csv = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const num = (v: string | null) => {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

type Getter = { get(name: string): string | null };

export function parseFilters(p: Getter): Filters {
  const tab = p.get("tab");
  const due = p.get("due");
  const sort = p.get("sort");
  const dir = p.get("dir");
  return {
    q: p.get("q") ?? "",
    tab: tab === "hot" || tab === "warm" || tab === "review" || tab === "archived" ? tab : tab === "recommended" ? "hot" : "all",
    state: csv(p.get("state")),
    agency: csv(p.get("agency")),
    naics: csv(p.get("naics")),
    setAside: csv(p.get("setAside")),
    min: num(p.get("min")),
    max: num(p.get("max")),
    due: due === "7" || due === "30" || due === "60" ? due : "any",
    minScore: Math.max(0, Math.min(100, num(p.get("minScore")) ?? 0)),
    status: csv(p.get("status")),
    sort: sort === "title" || sort === "due" || sort === "value" || sort === "status" || sort === "score" ? sort : DEFAULT_SORT.sort,
    dir: dir === "asc" || dir === "desc" ? dir : DEFAULT_SORT.dir,
  };
}

/** Filter keys that count as "active filters" (not tab, sort). */
export const FILTER_KEYS = ["q", "state", "agency", "naics", "setAside", "min", "max", "due", "minScore", "status"] as const;

export function activeFilterCount(f: Filters): number {
  let n = 0;
  if (f.q) n++;
  n += f.state.length + f.agency.length + f.naics.length + f.setAside.length + f.status.length;
  if (f.min !== null) n++;
  if (f.max !== null) n++;
  if (f.due !== "any") n++;
  if (f.minScore > 0) n++;
  return n;
}

export function agencyType(level: BuyerLevel): string {
  switch (level) {
    case "Federal civilian":
    case "DoD":
      return "federal";
    case "State agency":
      return "state";
    case "K-12 district":
      return "k12";
    case "University":
      return "university";
    default:
      return "municipal";
  }
}

export interface Override {
  status?: OpportunityStatus | "Dismissed";
  saved?: boolean;
  reason?: string;
  /** Explicit lead tier chosen by the user; otherwise derived from the score. */
  tier?: "hot" | "warm";
  /** true: flagged for review. false: explicitly cleared. undefined: derived from `viewed`. */
  review?: boolean;
  /** The user has opened the drawer for this item. */
  viewed?: boolean;
}
export type Overrides = Record<string, Override>;

export function effectiveStatus(o: Opportunity, ov: Overrides): OpportunityStatus | "Dismissed" {
  return ov[o.id]?.status ?? o.status;
}

export function tierOf(o: Opportunity, ov: Overrides): Tier {
  const t = ov[o.id]?.tier;
  if (t) return t;
  return o.score >= HOT_MIN ? "hot" : o.score >= WARM_MIN ? "warm" : "cool";
}

/** Flagged for review, or opened and still undecided (Open or Watching). */
export function inReview(o: Opportunity, ov: Overrides): boolean {
  const x = ov[o.id];
  if (x?.review !== undefined) return x.review;
  const s = effectiveStatus(o, ov);
  return !!x?.viewed && (s === "Open" || s === "Watching");
}

export const TAB_LABEL: Record<Tab, string> = { all: "All leads", hot: "Hot leads", warm: "Warm leads", review: "In review", archived: "Archived" };

/** Every filter except the tab and the archived/active split. */
function matchesFilters(o: Opportunity, f: Filters, ov: Overrides): boolean {
  const status = effectiveStatus(o, ov);
  if (f.status.length && !f.status.includes(status)) return false;
  if (f.q) {
    const hay = `${o.title} ${o.agency} ${o.solicitationId} ${o.naics} ${o.naicsTitle} ${o.place}`.toLowerCase();
    if (!f.q.toLowerCase().split(/s+/).every((w) => hay.includes(w))) return false;
  }
  if (f.state.length && !f.state.includes(o.state)) return false;
  if (f.agency.length && !f.agency.includes(agencyType(o.buyerLevel))) return false;
  if (f.naics.length && !f.naics.includes(o.naics)) return false;
  if (f.setAside.length && !(o.setAsideCode && f.setAside.includes(o.setAsideCode))) return false;
  if (f.min !== null && o.value < f.min) return false;
  if (f.max !== null && o.value > f.max) return false;
  if (f.due !== "any") {
    const d = daysUntil(o.dueDate);
    if (d < 0 || d > Number(f.due)) return false;
  }
  return o.score >= f.minScore;
}

function tabPass(o: Opportunity, tab: Tab, ov: Overrides): boolean {
  if (tab === "hot") return tierOf(o, ov) === "hot";
  if (tab === "warm") return tierOf(o, ov) === "warm";
  if (tab === "review") return inReview(o, ov);
  return true;
}

export function matchesBase(o: Opportunity, f: Filters, ov: Overrides): boolean {
  const archived = effectiveStatus(o, ov) === "Dismissed";
  if (f.tab === "archived") return archived && matchesFilters(o, f, ov);
  if (archived && !f.status.includes("Dismissed")) return false;
  return matchesFilters(o, f, ov) && tabPass(o, f.tab, ov);
}

const STATUS_ORDER: Record<string, number> = { Bidding: 0, Watching: 1, Open: 2, Submitted: 3, Won: 4, Lost: 5, "No-bid": 6, Dismissed: 7 };

export function applyFilters(f: Filters, ov: Overrides, pool: Opportunity[] = OPPORTUNITIES): Opportunity[] {
  const rows = pool.filter((o) => matchesBase(o, f, ov));
  const m = f.dir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    let c = 0;
    switch (f.sort) {
      case "score": c = a.score - b.score; break;
      case "value": c = a.value - b.value; break;
      case "due": c = a.dueDate.localeCompare(b.dueDate); break;
      case "title": c = a.title.localeCompare(b.title); break;
      case "status": c = (STATUS_ORDER[effectiveStatus(a, ov)] ?? 9) - (STATUS_ORDER[effectiveStatus(b, ov)] ?? 9); break;
    }
    return c * m || b.score - a.score;
  });
  return rows;
}

export function tabCounts(f: Filters, ov: Overrides, all: Opportunity[] = OPPORTUNITIES) {
  const live = all.filter((o) => matchesFilters(o, f, ov));
  const active = live.filter((o) => effectiveStatus(o, ov) !== "Dismissed" || f.status.includes("Dismissed"));
  return {
    all: active.length,
    hot: active.filter((o) => tabPass(o, "hot", ov)).length,
    warm: active.filter((o) => tabPass(o, "warm", ov)).length,
    review: active.filter((o) => tabPass(o, "review", ov)).length,
    archived: live.filter((o) => effectiveStatus(o, ov) === "Dismissed").length,
  };
}

/** Apply `patch` to the current params; empty/default values are removed. Returns a query string (no "?"). */
export function buildQuery(current: URLSearchParams, patch: Record<string, string | string[] | number | null | undefined>): string {
  const next = new URLSearchParams(current.toString());
  for (const [k, v] of Object.entries(patch)) {
    const val = Array.isArray(v) ? v.join(",") : v == null ? "" : String(v);
    if (val === "" || (k === "tab" && val === "all") || (k === "due" && val === "any") || (k === "minScore" && val === "0")) next.delete(k);
    else next.set(k, val);
  }
  if (next.get("sort") === DEFAULT_SORT.sort && next.get("dir") === DEFAULT_SORT.dir) {
    next.delete("sort");
    next.delete("dir");
  }
  return next.toString();
}

export const SAVED_VIEWS: { id: string; name: string; query: string }[] = [
  { id: "sv-strong", name: "Strong fits, next 30 days", query: "minScore=75&due=30" },
  { id: "sv-tx-school", name: "Texas schools under $5M", query: "state=TX&agency=k12&max=5000000" },
  { id: "sv-fed-sb", name: "Federal small business", query: "agency=federal&setAside=SB" },
  { id: "sv-facilities", name: "Facilities trades (238220, 236220)", query: "naics=236220,238220" },
];

export const STATUS_FILTER_OPTIONS = ["Open", "Watching", "Bidding", "Submitted", "No-bid", "Won", "Lost", "Dismissed"];
export const STATE_OPTIONS = ["CA", "IL", "NE", "NY", "OK", "TX", "VA"];
