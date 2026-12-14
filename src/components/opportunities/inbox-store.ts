"use client";

import { useSyncExternalStore } from "react";
import { REFERENCE_DATE } from "@/lib/format";
import { COMPANY_PROFILE, type BuyerLevel, type Opportunity } from "@/lib/mock-data";
import type { Overrides } from "./filters";

/**
 * Client-side inbox state shared by /opportunities, /opportunities/explore and the detail page.
 * Lives in module memory: it survives client-side navigation and resets on a full reload.
 */

export interface Preferences {
  naics: string[];
  states: string[];
  setAsides: string[];
  min: number | null;
  max: number | null;
}

export interface InboxState {
  overrides: Overrides;
  /** Solicitations the user added by hand or from Explore. */
  added: Opportunity[];
  /** Explore row id to the inbox opportunity id it was added as. */
  exploreAdded: Record<string, string>;
  /** Opportunity ids that were turned into pursuits. */
  pursuits: string[];
  prefs: Preferences;
}

const INITIAL: InboxState = {
  // Two items start flagged so the In review tab has something to show on first visit.
  overrides: { "tea-rfo-2027-009": { review: true }, "itb-27-014": { review: true } },
  added: [],
  exploreAdded: {},
  pursuits: [],
  prefs: {
    naics: COMPANY_PROFILE.naics.map((n) => n.code),
    states: [...COMPANY_PROFILE.states],
    setAsides: [...COMPANY_PROFILE.certifications],
    min: COMPANY_PROFILE.contractMin,
    max: COMPANY_PROFILE.contractMax,
  },
};

let state: InboxState = INITIAL;
const listeners = new Set<() => void>();

function set(next: InboxState) {
  state = next;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useInbox(): InboxState {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}

export const getInbox = () => state;

/* ------------------------------------------------------------- mutations */

export function setOverrides(next: Overrides) {
  set({ ...state, overrides: next });
}

export function patchOverride(id: string, patch: Overrides[string]) {
  set({ ...state, overrides: { ...state.overrides, [id]: { ...state.overrides[id], ...patch } } });
}

export function markViewed(id: string) {
  if (state.overrides[id]?.viewed) return;
  patchOverride(id, { viewed: true });
}

export function setPrefs(prefs: Preferences) {
  set({ ...state, prefs });
}

export function addPursuit(id: string) {
  if (state.pursuits.includes(id)) return;
  set({ ...state, pursuits: [...state.pursuits, id] });
}
export function removePursuit(id: string) {
  set({ ...state, pursuits: state.pursuits.filter((x) => x !== id) });
}

export interface NewSolicitation {
  title: string;
  agency: string;
  solicitationId: string;
  dueDate: string;
  state: string;
  url?: string;
  naics?: string;
  naicsTitle?: string;
  value?: number;
  summary?: string;
  /** Explore row this came from, if any. */
  exploreId?: string;
}

function guessBuyer(agency: string): BuyerLevel {
  const a = agency.toLowerCase();
  if (/university|college/.test(a)) return "University";
  if (/\bisd\b|school|unified|district/.test(a)) return "K-12 district";
  if (/\bcity\b|county|municipal/.test(a)) return "Municipal";
  if (/transit|dart|metro/.test(a)) return "Transit";
  if (/army|navy|air force|usace|dod|defense|usaf/.test(a)) return "DoD";
  if (/state|department of|agency|commission/.test(a)) return "State agency";
  return "Federal civilian";
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function addSolicitation(input: NewSolicitation): Opportunity {
  const id = `added-${slug(input.solicitationId) || "item"}-${state.added.length + 1}`;
  const inState = state.prefs.states.includes(input.state);
  const host = input.url ? hostOf(input.url) : null;
  const opp: Opportunity = {
    id,
    rank: 99,
    agency: input.agency,
    agencyShort: input.agency.length > 28 ? `${input.agency.slice(0, 26).trim()}...` : input.agency,
    buyerLevel: guessBuyer(input.agency),
    title: input.title,
    solicitationId: input.solicitationId,
    dueDate: input.dueDate,
    dueTime: "Time not listed",
    postedDate: REFERENCE_DATE,
    value: input.value ?? 0,
    naics: input.naics ?? "000000",
    naicsTitle: input.naicsTitle ?? "Not classified yet",
    setAside: "Not listed",
    setAsideCode: null,
    place: input.state,
    state: input.state,
    score: inState ? 66 : 52,
    status: "Open",
    owner: null,
    amendments: 0,
    contact: { name: "Not listed", role: "" },
    summary: [
      {
        text:
          input.summary ??
          `Added by you${host ? ` from ${host}` : ""}. Tender has not read the documents yet, so the score is a placeholder based on state only.`,
      },
    ],
    sources: [],
    requirements: [],
    reasons: [],
    keyDates: [{ label: "Proposals due", date: input.dueDate }],
  };
  set({
    ...state,
    added: [opp, ...state.added],
    exploreAdded: input.exploreId ? { ...state.exploreAdded, [input.exploreId]: id } : state.exploreAdded,
  });
  return opp;
}

export function removeAdded(id: string) {
  const exploreAdded = Object.fromEntries(Object.entries(state.exploreAdded).filter(([, v]) => v !== id));
  set({ ...state, added: state.added.filter((o) => o.id !== id), exploreAdded });
}

export const isAddedId = (id: string) => id.startsWith("added-");
