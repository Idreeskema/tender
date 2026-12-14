"use client";

import { useState } from "react";
import { BadgeCheck, Building2, MapPin, Users, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ChipMultiSelect, Field, ICON, Input, Select, Textarea, withCount } from "@/components/ui";
import { COMPANY_PROFILE } from "@/lib/mock-data";
import { Section } from "./section";

const ALL_STATES = ["TX", "OK", "LA", "NM", "AR", "KS", "CO", "AZ", "MS", "NE", "MO", "CA"];
const BUYERS = ["Federal civilian", "DoD", "State agencies", "K-12 districts", "Universities", "Municipal", "Transit"];
const CERTS = ["SB", "8(a)", "HUBZone", "SDVOSB", "WOSB"];
const RADII = ["50", "100", "250", "500", "1000"].map((r) => ({ value: r, label: `${r} miles` }));

const opts = (list: string[]) => list.map((x) => ({ value: x, label: x }));

const initial = {
  company: COMPANY_PROFILE.name,
  uei: COMPANY_PROFILE.uei,
  email: COMPANY_PROFILE.team[0].email,
  states: COMPANY_PROFILE.states as string[],
  radius: String(COMPANY_PROFILE.travelRadiusMiles),
  buyers: ["Federal civilian", "DoD", "K-12 districts", "Universities"],
  naics: COMPANY_PROFILE.naics.map((n) => n.code),
  certs: COMPANY_PROFILE.certifications as string[],
  min: String(COMPANY_PROFILE.contractMin),
  max: String(COMPANY_PROFILE.contractMax),
  pp: String(COMPANY_PROFILE.pastPerformanceCount),
  statement: COMPANY_PROFILE.capabilityStatement,
};

const naicsTitles: Record<string, string> = Object.fromEntries(COMPANY_PROFILE.naics.map((n) => [n.code, n.title]));

export function CompanyProfile() {
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [naicsInput, setNaicsInput] = useState("");
  const [naicsErr, setNaicsErr] = useState("");
  const dirty = JSON.stringify(v) !== JSON.stringify(initial) && !saved;

  function patch<K extends keyof typeof initial>(k: K, val: (typeof initial)[K]) {
    setV((p) => ({ ...p, [k]: val }));
    setSaved(false);
  }

  function addNaics() {
    const code = naicsInput.trim();
    if (!/^\d{6}$/.test(code)) {
      setNaicsErr("NAICS codes have 6 digits, for example 236220.");
      return;
    }
    if (v.naics.length >= 15) {
      setNaicsErr("You can list up to 15 codes. Remove one first.");
      return;
    }
    if (!v.naics.includes(code)) patch("naics", [...v.naics, code]);
    setNaicsInput("");
    setNaicsErr("");
  }

  return (
    <form
      className="space-y-4 md:space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        setSaved(true);
      }}
    >
      <Section id="co-id" icon={<Building2 {...ICON} />} tone="blue" title="Company" helper="Shown on exports and proposal cover sheets.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company name">
            <Input value={v.company} onChange={(e) => patch("company", e.target.value)} />
          </Field>
          <Field label="UEI" help="Read from SAM.gov. Not editable here.">
            <Input className="font-mono!" value={v.uei} readOnly />
          </Field>
          <Field label="Work email" className="sm:col-span-2">
            <Input type="email" value={v.email} onChange={(e) => patch("email", e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section id="co-geo" icon={<MapPin {...ICON} />} tone="green" title="Geography" helper="Used to filter place of performance and to score distance.">
        <fieldset className="m-0 border-0 p-0">
          <legend className="type-label mb-2 p-0 text-text-1">{withCount("States", v.states.length)}</legend>
          <ChipMultiSelect
            variant="grid"
            groupShortcuts={false}
            aria-label="States"
            options={opts(ALL_STATES)}
            value={v.states}
            onChange={(x) => patch("states", x)}
          />
        </fieldset>
        <Field label="Travel radius for on-site work" className="mt-5 max-w-[240px]">
          <Select options={RADII} value={v.radius} onChange={(x) => patch("radius", x)} />
        </Field>
      </Section>

      <Section id="co-buyers" icon={<Users {...ICON} />} tone="violet" title="Customers" helper="Buyer types you sell to. Agencies you have won with raise scores.">
        <ChipMultiSelect
          variant="grid"
          groupShortcuts={false}
          aria-label="Buyer types"
          options={opts(BUYERS)}
          value={v.buyers}
          onChange={(x) => patch("buyers", x)}
        />
      </Section>

      <Section id="co-cap" icon={<BadgeCheck {...ICON} />} tone="amber" title="Capabilities" helper="NAICS codes and certifications decide which set-asides you see.">
        <div>
          <label htmlFor="co-naics" className="type-label mb-2 block text-text-1">
            NAICS codes <span className="font-normal text-text-3">({v.naics.length} of 15)</span>
          </label>
          <ul className="mb-3 divide-y divide-surface overflow-hidden rounded-[20px] bg-bg px-1">
            {v.naics.map((c) => (
              <li key={c} className="flex items-center justify-between gap-3 py-1 pr-1 pl-3">
                <span className="type-body-s min-w-0">
                  <span className="mr-3 font-mono text-text-1">{c}</span>
                  <span className="text-text-2">{naicsTitles[c] ?? "Custom code"}</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label={`Remove NAICS ${c}`}
                  onClick={() => patch("naics", v.naics.filter((x) => x !== c))}
                >
                  <X {...ICON} aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Input
              id="co-naics"
              className="max-w-[200px] font-mono!"
              inputMode="numeric"
              value={naicsInput}
              invalid={!!naicsErr}
              onChange={(e) => {
                setNaicsInput(e.target.value);
                setNaicsErr("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addNaics();
                }
              }}
              placeholder="236220"
              aria-describedby={naicsErr ? "co-naics-err" : undefined}
            />
            <Button variant="secondary" onClick={addNaics}>Add code</Button>
          </div>
          {naicsErr ? (
            <p id="co-naics-err" role="alert" className="type-caption mt-1 text-danger">
              {naicsErr}
            </p>
          ) : null}
        </div>

        <fieldset className="m-0 mt-6 border-0 p-0">
          <legend className="type-label mb-2 p-0 text-text-1">Certifications and set-aside eligibility</legend>
          <ChipMultiSelect
            variant="grid"
            groupShortcuts={false}
            aria-label="Certifications"
            options={opts(CERTS)}
            value={v.certs}
            onChange={(x) => patch("certs", x)}
          />
        </fieldset>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Field label="Smallest contract" help="USD">
            <Input className="tabular" inputMode="numeric" value={v.min} onChange={(e) => patch("min", e.target.value)} />
          </Field>
          <Field label="Largest contract" help="USD">
            <Input className="tabular" inputMode="numeric" value={v.max} onChange={(e) => patch("max", e.target.value)} />
          </Field>
          <Field label="Past performance refs" help="Within 5 years">
            <Input className="tabular" inputMode="numeric" value={v.pp} onChange={(e) => patch("pp", e.target.value)} />
          </Field>
        </div>

        <Field label="Capability statement" className="mt-6" help="Tender reads this to judge fit. It is never shown to other firms.">
          <Textarea rows={5} value={v.statement} onChange={(e) => patch("statement", e.target.value)} />
        </Field>
      </Section>

      <div
        className={cn(
          "sticky bottom-3 z-sticky flex items-center justify-end gap-2 rounded-full border border-border-strong bg-surface py-2 pr-2 pl-5 md:bottom-4 md:gap-3",
          dirty ? "shadow-l1" : "shadow-raise",
        )}
      >
        <span className="type-body-s mr-auto min-w-0 text-text-2" aria-live="polite">
          {saved ? "Changes saved. Scores refresh in about 2 minutes." : dirty ? "Unsaved changes" : "No changes"}
        </span>
        {dirty && (
          <Button variant="ghost" className="max-sm:hidden" onClick={() => setV(initial)}>Discard</Button>
        )}
        <Button type="submit" variant="primary" disabled={!dirty}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
