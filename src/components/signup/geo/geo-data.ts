import { STATES, stateName } from "../data";
import type { Geo, PriorityLoc } from "../state";
import { METROS, metroById } from "./metros";
import { STATE_GEO } from "./us-geo";

export type CountyRow = [fips: string, name: string];
export type CountyMap = Record<string, CountyRow[]>;

let pending: Promise<CountyMap> | undefined;
/** Lazy-loads the county list (about 60 KB) on first use. */
export function loadCounties(): Promise<CountyMap> {
  pending ??= import("./counties.json").then((m) => ((m as unknown as { default?: CountyMap }).default ?? m) as unknown as CountyMap);
  return pending;
}

export const totalCounties = (code: string) => STATE_GEO[code]?.n ?? 0;

/** "Harris County" / "Orleans Parish" / "Anchorage". */
export function countyName(state: string, name: string): string {
  if (state === "LA") return `${name} Parish`;
  if (state === "AK" || state === "DC") return name;
  return `${name} County`;
}
export const countyLabel = (state: string, name: string) => `${countyName(state, name)}, ${state}`;

export type SearchHit = { kind: "state" | "county" | "metro"; id: string; state: string; label: string; sub?: string };

const norm = (s: string) => s.toLowerCase().replace(/[.']/g, "");

/** Search states, counties (needs the loaded list) and metros. */
export function searchGeo(q: string, counties: CountyMap | null, limit = 5): SearchHit[] {
  const t = norm(q.trim());
  if (!t) return [];
  const out: SearchHit[] = [];
  const states = STATES.filter((s) => norm(s.name).includes(t) || s.code.toLowerCase() === t)
    .sort((a, b) => Number(!norm(a.name).startsWith(t)) - Number(!norm(b.name).startsWith(t)))
    .slice(0, limit);
  for (const s of states) out.push({ kind: "state", id: s.code, state: s.code, label: s.name, sub: "State" });
  const metros = METROS.filter((m) => norm(m.name).includes(t)).slice(0, limit);
  for (const m of metros) out.push({ kind: "metro", id: m.id, state: Object.keys(m.parts)[0], label: m.name, sub: "Metro area" });
  if (counties) {
    const hits: SearchHit[] = [];
    // "harris, tx" or "harris tx" narrows to a state.
    const m = t.match(/^(.*?)[ ,]+([a-z]{2})$/);
    const [nameQ, stQ] = m && STATE_GEO[m[2].toUpperCase()] ? [m[1].trim(), m[2].toUpperCase()] : [t, ""];
    for (const code of Object.keys(counties)) {
      if (stQ && code !== stQ) continue;
      for (const [fips, name] of counties[code]) {
        const n = norm(name);
        if (n.startsWith(nameQ) || (nameQ.length > 2 && n.includes(nameQ))) hits.push({ kind: "county", id: fips, state: code, label: countyLabel(code, name), sub: stateName(code) });
        else if (norm(countyName(code, name)).startsWith(nameQ)) hits.push({ kind: "county", id: fips, state: code, label: countyLabel(code, name), sub: stateName(code) });
      }
    }
    hits.sort((a, b) => Number(!norm(a.label).startsWith(nameQ)) - Number(!norm(b.label).startsWith(nameQ)) || a.label.localeCompare(b.label));
    out.push(...hits.slice(0, limit + 2));
  }
  return out;
}

/** Resolve a metro to county FIPS lists per state. */
export function metroCounties(metroId: string, counties: CountyMap): Record<string, string[]> {
  const m = metroById(metroId);
  const res: Record<string, string[]> = {};
  if (!m) return res;
  for (const [st, names] of Object.entries(m.parts)) {
    res[st] = (counties[st] ?? []).filter(([, n]) => names.includes(n)).map(([f]) => f);
  }
  return res;
}

/* Required-location edits ------------------------------------------------ */

export function isCovered(g: Geo, hit: SearchHit): boolean {
  if (hit.kind === "state") return g.states.includes(hit.id);
  if (hit.kind === "county") return g.states.includes(hit.state) && (!g.counties[hit.state] || g.counties[hit.state].includes(hit.id));
  const m = metroById(hit.id);
  return !!m && Object.keys(m.parts).some((s) => g.states.includes(s));
}

function addCounties(g: Geo, st: string, fips: string[]): Geo {
  if (!g.states.includes(st)) {
    const all = fips.length >= totalCounties(st);
    const counties = { ...g.counties };
    if (all) delete counties[st]; else counties[st] = fips;
    return { ...g, states: [...g.states, st], counties };
  }
  const cur = g.counties[st];
  if (!cur) return g; // whole state already selected
  const merged = Array.from(new Set([...cur, ...fips]));
  const counties = { ...g.counties };
  if (merged.length >= totalCounties(st)) delete counties[st]; else counties[st] = merged;
  return { ...g, counties };
}

export function addRequired(g: Geo, hit: SearchHit, counties: CountyMap | null): Geo {
  let next: Geo = g;
  if (hit.kind === "state") {
    if (!g.states.includes(hit.id)) next = { ...g, states: [...g.states, hit.id] };
    const c = { ...next.counties }; delete c[hit.id];
    next = { ...next, counties: c };
  } else if (hit.kind === "county") {
    next = addCounties(g, hit.state, [hit.id]);
  } else if (counties) {
    for (const [st, fips] of Object.entries(metroCounties(hit.id, counties))) if (fips.length) next = addCounties(next, st, fips);
  }
  return pruneGeo(next);
}

export function removeState(g: Geo, code: string): Geo {
  const c = { ...g.counties }; delete c[code];
  return pruneGeo({ ...g, states: g.states.filter((s) => s !== code), counties: c });
}

export function setCounties(g: Geo, code: string, fips: string[]): Geo {
  const c = { ...g.counties };
  if (fips.length >= totalCounties(code)) delete c[code]; else c[code] = fips;
  return pruneGeo({ ...g, counties: c });
}

export function toggleState(g: Geo, code: string): Geo {
  return g.states.includes(code) ? removeState(g, code) : { ...g, states: [...g.states, code] };
}

/** Priority picks must stay inside the required locations. */
export function pruneGeo(g: Geo): Geo {
  const keep = (p: PriorityLoc) => {
    if (!g.states.includes(p.state)) {
      if (p.kind !== "metro") return false;
      const m = metroById(p.id);
      return !!m && Object.keys(m.parts).some((s) => g.states.includes(s));
    }
    if (p.kind === "county") return !g.counties[p.state] || g.counties[p.state].includes(p.id);
    return true;
  };
  const priority = g.priority.filter(keep);
  return priority.length === g.priority.length ? g : { ...g, priority };
}

export const hitToPriority = (h: SearchHit): PriorityLoc => ({ kind: h.kind, id: h.id, state: h.state, label: h.label });
export const sameLoc = (a: { kind: string; id: string }, b: { kind: string; id: string }) => a.kind === b.kind && a.id === b.id;

/** Fraction of the country covered, used by the match estimate (sum of per-state county shares). */
export function coverageUnits(g: Geo): number {
  if (g.nationwide) return 0;
  return g.states.reduce((a, s) => a + (g.counties[s] ? g.counties[s].length / Math.max(1, totalCounties(s)) : 1), 0);
}
