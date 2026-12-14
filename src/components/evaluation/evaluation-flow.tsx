"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Circle, CircleCheck, CircleDot, FileText, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ICON, ICON_14, ICON_20, useIsClient, useModalLayer } from "@/components/ui";
import { getContent, type Proposal } from "@/components/proposal/data";
import { buildReport, DEFAULT_EVALUATORS, EVALUATORS, focusCriteria, mockFileName, mockFileSize } from "./model";
import { RunView } from "./run-view";
import { ResultsView } from "./results-view";

type Step = "upload" | "select" | "run" | "results";

const STEPS: { id: Step; label: string }[] = [
  { id: "upload", label: "Upload proposal draft" },
  { id: "select", label: "Select evaluators" },
  { id: "run", label: "Simulate evaluation" },
  { id: "results", label: "Review results" },
];

type FileInfo = { name: string; size: string };

type Saved = { step: Step; selected: string[]; file: FileInfo | null };

const MAX_BYTES = 25 * 1024 * 1024;

function storageKey(id: string) {
  return `tender:evaluation:${id}`;
}

function load(id: string): Saved {
  const fallback: Saved = { step: "upload", selected: DEFAULT_EVALUATORS, file: null };
  try {
    const raw = sessionStorage.getItem(storageKey(id));
    if (!raw) return fallback;
    const v = JSON.parse(raw) as Partial<Saved>;
    const step = STEPS.some((s) => s.id === v.step) ? (v.step as Step) : "upload";
    const selected = Array.isArray(v.selected) ? v.selected.filter((x) => EVALUATORS.some((e) => e.id === x)) : DEFAULT_EVALUATORS;
    const file = v.file && typeof v.file.name === "string" && typeof v.file.size === "string" ? v.file : null;
    return { step: selected.length === 0 && (step === "run" || step === "results") ? "select" : step, selected, file };
  } catch {
    return fallback;
  }
}

export function EvaluationFlow({ proposal }: { proposal: Proposal }) {
  const isClient = useIsClient();
  // Server render and first client render: an opaque layer, so the shell never flashes behind the flow.
  if (!isClient) return <div aria-hidden className="fixed inset-0 z-dialog bg-bg" />;
  return createPortal(<Layer proposal={proposal} />, document.body);
}

function Layer({ proposal }: { proposal: Proposal }) {
  const router = useRouter();
  const proposalHref = `/proposals/${proposal.id}`;
  const content = useMemo(() => getContent(proposal.id), [proposal.id]);
  const [saved] = useState(() => load(proposal.id));
  const [step, setStep] = useState<Step>(saved.step);
  const [selected, setSelected] = useState<string[]>(saved.selected);
  const [file, setFile] = useState<FileInfo | null>(saved.file);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const layerRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const close = useCallback(() => router.push(proposalHref), [router, proposalHref]);
  useModalLayer(true, close, layerRef);

  useEffect(() => {
    sessionStorage.setItem(storageKey(proposal.id), JSON.stringify({ step, selected, file } satisfies Saved));
  }, [proposal.id, step, selected, file]);

  // Move focus to the new step's heading, except on first paint.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    layerRef.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus();
  }, [step]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const evaluators = useMemo(() => EVALUATORS.filter((e) => selected.includes(e.id)), [selected]);
  const report = useMemo(() => buildReport(proposal, selected), [proposal, selected]);
  const defaultFile: FileInfo = useMemo(() => ({ name: mockFileName(proposal), size: mockFileSize(proposal.id) }), [proposal]);
  const activeFile = file ?? defaultFile;
  const currentIndex = STEPS.findIndex((s) => s.id === step);

  const restart = () => {
    setFile(null);
    setSelected(DEFAULT_EVALUATORS);
    setStep("upload");
  };

  return (
    <div
      ref={layerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="eval-layer-title"
      tabIndex={-1}
      className="soft-canvas fixed inset-0 z-dialog flex flex-col outline-none"
    >
     <div className="soft-frame flex min-h-0 flex-1 flex-col overflow-hidden">
      <header className="flex h-16 shrink-0 items-center gap-3 px-5">
        <div className="min-w-0 flex-1">
          <p className="type-caption truncate text-text-3">{proposal.title}</p>
          <h2 id="eval-layer-title" className="type-label truncate text-heading">
            Simulate an evaluation
          </h2>
        </div>
        <Button variant="secondary" size="sm" onClick={close} leftIcon={<X {...ICON} aria-hidden />} aria-label="Close and return to the proposal">
          Close
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1120px] px-4 py-6 md:px-6 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10 lg:py-10">
          <nav aria-label="Workflow steps" className="mb-5 lg:sticky lg:top-0 lg:mb-0 lg:self-start">
            <p className="type-caption text-text-3 lg:hidden">
              Step <span className="type-num-s">{currentIndex + 1}</span> of {STEPS.length}: <span className="font-semibold text-text-1">{STEPS[currentIndex].label}</span>
            </p>
            <p className="type-label hidden text-text-2 lg:block">Workflow steps</p>
            <ol className="mt-3 hidden flex-col gap-1 lg:flex">
              {STEPS.map((s, i) => {
                const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "upcoming";
                const Icon = state === "done" ? CircleCheck : state === "current" ? CircleDot : Circle;
                const body = (
                  <>
                    <Icon {...ICON} className={cn("shrink-0", state === "done" && "text-success", state === "current" && "text-accent-solid", state === "upcoming" && "text-border-strong")} aria-hidden />
                    <span>{s.label}</span>
                  </>
                );
                const cls = cn(
                  "type-body-s flex w-full items-center gap-2 rounded-full px-3 py-2 text-left",
                  state === "current" ? "bg-surface font-semibold text-heading [box-shadow:var(--shadow-raise)]" : state === "done" ? "text-text-1" : "text-text-3",
                );
                return (
                  <li key={s.id}>
                    {state === "done" && step !== "run" ? (
                      <button type="button" className={cn(cls, "hover:bg-surface/70")} onClick={() => setStep(s.id)}>
                        {body}
                        <span className="sr-only-ui">, completed</span>
                      </button>
                    ) : (
                      <span className={cls} aria-current={state === "current" ? "step" : undefined}>
                        {body}
                        <span className="sr-only-ui">{state === "done" ? ", completed" : state === "current" ? ", current step" : ", not started"}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <main className={cn("mx-auto w-full min-w-0", step === "results" ? "max-w-[920px]" : "max-w-[760px]")}>
            {step === "upload" && (
              <UploadStep
                proposal={proposal}
                file={activeFile}
                isDraft={file === null}
                onFile={setFile}
                onContinue={() => setStep("select")}
              />
            )}
            {step === "select" && (
              <SelectStep
                criteria={content.criteria}
                evalNote={content.evalNote}
                selected={selected}
                onChange={setSelected}
                onBack={() => setStep("upload")}
                onRun={() => setStep("run")}
              />
            )}
            {step === "run" && (
              <RunView
                proposalId={proposal.id}
                content={content}
                evaluators={evaluators}
                onDone={() => setStep("results")}
                onCancel={() => setStep("select")}
              />
            )}
            {step === "results" && (
              <ResultsView
                proposal={proposal}
                report={report}
                fileName={activeFile.name}
                onRestart={restart}
                onDownload={() => showToast("Download is a mock in this demo. No report file was created.")}
                onSave={close}
              />
            )}
          </main>
        </div>
      </div>
     </div>

      {toast && (
        <p role="status" className="animate-popover-in type-body-s fixed bottom-4 left-1/2 z-toast w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-r3 bg-surface px-4 py-2.5 text-text-1 shadow-l1">
          {toast}
        </p>
      )}
    </div>
  );
}

const card = "rounded-r4 border border-border bg-surface shadow-card";
const tile = "rounded-[20px] bg-bg";

function UploadStep({
  proposal,
  file,
  isDraft,
  onFile,
  onContinue,
}: {
  proposal: Proposal;
  file: FileInfo;
  isDraft: boolean;
  onFile: (f: FileInfo | null) => void;
  onContinue: () => void;
}) {
  const [picking, setPicking] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const accept = (f: File | undefined) => {
    if (!f) return;
    if (!/\.(docx?|pdf)$/i.test(f.name)) {
      setError(`${f.name} is not a Word or PDF file. Choose a .doc, .docx or .pdf.`);
      return;
    }
    if (f.size > MAX_BYTES) {
      setError(`${f.name} is ${(f.size / 1024 / 1024).toFixed(1)} MB. The limit is 25 MB.`);
      return;
    }
    setError(null);
    onFile({ name: f.name, size: `${Math.max(0.1, f.size / 1024 / 1024).toFixed(1)} MB` });
    setPicking(false);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    accept(e.dataTransfer.files[0]);
  };

  const ext = file.name.split(".").pop()?.toLowerCase();
  const kind = ext === "pdf" ? "PDF" : "Word document";

  return (
    <div>
      <h2 tabIndex={-1} data-step-heading className="type-title-l text-heading outline-none">
        Upload proposal draft
      </h2>
      <p className="type-body mt-2 text-text-2">
        Evaluators read the draft you choose here. We picked the current draft of this proposal, so you can continue as is.
      </p>

      <div className={cn(card, "mt-5 p-4 md:p-5")}>
        <p className="type-label text-text-2">Draft to evaluate</p>
        <div className="mt-2 flex items-center gap-3 rounded-[16px] bg-bg px-3.5 py-3">
          <FileText {...ICON_20} className="shrink-0 text-text-3" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="type-body-s truncate font-semibold text-text-1">{file.name}</p>
            <p className="type-caption text-text-3">
              {kind} <span aria-hidden>·</span> <span className="type-num-s">{file.size}</span> <span aria-hidden>·</span>{" "}
              {isDraft ? (
                <>
                  Current draft, v<span className="type-num-s">{proposal.version}</span>, saved {proposal.saved}
                </>
              ) : (
                "Uploaded in this session"
              )}
            </p>
          </div>
          {!isDraft && (
            <Button variant="ghost" size="sm" onClick={() => { onFile(null); setError(null); }}>
              Use current draft
            </Button>
          )}
        </div>

        {picking && (
          <div className="mt-4">
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}
              className={cn(
                "flex flex-col items-center gap-2 rounded-[20px] border border-dashed px-4 py-8 text-center",
                drag ? "border-accent-solid bg-accent-tint" : "border-border-strong bg-surface",
              )}
            >
              <Upload {...ICON_20} className="text-text-3" aria-hidden />
              <p className="type-body-s text-text-1">Drag a file here, or</p>
              <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
                Choose a file
              </Button>
              <p className="type-caption text-text-3">Word (.doc, .docx) or PDF, up to 25 MB. The file stays in your browser.</p>
              <input
                ref={input}
                type="file"
                accept=".doc,.docx,.pdf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="sr-only-ui"
                tabIndex={-1}
                aria-label="Upload a Word or PDF file"
                onChange={(e) => { accept(e.target.files?.[0]); e.target.value = ""; }}
              />
            </div>
            {error && (
              <p role="alert" className="type-body-s mt-2 text-danger">
                {error}
              </p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={onContinue} data-autofocus>
            Continue
          </Button>
          <Button
            variant="secondary"
            aria-expanded={picking}
            onClick={() => {
              setPicking((p) => !p);
              setError(null);
            }}
          >
            {picking ? "Keep this file" : "Use a different file"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SelectStep({
  criteria,
  evalNote,
  selected,
  onChange,
  onBack,
  onRun,
}: {
  criteria: ReturnType<typeof getContent>["criteria"];
  evalNote: string;
  selected: string[];
  onChange: (ids: string[]) => void;
  onBack: () => void;
  onRun: () => void;
}) {
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const none = selected.length === 0;

  return (
    <div>
      <h2 tabIndex={-1} data-step-heading className="type-title-l text-heading outline-none">
        Select your evaluators
      </h2>
      <p className="type-body mt-2 text-text-2">
        Each evaluator reads the draft through one lens and scores it against the solicitation&rsquo;s criteria. We chose three that cover most
        evaluations. Adjust them to match who will read your bid.
      </p>

      <div className={cn(card, "mt-5 p-4 md:p-5")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-label text-text-2" aria-live="polite">
            <span className="type-num">{selected.length}</span> of {EVALUATORS.length} selected
          </p>
          <div className="flex items-center gap-1">
            <Button variant="link" size="sm" onClick={() => onChange(EVALUATORS.map((e) => e.id))}>
              Select all
            </Button>
            <span aria-hidden className="text-text-3">
              ·
            </span>
            <Button variant="link" size="sm" onClick={() => onChange([])}>
              Clear
            </Button>
          </div>
        </div>

        <fieldset className="mt-3 border-0 p-0">
          <legend className="sr-only-ui">Evaluators</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {EVALUATORS.map((e) => {
              const focus = focusCriteria(e, criteria, 2);
              return (
                <label
                  key={e.id}
                  className={cn(
                    "group relative flex cursor-pointer gap-3 rounded-[20px] border border-border-strong bg-surface p-4 transition-colors duration-[120ms]",
                    "hover:bg-bg has-checked:border-accent-button has-checked:bg-bg",
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring",
                  )}
                >
                  <input type="checkbox" className="sr-only-ui" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="type-label block text-heading">{e.name}</span>
                    <span className="type-body-s mt-0.5 block text-text-2">{e.question}</span>
                    <span className="type-caption mt-2 block text-text-3">
                      Weighs most: {focus.map((c) => c.name.toLowerCase()).join(", ")}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-r1 border-2 border-border-strong bg-surface text-white group-has-checked:border-accent-button group-has-checked:bg-accent-button"
                  >
                    <Check {...ICON_14} size={12} className="hidden group-has-checked:block" />
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <details className={cn("group mt-4", tile)}>
          <summary className="type-label flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-text-1 marker:hidden [&::-webkit-details-marker]:hidden">
            Scoring rubric
            <ChevronDown {...ICON} className="text-text-3 transition-transform duration-[120ms] group-open:rotate-180" aria-hidden />
          </summary>
          <div className="px-4 pb-4 pt-1">
            <p className="type-body-s text-text-2">{evalNote}</p>
            <dl className="mt-3 divide-y divide-border">
              {criteria.map((c) => (
                <div key={c.id} className="flex items-baseline justify-between gap-3 py-2">
                  <dt className="type-body-s text-text-1">
                    {c.name} <span className="type-caption text-text-3">Section <span className="font-mono">{c.rfp}</span></span>
                  </dt>
                  <dd className="type-num font-semibold text-text-1">{c.weight}%</dd>
                </div>
              ))}
            </dl>
            <p className="type-caption mt-2 text-text-3">Weights come from the solicitation. Each evaluator also leans on the criteria that match its lens.</p>
          </div>
        </details>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={onRun} disabled={none} data-autofocus>
            Run evaluation
          </Button>
          <Button variant="secondary" onClick={onBack}>
            Back
          </Button>
          {none && (
            <p role="alert" className="type-body-s text-danger">
              Select at least one evaluator.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
