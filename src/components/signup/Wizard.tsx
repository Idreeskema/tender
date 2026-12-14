"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, CircleHelp } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button, Stepper } from "@/components/ui";
import { formatNumber } from "@/lib/format";
import { BUILD_STAGES, STEPS } from "./data";
import { Spinner } from "./controls";
import { StepAccount, StepCapabilities, StepCustomers, StepGeography } from "./steps-a";
import { StepSummary, useEstimate } from "./steps-b";
import { validateStep, useWizard, type Errors } from "./state";
import { ProfilePreview } from "./ProfilePreview";
import { Results } from "./Results";

const COPY = [
  { title: "Create your account", body: "Tell us who you are and which company you bid for." },
  { title: "Select Your Geography", body: "Choose where you want to receive RFPs. We use this to filter place of performance." },
  { title: "Who do you sell to?", body: "Buyer types set which portals and agencies we read. Contract size and certifications decide what is worth your time." },
  { title: "Select Your Capabilities", body: "Choose the capabilities that best represent your organization's expertise" },
  { title: "Review and confirm", body: "This is what we match against. Edit anything, then we build your first feed." },
];

const FIELD_ORDER: Record<number, string[]> = {
  0: ["name", "email", "company", "website", "phone"],
  1: ["scope", "states"],
  2: ["types", "max"],
  3: ["caps"],
  4: ["confirmed", "consent"],
};
const FIELD_ID: Record<string, string> = {
  name: "su-name", company: "su-company", email: "su-email", website: "su-web", phone: "su-phone",
  scope: "su-scope", states: "su-states", types: "su-types-err", max: "su-max", caps: "su-caps",
  confirmed: "su-confirm", consent: "su-consent",
};

function Header({ step, maxStep, onGo, showStepper }: { step: number; maxStep: number; onGo: (i: number) => void; showStepper: boolean }) {
  void maxStep;
  return (
    <header className="px-4 pt-4 md:px-8 md:pt-6">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto] items-center gap-y-4 md:grid-cols-[1fr_minmax(0,640px)_1fr]">
        <Link href="/" aria-label="Tender home" className="justify-self-start"><Logo /></Link>
        {showStepper ? (
          <Stepper current={step} steps={STEPS} onStepClick={onGo} aria-label="Signup progress" className="order-3 col-span-2 md:order-none md:col-span-1" />
        ) : <span />}
        <Link href="/#faq" className="inline-flex items-center gap-1.5 justify-self-end type-body font-semibold text-accent hover:underline">
          <CircleHelp size={18} strokeWidth={1.75} aria-hidden />Help
        </Link>
      </div>
    </header>
  );
}

function Building({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => n + 1), 850);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (i >= BUILD_STAGES.length) onDone(); }, [i, onDone]);
  return (
    <main id="main" className="mx-auto w-full max-w-[640px] flex-1 px-4 py-12 md:py-16">
      <div className="rounded-r3 bg-surface p-5 sm:p-[30px]">
        <h1 className="text-[22px] font-semibold leading-8 text-text-1">Building your feed</h1>
        <p className="mt-2 type-body text-text-2">This takes a few seconds. You can close this tab; your profile is saved.</p>
        <ol className="mt-6 space-y-1" aria-live="polite">
          {BUILD_STAGES.map((s, k) => (
            <li key={s} className="flex items-center gap-3 rounded-r2 px-2 py-2.5 type-body">
              <span className="flex h-5 w-5 items-center justify-center" aria-hidden>
                {k < i ? <Check size={16} strokeWidth={2.25} className="text-accent" /> : k === i ? <Spinner /> : <span className="h-2.5 w-2.5 rounded-full border-2 border-border-strong" />}
              </span>
              <span className={k <= i ? "text-text-1" : "text-text-3"}>{s}</span>
              <span className="sr-only-ui">{k < i ? "done" : k === i ? "in progress" : "waiting"}</span>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}

export function SignupWizard() {
  const { w, setW, patch, hydrated, restored, dismissRestored } = useWizard();
  const [attempted, setAttempted] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const est = useEstimate(w);

  // Once the user has tried to continue, validate live so errors clear as they fix them.
  const errors: Errors = attempted ? validateStep(w.step, w) : {};
  // Move focus to the step title on step change (not on first paint).
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    titleRef.current?.focus();
    window.scrollTo({ top: 0 });
  }, [w.step, w.phase]);

  const go = (i: number) => { setAttempted(false); setW((p) => ({ ...p, step: i, maxStep: Math.max(p.maxStep, i) })); };

  const next = () => {
    const e = validateStep(w.step, w);
    setAttempted(true);
    const keys = FIELD_ORDER[w.step].filter((k) => e[k]);
    if (keys.length) {
      const el = document.getElementById(FIELD_ID[keys[0]]);
      (el?.closest("fieldset, [role=group]")?.querySelector("input,button") as HTMLElement | null ?? el)?.focus?.();
      document.getElementById("su-error-summary")?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (w.step === 4) { setW((p) => ({ ...p, phase: "building" })); return; }
    go(w.step + 1);
  };

  if (!hydrated) return <div className="min-h-screen bg-bg bg-[image:var(--bg-gradient)]" aria-busy="true" />;

  if (w.phase === "building") {
    return (
      <div className="flex min-h-screen flex-col bg-bg bg-[image:var(--bg-gradient)]">
        <Header step={w.step} maxStep={w.maxStep} onGo={go} showStepper={false} />
        <Building onDone={() => setW((p) => ({ ...p, phase: "results" }))} />
      </div>
    );
  }
  if (w.phase === "results") {
    return (
      <div className="min-h-screen bg-bg">
        <Header step={w.step} maxStep={w.maxStep} onGo={go} showStepper={false} />
        <main id="main"><Results w={w} onEdit={() => setW((p) => ({ ...p, phase: "form", step: 4 }))} /></main>
      </div>
    );
  }

  const errKeys = Object.keys(errors);
  const copy = COPY[w.step];
  const blocked = w.step === 0 && Object.keys(validateStep(0, w)).length > 0;
  const wide = w.step !== 0;
  const maxW = wide ? "max-w-[800px]" : "max-w-[640px]";

  return (
    <div className="flex min-h-screen flex-col bg-bg bg-[image:var(--bg-gradient)]">
      <Header step={w.step} maxStep={w.maxStep} onGo={go} showStepper />
      <main id="main" className={`mx-auto w-full flex-1 px-4 pb-24 pt-8 md:pb-28 md:pt-10 ${maxW}`}>
        {restored ? (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-r3 bg-surface px-4 py-3" role="status">
            <p className="type-body text-text-1">We restored your saved progress from this browser.</p>
            <button type="button" onClick={dismissRestored} className="type-label font-semibold text-accent hover:underline">Dismiss</button>
          </div>
        ) : null}

        <div className="mb-6 text-center">
          <h1 ref={titleRef} tabIndex={-1} className="text-[22px] font-semibold leading-8 text-text-1 outline-none">{copy.title}</h1>
          <p className="mx-auto mt-1 max-w-[56ch] type-body text-text-2">{copy.body}</p>
        </div>

        <form noValidate onSubmit={(e) => { e.preventDefault(); if (!blocked) next(); }} aria-label={`${STEPS[w.step]} step`} className="rounded-r3 bg-surface p-5 sm:p-[30px]">
          {errKeys.length ? (
            <div id="su-error-summary" role="alert" className="mb-6 rounded-r3 border border-danger-border bg-chip-danger-bg px-4 py-3">
              <h2 className="type-title-m text-danger">Fix {errKeys.length} {errKeys.length === 1 ? "thing" : "things"} to continue</h2>
              <ul className="mt-1 list-none space-y-0.5">
                {errKeys.map((k) => (
                  <li key={k} className="type-body-s">
                    <a href={`#${FIELD_ID[k]}`} className="text-danger underline underline-offset-2" onClick={(ev) => { ev.preventDefault(); document.getElementById(FIELD_ID[k])?.focus(); }}>{errors[k]}</a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {w.step === 0 && <StepAccount w={w} patch={patch} errors={errors} />}
          {w.step === 1 && <StepGeography w={w} patch={patch} errors={errors} />}
          {w.step === 2 && <StepCustomers w={w} patch={patch} errors={errors} />}
          {w.step === 3 && <StepCapabilities w={w} patch={patch} errors={errors} />}
          {w.step === 4 && <StepSummary w={w} patch={patch} errors={errors} onEdit={go} />}

          <div className="mt-8 flex items-center justify-between gap-3">
            {w.step > 0 ? (
              <Button size="lg" onClick={() => go(w.step - 1)} leftIcon={<ChevronLeft size={16} strokeWidth={1.75} aria-hidden />}
                className="md:fixed md:bottom-6 md:left-6 md:z-bar md:shadow-l1">Previous</Button>
            ) : null}
            <Button type="submit" variant="primary" size="lg" disabled={blocked} className="ml-auto min-w-28">
              {w.step === 4 ? "Show my top 10" : "Next"}
            </Button>
          </div>
        </form>

        {w.step > 0 ? (
          <details className="mt-4 rounded-r3 bg-surface">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 type-label text-text-1">
              <span>Profile preview</span>
              <span className="font-normal text-text-2" aria-live="polite"><span className="font-semibold text-text-1 tabular-nums">{formatNumber(est)}</span> open solicitations fit so far</span>
            </summary>
            <div className="border-t border-border px-4 pb-2"><ProfilePreview w={w} /></div>
          </details>
        ) : null}
      </main>
    </div>
  );
}
