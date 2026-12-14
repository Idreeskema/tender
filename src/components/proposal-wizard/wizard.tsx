"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Button, Dialog, ICON, Spinner, ToastProvider, useIsClient } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  buildSolicitation,
  draftNode,
  findPursuit,
  flattenOutline,
  solicitationFile,
  STEPS,
  type Draft,
  type DraftContext,
  type OutlineNode,
} from "./data";
import { ContextStep } from "./step-context";
import { DraftStep } from "./step-draft";
import { ExportStep } from "./step-export";
import { OutlineStep } from "./step-outline";
import { StepBar, StepRail } from "./step-rail";
import { SolicitationStep } from "./step-solicitation";
import {
  clearState,
  initialState,
  INVALID_HINT,
  isDirty,
  isStepValid,
  loadState,
  saveState,
  type WizardState,
} from "./state";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Server and first client render: a plain full-screen cover so the app shell never flashes through. */
export function WizardCover() {
  return (
    <div className="fixed inset-0 z-drawer flex items-center justify-center bg-bg" role="status">
      <Spinner />
      <span className="sr-only-ui">Opening the proposal wizard</span>
    </div>
  );
}

export function ProposalWizard() {
  const isClient = useIsClient();
  const query = useSearchParams().get("solicitation");
  if (!isClient) return <WizardCover />;
  return <WizardLayer queryKey={query} />;
}

function WizardLayer({ queryKey }: { queryKey: string | null }) {
  const router = useRouter();
  // Mounted only after hydration, so reading sessionStorage here cannot cause a mismatch.
  const [state, setState] = useState<WizardState>(() => loadState(queryKey));
  const [confirm, setConfirm] = useState<null | "leave" | "reset">(null);
  const [openReq, setOpenReq] = useState<string | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const stateRef = useRef(state);
  const closeRef = useRef<() => void>(() => {});

  const deal = findPursuit(state.solicitationId);
  const sol = useMemo(() => (deal ? buildSolicitation(deal) : null), [deal]);

  useEffect(() => {
    stateRef.current = state;
    if (!leaving.current) saveState(state);
  }, [state]);

  function discardAndLeave() {
    leaving.current = true;
    clearState();
    router.push("/proposals");
  }

  useEffect(() => {
    closeRef.current = () => {
      if (isDirty(stateRef.current)) setConfirm("leave");
      else discardAndLeave();
    };
  });

  // Modal behaviour: focus in and trapped, page behind inert and unscrollable, Esc asks before leaving.
  useEffect(() => {
    const node = layer.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;
    const inerted: Element[] = [];
    for (const child of Array.from(document.body.children)) {
      if (!child.contains(node) && !child.hasAttribute("inert")) {
        child.setAttribute("inert", "");
        inerted.push(child);
      }
    }
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    (document.getElementById("wizard-heading") ?? node).focus({ preventScroll: true });

    function focusables() {
      return Array.from(node!.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        const target = e.target as HTMLElement;
        // Open popovers and inline editors own Esc: let them close first.
        if (
          node!.querySelector('[role="listbox"]') ||
          node!.querySelector('[role="dialog"][aria-label^="Source"]') ||
          target.closest("[data-esc-owner]")
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === node)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }
    node.addEventListener("keydown", onKey);
    return () => {
      node.removeEventListener("keydown", onKey);
      inerted.forEach((el) => el.removeAttribute("inert"));
      document.documentElement.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, []);

  // Move focus to the new step's heading after the step changes.
  const lastStep = useRef(state.step);
  useEffect(() => {
    if (lastStep.current === state.step) return;
    lastStep.current = state.step;
    document.getElementById("wizard-heading")?.focus({ preventScroll: true });
  }, [state.step]);

  function patch(p: Partial<WizardState>) {
    setState((s) => ({ ...s, ...p }));
  }

  const ctx: DraftContext | null =
    deal && sol
      ? { deal, sol, libraryIds: state.libraryIds, themes: state.themes, context: state.context, fileName: solicitationFile(deal).name }
      : null;

  /** After outline edits, give new entries a first draft and drop text for deleted ones. Edited text is kept. */
  function syncDraft(draft: Draft, outline: OutlineNode[]): Draft {
    if (!ctx) return draft;
    const next: Draft = {};
    for (const n of flattenOutline(outline)) next[n.id] = draft[n.id] ?? draftNode(n, ctx);
    return next;
  }

  function goTo(i: number) {
    setState((s) => {
      if (i < 0 || i > s.maxStep || i >= STEPS.length) return s;
      return { ...s, step: i, draft: i === 3 && s.draft ? syncDraft(s.draft, s.outline) : s.draft };
    });
  }

  function next() {
    setState((s) => {
      if (!isStepValid(s, s.step) || s.step >= STEPS.length - 1) return s;
      const step = s.step + 1;
      return {
        ...s,
        step,
        maxStep: Math.max(s.maxStep, step),
        draft: step === 3 && s.draft ? syncDraft(s.draft, s.outline) : s.draft,
      };
    });
  }

  function setSolicitation(id: string) {
    if (id === state.solicitationId) return;
    const d = findPursuit(id);
    if (!d) return;
    setState((s) => ({
      ...s,
      solicitationId: d.id,
      outline: buildSolicitation(d).outline,
      outlineTouched: false,
      draft: null,
      comments: {},
      notes: "",
      step: 0,
      maxStep: 0,
    }));
  }

  function openSource(reqId: string) {
    setOpenReq(reqId);
    goTo(1);
  }

  const valid = isStepValid(state, state.step);
  const hint = valid ? "" : INVALID_HINT[state.step]?.(state) ?? "";
  const last = state.step === STEPS.length - 1;
  const wide = state.step === 1 || state.step === 3;

  const content = (() => {
    switch (state.step) {
      case 0:
        return (
          <SolicitationStep
            state={state}
            deal={deal}
            onSolicitation={setSolicitation}
            onSupportFiles={(supportFiles) => patch({ supportFiles })}
          />
        );
      case 1:
        return deal ? (
          <OutlineStep
            state={state}
            deal={deal}
            initialReq={openReq}
            onOutline={(outline) => patch({ outline, outlineTouched: true })}
            onNotes={(notes) => patch({ notes })}
          />
        ) : null;
      case 2:
        return <ContextStep state={state} onChange={patch} />;
      case 3:
        return deal && sol && ctx ? (
          <DraftStep
            state={state}
            deal={deal}
            ctx={ctx}
            reqs={sol.reqById}
            onDraft={(draft) => patch({ draft })}
            onComments={(comments) => patch({ comments })}
            onOpenSource={openSource}
          />
        ) : null;
      default:
        return deal && sol ? (
          <ExportStep state={state} deal={deal} reqs={sol.reqs} onChange={patch} onLeave={() => {
            leaving.current = true;
            clearState();
          }} />
        ) : null;
    }
  })();

  return createPortal(
    <div
      ref={layer}
      role="dialog"
      aria-modal="true"
      aria-label="Create proposal"
      tabIndex={-1}
      className="soft-canvas fixed inset-0 z-drawer flex flex-col outline-none"
    >
      <ToastProvider>
       <div className="soft-frame flex min-h-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-3 px-5">
          <LogoMark size={24} />
          <span className="type-title-m text-heading">Create proposal</span>
          {deal && (
            <span className="type-body-s hidden min-w-0 truncate text-text-3 md:inline">
              <span aria-hidden="true">/ </span>
              {deal.title}
            </span>
          )}
          <Button variant="ghost" iconOnly aria-label="Close and return to proposals" className="ml-auto shadow-none!" onClick={() => closeRef.current()}>
            <X {...ICON} />
          </Button>
        </header>

        <div className="flex min-h-0 flex-1">
          <StepRail
            className="hidden w-56 shrink-0 lg:flex"
            step={state.step}
            maxStep={state.maxStep}
            onGo={goTo}
            onReset={() => setConfirm("reset")}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <StepBar className="lg:hidden" step={state.step} maxStep={state.maxStep} onGo={goTo} />
            <div className={cn("min-h-0 flex-1", wide ? "overflow-hidden" : "overflow-y-auto")}>
              {wide ? (
                <div className="h-full">{content}</div>
              ) : (
                <div className="mx-auto w-full max-w-[680px] px-4 py-8 md:px-6 md:py-10">{content}</div>
              )}
            </div>
            <footer className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 md:px-6">
              {state.step > 0 ? (
                <Button variant="ghost" className="shadow-none!" leftIcon={<ArrowLeft {...ICON} aria-hidden="true" />} onClick={() => goTo(state.step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <div className="flex min-w-0 items-center gap-3">
                {hint && (
                  <p id="next-hint" role="status" className="type-caption min-w-0 text-right text-text-3">
                    {hint}
                  </p>
                )}
                {!last && (
                  <button
                    type="button"
                    onClick={next}
                    disabled={!valid}
                    aria-label={`Next: ${STEPS[state.step + 1].label}`}
                    aria-describedby={hint ? "next-hint" : undefined}
                    className={cn(
                      "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors duration-[120ms]",
                      "border-accent-button bg-accent-button text-white hover:border-accent-button-hover hover:bg-accent-button-hover",
                      "disabled:border-border disabled:bg-surface-2 disabled:text-text-3 disabled:hover:bg-surface-2",
                    )}
                  >
                    <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            </footer>
          </div>
        </div>
       </div>
      </ToastProvider>

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        role="alertdialog"
        title={confirm === "reset" ? "Start over?" : "Leave without finishing?"}
        description={
          confirm === "reset"
            ? "This clears the solicitation, outline, context, and draft you have set up here."
            : "The outline, context, and draft you set up here will be discarded. Nothing has been saved to a proposal yet."
        }
        footer={
          <>
            <Button variant="secondary" data-autofocus onClick={() => setConfirm(null)}>
              Keep editing
            </Button>
            <Button
              variant="danger-solid"
              onClick={() => {
                if (confirm === "reset") {
                  clearState();
                  setState(initialState(""));
                  setOpenReq(null);
                  setConfirm(null);
                } else discardAndLeave();
              }}
            >
              {confirm === "reset" ? "Start over" : "Discard and leave"}
            </Button>
          </>
        }
      >
        {/* An empty body keeps the standard gap between the description and the buttons. */}
        <div className="-my-2" />
      </Dialog>
    </div>,
    document.body,
  );
}
