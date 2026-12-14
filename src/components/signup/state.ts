"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { STATE_GEO } from "./geo/us-geo";

export type Account = { name: string; email: string; company: string; website: string; phone: string };
export type PriorityLoc = { kind: "state" | "county" | "metro"; id: string; state: string; label: string };
export type Geo = {
  /** "" until the user picks one of the two option cards. */
  scope: "" | "nationwide" | "states";
  /** Kept in sync with scope === "nationwide". */
  nationwide: boolean;
  states: string[];
  /** Narrowed county FIPS per state. A state with no entry covers all of its counties. */
  counties: Record<string, string[]>;
  /** Places to rank first. Always a subset of the required locations. */
  priority: PriorityLoc[];
  federal: boolean;
};
export type Customers = { types: string[]; agencies: string[]; min: number; max: number; certs: string[] };
export type Caps = { selected: string[] };
export type Wizard = {
  step: number; maxStep: number; phase: "form" | "building" | "results";
  account: Account; geo: Geo; customers: Customers; caps: Caps;
  consent: boolean; confirmedInferred: boolean;
};

export const DEFAULTS: Wizard = {
  step: 0, maxStep: 0, phase: "form",
  account: { name: "", email: "", company: "", website: "", phone: "" },
  geo: { scope: "", nationwide: false, states: [], counties: {}, priority: [], federal: true },
  customers: { types: [], agencies: [], min: 250000, max: 5000000, certs: [] },
  caps: { selected: [] },
  consent: false, confirmedInferred: false,
};

const KEY = "tender.signup.v2";

const noopSubscribe = () => () => {};
// Server snapshot is undefined (not yet hydrated); on the client it is the stored string or null.
// Read once per page load: later saves must not change the snapshot (that would re-trigger "restored").
let rawCache: { v: string | null } | undefined;
const readRaw = (): string | null => {
  if (!rawCache) { try { rawCache = { v: localStorage.getItem(KEY) }; } catch { rawCache = { v: null }; } }
  return rawCache.v;
};
const readServer = (): string | null | undefined => undefined;

const arr = <T,>(v: unknown, d: T[]): T[] => (Array.isArray(v) ? (v as T[]) : d);

function parseStored(raw: string | null): { w: Wizard; restored: boolean } {
  if (!raw) return { w: DEFAULTS, restored: false };
  try {
    const p = JSON.parse(raw) as Partial<Wizard>;
    const g: Partial<Geo> = p.geo ?? {};
    const states = arr<string>(g.states, []).filter((c) => c in STATE_GEO);
    const geo: Geo = {
      scope: g.scope === "nationwide" || g.scope === "states" ? g.scope : "",
      nationwide: g.scope === "nationwide",
      states,
      counties: g.counties && typeof g.counties === "object" && !Array.isArray(g.counties) ? g.counties : {},
      priority: arr<PriorityLoc>(g.priority, []),
      federal: g.federal !== false,
    };
    // Merge so older saved shapes still load; never restore a half-finished build.
    const w: Wizard = {
      ...DEFAULTS, ...p,
      account: { ...DEFAULTS.account, ...p.account },
      geo,
      customers: { ...DEFAULTS.customers, ...p.customers },
      caps: { selected: arr<string>(p.caps?.selected, []) },
      phase: p.phase === "results" ? "results" : "form",
    };
    return { w, restored: (p.maxStep ?? 0) > 0 || !!p.account?.email };
  } catch { return { w: DEFAULTS, restored: false }; }
}

export function useWizard() {
  // Reading localStorage through useSyncExternalStore avoids setState-in-effect and hydration mismatch.
  const raw = useSyncExternalStore(noopSubscribe, readRaw, readServer);
  const hydrated = raw !== undefined;
  const initial = useMemo(() => parseStored(raw ?? null), [raw]);
  const [edited, setEdited] = useState<Wizard | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const w = edited ?? initial.w;
  const restored = initial.restored && !dismissed;

  // Drop the cached read on unmount so a later visit in the same session sees fresh storage.
  useEffect(() => () => { rawCache = undefined; }, []);

  useEffect(() => {
    if (!hydrated || !edited) return;
    try { localStorage.setItem(KEY, JSON.stringify(edited)); } catch { /* storage full or blocked */ }
  }, [edited, hydrated]);

  const setW = useCallback((fn: Wizard | ((p: Wizard) => Wizard)) => {
    setEdited((prev) => {
      const base = prev ?? initial.w;
      return typeof fn === "function" ? fn(base) : fn;
    });
  }, [initial]);

  const patch = useCallback(<K extends keyof Wizard>(k: K, v: Partial<Wizard[K]> | Wizard[K]) => {
    setW((prev) => {
      const cur = prev[k];
      const next = typeof cur === "object" && cur !== null && !Array.isArray(cur) ? { ...cur, ...(v as object) } : v;
      return { ...prev, [k]: next as Wizard[K] };
    });
  }, [setW]);

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* noop */ }
    setEdited(DEFAULTS);
    setDismissed(true);
  }, []);

  return { w, setW, patch, hydrated, restored, dismissRestored: () => setDismissed(true), reset };
}

/* Validation ------------------------------------------------------------- */

export type Errors = Record<string, string>;

const FREE_MAIL = /@(gmail|yahoo|outlook|hotmail|aol|icloud|proton|protonmail|live|msn)\./i;
export const isFreeMail = (e: string) => FREE_MAIL.test(e);

export function validateAccount(a: Account): Errors {
  const e: Errors = {};
  if (!a.name.trim()) e.name = "Enter your full name so teammates can recognize you.";
  if (!a.email.trim()) e.email = "Enter your work email. We send a verification link there.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a.email.trim())) e.email = "This doesn't look like an email address. Use the form name@company.com.";
  if (!a.company.trim()) e.company = "Enter your company name as it appears on your SAM.gov or state registration.";
  if (a.website.trim() && !/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(a.website.trim()))
    e.website = "Use a web address such as delmarmechanical.com.";
  if (a.phone.trim() && a.phone.replace(/\D/g, "").length < 10)
    e.phone = "Enter a 10-digit US number, for example 918-555-0142.";
  return e;
}

export function validateGeo(g: Geo): Errors {
  const e: Errors = {};
  if (!g.scope) e.scope = "Choose Nationwide or Specific states to continue.";
  else if (g.scope === "states" && g.states.length === 0) e.states = "Select at least one state on the map, or search for one.";
  return e;
}

export function validateCustomers(c: Customers): Errors {
  const e: Errors = {};
  if (c.types.length === 0) e.types = "Pick at least one customer type. This sets which buyers we search.";
  if (c.min < 0 || c.max <= 0) e.max = "Enter a contract size above $0.";
  else if (c.min > c.max) e.max = "Maximum must be at least the minimum.";
  return e;
}

export function validateCaps(c: Caps): Errors {
  const e: Errors = {};
  if (c.selected.length < 1) e.caps = "Select at least one capability so we know which work to match.";
  return e;
}

export function validateStep(step: number, w: Wizard): Errors {
  switch (step) {
    case 0: return validateAccount(w.account);
    case 1: return validateGeo(w.geo);
    case 2: return validateCustomers(w.customers);
    case 3: return validateCaps(w.caps);
    case 4: {
      const e: Errors = {};
      if (!w.confirmedInferred) e.confirmed = "Confirm the profile above, or go back and edit it.";
      if (!w.consent) e.consent = "Agree to the terms and privacy policy to create your workspace.";
      return e;
    }
    default: return {};
  }
}
