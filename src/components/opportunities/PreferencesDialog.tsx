"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChipMultiSelect, withCount } from "@/components/ui/ChipMultiSelect";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { CERTIFICATIONS, NAICS_OPTIONS, US_STATES } from "@/lib/mock-data";
import type { Preferences } from "./inbox-store";

const NAICS = NAICS_OPTIONS.map((n) => ({ value: n.code, label: n.title, hint: n.code }));
const STATES = US_STATES.map((s) => ({ value: s.code, label: s.name, group: s.region }));
const SET_ASIDES = CERTIFICATIONS.map((c) => ({ value: c.code, label: c.code, group: undefined }));

const toNum = (v: string): number | null => {
  const n = Number(v.replace(/[$,\s]/g, ""));
  return v.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
};
const fmt = (n: number | null) => (n === null ? "" : new Intl.NumberFormat("en-US").format(n));

/** Edits the saved matching preferences. Writes to client state only. */
export function PreferencesDialog({
  prefs,
  onSave,
  onClose,
}: {
  prefs: Preferences;
  onSave: (p: Preferences) => void;
  onClose: () => void;
}) {
  const [naics, setNaics] = useState(prefs.naics);
  const [states, setStates] = useState(prefs.states);
  const [setAsides, setSetAsides] = useState(prefs.setAsides);
  const [min, setMin] = useState(fmt(prefs.min));
  const [max, setMax] = useState(fmt(prefs.max));
  const [err, setErr] = useState<{ naics?: string; states?: string; range?: string }>({});

  const save = () => {
    const e: typeof err = {};
    const lo = toNum(min);
    const hi = toNum(max);
    if (naics.length === 0) e.naics = "Pick at least one NAICS code so Tender can match solicitations.";
    if (states.length === 0) e.states = "Pick at least one state.";
    if ((min.trim() && lo === null) || (max.trim() && hi === null)) e.range = "Enter whole dollar amounts, such as 1,000,000.";
    else if (lo !== null && hi !== null && lo > hi) e.range = "The minimum is higher than the maximum. Swap them or lower the minimum.";
    setErr(e);
    if (Object.keys(e).length) return;
    onSave({ naics, states, setAsides, min: lo, max: hi });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Matching preferences"
      description="Tender scores new solicitations against these. Changes apply to this session only."
      footer={
        <>
          <Link href="/settings" className="type-label mr-auto self-center text-accent hover:text-accent-hover hover:underline">
            Full profile in Settings
          </Link>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>Save preferences</Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <Field label={withCount("NAICS codes", naics.length)} error={err.naics}>
          <ChipMultiSelect options={NAICS} value={naics} onChange={setNaics} chipText="value" maxVisibleChips={8} placeholder="Search code or title" aria-label="NAICS codes" />
        </Field>
        <Field label={withCount("States", states.length)} error={err.states}>
          <ChipMultiSelect options={STATES} value={states} onChange={setStates} chipText="value" maxVisibleChips={8} placeholder="Search states" aria-label="States" />
        </Field>
        <div>
          <p className="type-label mb-[6px] text-text-1">Set-asides you qualify for</p>
          <ChipMultiSelect variant="grid" options={SET_ASIDES} value={setAsides} onChange={setSetAsides} groupShortcuts={false} aria-label="Set-asides" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contract value from" error={err.range}>
            <Input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder="1,000,000" leftIcon={<span className="type-body text-text-2">$</span>} />
          </Field>
          <Field label="Contract value up to">
            <Input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder="6,000,000" leftIcon={<span className="type-body text-text-2">$</span>} />
          </Field>
        </div>
      </div>
    </Dialog>
  );
}
