import { buildSolicitation, DEFAULT_LIBRARY, findPursuit, flattenOutline, STEPS, type Draft, type OutlineNode } from "./data";

export type UploadedFile = { id: string; name: string; size: number };

export type ExportFormat = "docx" | "pdf";

export type WizardState = {
  v: 1;
  step: number;
  /** Furthest step reached; steps up to here can be revisited from the rail. */
  maxStep: number;
  /** Deal id, "" until chosen. */
  solicitationId: string;
  supportFiles: UploadedFile[];
  outline: OutlineNode[];
  outlineTouched: boolean;
  notes: string;
  pastFiles: UploadedFile[];
  libraryIds: string[];
  context: string;
  themes: string[];
  draft: Draft | null;
  comments: Record<string, string[]>;
  exportFormat: ExportFormat;
  include: { toc: boolean; matrix: boolean; cover: boolean };
};

const KEY = "tender.proposal-wizard.v1";

export function initialState(solicitationId = ""): WizardState {
  const deal = findPursuit(solicitationId);
  return {
    v: 1,
    step: 0,
    maxStep: 0,
    solicitationId: deal?.id ?? "",
    supportFiles: [],
    outline: deal ? buildSolicitation(deal).outline : [],
    outlineTouched: false,
    notes: "",
    pastFiles: [],
    libraryIds: DEFAULT_LIBRARY,
    context: "",
    themes: [],
    draft: null,
    comments: {},
    exportFormat: "docx",
    include: { toc: true, matrix: true, cover: true },
  };
}

/** Saved state if there is one for the same query, else a fresh state. Client only. */
export function loadState(queryKey: string | null): WizardState {
  const wanted = findPursuit(queryKey);
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as WizardState;
      if (s && s.v === 1 && Array.isArray(s.outline) && s.step >= 0 && s.step < STEPS.length) {
        if (!wanted || wanted.id === s.solicitationId) return s;
      }
    }
  } catch {
    /* fall through to a fresh state */
  }
  return initialState(queryKey ?? "");
}

export function saveState(s: WizardState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: the wizard still works */
  }
}

export function clearState() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** True when the person has entered anything that closing would throw away. */
export function isDirty(s: WizardState): boolean {
  return (
    s.maxStep > 0 ||
    s.supportFiles.length > 0 ||
    s.pastFiles.length > 0 ||
    s.notes.trim() !== "" ||
    s.context.trim() !== "" ||
    s.themes.length > 0 ||
    s.outlineTouched ||
    s.draft !== null
  );
}

export function isStepValid(s: WizardState, step: number): boolean {
  switch (step) {
    case 0:
      return s.solicitationId !== "";
    case 1:
      return s.outline.length > 0 && flattenOutline(s.outline).every((n) => n.title.trim() !== "");
    case 2:
      return s.libraryIds.length + s.pastFiles.length > 0;
    case 3:
      return s.draft !== null;
    default:
      return true;
  }
}

export const INVALID_HINT: Record<number, (s: WizardState) => string> = {
  0: () => "Choose a solicitation to continue",
  1: (s) => (s.outline.length === 0 ? "Keep at least one section" : "Give every section a title"),
  2: () => "Pick a library item or upload a past proposal",
  3: () => "Drafting is still running",
};
