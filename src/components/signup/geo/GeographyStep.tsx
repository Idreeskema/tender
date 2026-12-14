"use client";

import { useCallback, useMemo, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, Dialog, Input, Checkbox } from "@/components/ui";
import { STATES, stateName } from "../data";
import { ErrorLine, Toggle } from "../controls";
import type { Errors, Geo, Wizard } from "../state";
import { GeoSearch } from "./GeoSearch";
import { UsMap } from "./UsMap";
import { STATE_GEO } from "./us-geo";
import {
  addRequired, countyName, hitToPriority, isCovered, loadCounties, removeState, sameLoc, setCounties, toggleState, totalCounties,
  type CountyMap, type CountyRow, type SearchHit,
} from "./geo-data";

type P = { w: Wizard; patch: <K extends keyof Wizard>(k: K, v: Partial<Wizard[K]>) => void; errors: Errors };

const ALL_CODES = STATES.map((s) => s.code);
const H = "text-[17px] font-semibold leading-6 text-text-1";

function ShapeIcon({ codes }: { codes: string[] }) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const c of codes) { const b = STATE_GEO[c].b; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
  return (
    <svg viewBox={`${x0 - 2} ${y0 - 2} ${x1 - x0 + 4} ${y1 - y0 + 4}`} className="h-14 w-20 shrink-0" aria-hidden fill="currentColor" stroke="var(--surface, #fff)" strokeWidth={0.6}>
      {codes.map((c) => <path key={c} d={STATE_GEO[c].d} />)}
    </svg>
  );
}

function ScopeCards({ g, onPick, error }: { g: Geo; onPick: (s: "nationwide" | "states") => void; error?: string }) {
  const opts = [
    { id: "nationwide" as const, title: "Nationwide", sub: "Receive RFPs from any state", codes: ALL_CODES },
    { id: "states" as const, title: "Specific states", sub: "Only get RFPs from certain states", codes: ["TX"] },
  ];
  return (
    <div>
      <h3 className={H} id="su-scope-q">From where would you like to receive RFPs?</h3>
      <div role="radiogroup" aria-labelledby="su-scope-q" aria-describedby={error ? "su-scope-err" : undefined} className="mt-4 grid gap-4 sm:grid-cols-2">
        {opts.map((o, i) => {
          const on = g.scope === o.id;
          return (
            <button
              key={o.id} id={i === 0 ? "su-scope" : undefined} type="button" role="radio" aria-checked={on} onClick={() => onPick(o.id)}
              className={cn(
                "flex min-h-36 flex-col items-center justify-center gap-3 rounded-r3 border-2 px-4 py-5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                on ? "border-accent bg-accent-tint text-accent" : "border-border bg-surface text-text-3 hover:border-border-strong hover:bg-bg",
              )}
            >
              <ShapeIcon codes={o.codes} />
              <span>
                <span className={cn("block type-title-m", on ? "text-accent" : "text-text-1")}>{o.title}</span>
                <span className="mt-0.5 block type-body-s text-text-2">{o.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
      {error ? <ErrorLine id="su-scope-err">{error}</ErrorLine> : null}
    </div>
  );
}

function RefineDialog({ code, rows, current, onClose, onApply }: {
  code: string; rows: CountyRow[] | null; current: string[] | undefined; onClose: () => void; onApply: (f: string[]) => void;
}) {
  const [draft, setDraft] = useState<Set<string>>(() => new Set(current ?? rows?.map(([f]) => f) ?? []));
  const [seeded, setSeeded] = useState(!!rows || !!current);
  const [q, setQ] = useState("");
  // Counties arrive lazily; seed the draft once when the list lands and nothing was narrowed yet.
  if (rows && !seeded) { setSeeded(true); setDraft(new Set(current ?? rows.map(([f]) => f))); }
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows ?? []).filter(([, n]) => !t || n.toLowerCase().includes(t));
  }, [rows, q]);
  const total = rows?.length ?? totalCounties(code);
  const name = stateName(code);
  return (
    <Dialog
      open onClose={onClose} title={`Refine counties in ${name}`}
      description="Uncheck the counties you do not serve. Statewide opportunities will still reach you."
      footer={<>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={draft.size === 0 || !rows} onClick={() => onApply(Array.from(draft))}>Apply</Button>
      </>}
    >
      <div className="space-y-3">
        <Input size="lg" aria-label={`Search counties in ${name}`} placeholder="Search counties" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex items-center justify-between type-body">
          <p aria-live="polite" className="text-text-2"><span className="font-semibold text-text-1">{draft.size}</span> of {total} selected</p>
          <div className="flex gap-4">
            <button type="button" className="font-semibold text-accent hover:underline" onClick={() => rows && setDraft(new Set(rows.map(([f]) => f)))}>Select all</button>
            <button type="button" className="text-accent hover:underline" onClick={() => setDraft(new Set())}>Select none</button>
          </div>
        </div>
        <div className="max-h-[45vh] overflow-y-auto rounded-r3 border border-border" role="group" aria-label={`Counties in ${name}`}>
          {!rows ? <p className="p-4 type-body text-text-3">Loading counties...</p> : null}
          {rows && list.length === 0 ? <p className="p-4 type-body text-text-3">No county matches &ldquo;{q}&rdquo;.</p> : null}
          <ul>
            {list.map(([f, n]) => (
              <li key={f} className="border-b border-border px-3 py-1.5 last:border-b-0">
                <Checkbox
                  label={countyName(code, n)} checked={draft.has(f)} className="w-full py-1"
                  onChange={() => setDraft((p) => { const s = new Set(p); if (s.has(f)) s.delete(f); else s.add(f); return s; })}
                />
              </li>
            ))}
          </ul>
        </div>
        {draft.size === 0 && rows ? <p role="alert" className="type-caption text-danger">Select at least one county, or cancel.</p> : null}
      </div>
    </Dialog>
  );
}

export function StepGeography({ w, patch, errors }: P) {
  const g = w.geo;
  const [cmap, setCmap] = useState<CountyMap | null>(null);
  const [refine, setRefine] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const setGeo = useCallback((next: Geo) => patch("geo", next), [patch]);

  const ensureCounties = useCallback(async () => {
    const c = await loadCounties(); setCmap(c); return c;
  }, []);

  const pickScope = (s: "nationwide" | "states") => setGeo({ ...g, scope: s, nationwide: s === "nationwide" });

  const requiredSet = useMemo(() => new Set(g.states), [g.states]);
  const prioStates = useMemo(() => new Set(g.priority.filter((p) => p.kind === "state").map((p) => p.id)), [g.priority]);

  const pickRequired = async (hit: SearchHit) => {
    const c = hit.kind === "metro" ? await ensureCounties() : cmap;
    setGeo(addRequired(g, hit, c));
    setMsg(`Added ${hit.label}.`);
  };
  const pickPriority = (hit: SearchHit) => {
    if (g.priority.some((p) => sameLoc(p, hit))) { setMsg(`${hit.label} is already a priority.`); return; }
    setGeo({ ...g, priority: [...g.priority, hitToPriority(hit)] });
    setMsg(`Prioritized ${hit.label}.`);
  };
  const togglePriorityState = (code: string) => {
    const has = g.priority.some((p) => p.kind === "state" && p.id === code);
    setGeo({
      ...g,
      priority: has ? g.priority.filter((p) => !(p.kind === "state" && p.id === code))
        : [...g.priority, { kind: "state", id: code, state: code, label: stateName(code) }],
    });
  };
  const openRefine = (code: string) => { setRefine(code); void ensureCounties(); };

  const specific = g.scope === "states";
  const prioFilter = useCallback((h: SearchHit) => isCovered(g, h), [g]);

  return (
    <div className="space-y-8">
      <ScopeCards g={g} onPick={pickScope} error={errors.scope} />

      {g.scope === "nationwide" ? (
        <p className="rounded-r3 bg-bg px-4 py-3 type-body text-text-2">You will receive RFPs from every state. You can narrow this any time in Settings.</p>
      ) : null}

      {specific ? (
        <section aria-labelledby="su-req-q" className="space-y-4 border-t border-border pt-8">
          <div>
            <h3 id="su-req-q" className={H}>From where would you like to receive RFPs?</h3>
            <p className="mt-1 type-body text-text-2">Select all that apply.</p>
          </div>
          <GeoSearch id="su-states" label="Search required locations" onPick={pickRequired} status={msg} />
          <p className="flex gap-3 type-body">
            <button type="button" className="font-semibold text-accent hover:underline" onClick={() => setGeo({ ...g, states: [...ALL_CODES], counties: {} })}>Select all states</button>
            <span aria-hidden className="text-text-3">&middot;</span>
            <button type="button" className="text-accent hover:underline" onClick={() => setGeo({ ...g, states: [], counties: {}, priority: [] })}>Clear all</button>
          </p>
          <UsMap label="United States map. Select the states you want RFPs from." selected={requiredSet} onToggle={(c) => setGeo(toggleState(g, c))} action="Select" />
          <p className="type-caption text-text-3 md:hidden">Tap a state, scroll the map sideways, or use the search above for counties and metro areas.</p>
          {errors.states ? <ErrorLine id="su-states-err">{errors.states}</ErrorLine> : null}

          {g.states.length ? (
            <ul className="divide-y divide-border rounded-r3 border border-border" aria-label="Selected states">
              {g.states.map((code) => {
                const sel = g.counties[code];
                const total = totalCounties(code);
                const name = stateName(code);
                return (
                  <li key={code} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="type-body">
                        <span className="font-semibold text-accent">{name}</span>{" "}
                        <span className="ml-2 whitespace-nowrap text-text-2">{sel ? `${sel.length} of ${total} counties` : total > 1 ? "All counties" : ""}</span>
                      </p>
                      <div className="flex items-center gap-1">
                        {total > 1 ? <Button size="sm" onClick={() => openRefine(code)} aria-label={`Refine counties in ${name}`}>Refine</Button> : null}
                        <Button size="sm" variant="ghost" iconOnly aria-label={`Remove ${name}`} onClick={() => setGeo(removeState(g, code))}><X size={16} aria-hidden /></Button>
                      </div>
                    </div>
                    {sel ? (
                      <p className="mt-2 rounded-r2 bg-bg px-3 py-2 type-body-s text-text-2">
                        {sel.length} {sel.length === 1 ? "county" : "counties"} in {name}. Statewide opportunities in {name} will still reach you.
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      ) : null}

      {specific && g.states.length ? (
        <section aria-labelledby="su-prio-q" className="space-y-4 border-t border-border pt-8">
          <div>
            <h3 id="su-prio-q" className={H}>Should we prioritize anywhere?</h3>
            <p className="mt-1 type-body text-text-2">Select any that apply.</p>
          </div>
          <GeoSearch id="su-prio-search" label="Search priority locations" onPick={pickPriority} filter={prioFilter} status={msg} />
          <UsMap label="Map of your selected states. Select the ones to prioritize." selected={prioStates} tinted={requiredSet} only={g.states} onToggle={togglePriorityState} action="Prioritize" />
          {g.priority.length ? (
            <ul className="flex flex-wrap gap-2" aria-label="Priority locations">
              {g.priority.map((p) => (
                <li key={`${p.kind}-${p.id}`} className="inline-flex min-h-8 items-center rounded-full bg-accent-tint pl-3 type-body-s font-medium text-accent">
                  {p.label}
                  <button type="button" aria-label={`Remove priority ${p.label}`} onClick={() => setGeo({ ...g, priority: g.priority.filter((x) => !sameLoc(x, p)) })}
                    className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus-ring"><X size={14} aria-hidden /></button>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="type-body text-text-3">Nothing selected. Click a state, or search above.</p>
              <p className="rounded-r3 bg-bg px-4 py-3 type-body text-text-2">No priority geographies. All your required locations will be evaluated equally.</p>
            </>
          )}
        </section>
      ) : null}

      {g.scope ? (
        <div className="border-t border-border pt-6">
          <Toggle checked={g.federal} onChange={(v) => setGeo({ ...g, federal: v })} label="Include federal solicitations from SAM.gov" helper="Federal work is filtered by place of performance, using the locations above." />
        </div>
      ) : null}

      {refine ? (
        <RefineDialog
          key={refine} code={refine} rows={cmap?.[refine] ?? null} current={g.counties[refine]} onClose={() => setRefine(null)}
          onApply={(f) => { setGeo(setCounties(g, refine, f)); setRefine(null); }}
        />
      ) : null}
    </div>
  );
}
