"use client";

import { formatNumber, formatCurrencyCompact } from "@/lib/format";
import { CUSTOMER_TYPES, CERTS, stateName, estimateMatches } from "./data";
import { capLabel } from "./capabilities-data";
import { Checkbox, RemovableChip } from "./controls";
import { coverageUnits, totalCounties } from "./geo/geo-data";
import type { Errors, Wizard } from "./state";

type P = { w: Wizard; patch: <K extends keyof Wizard>(k: K, v: Partial<Wizard[K]>) => void; errors: Errors };

export function profileLists(w: Wizard) {
  const g = w.geo;
  const s = g.nationwide ? ["Nationwide"] : g.states.map((c) => {
    const n = g.counties[c]?.length;
    return n ? `${stateName(c)} (${n} of ${totalCounties(c)} counties)` : stateName(c);
  });
  const types = w.customers.types.map((id) => CUSTOMER_TYPES.find((t) => t.id === id)?.label ?? id);
  const certs = w.customers.certs.map((id) => CERTS.find((t) => t.id === id)?.label ?? id);
  const priority = g.priority.map((p) => p.label);
  return { s, types, certs, priority };
}

export function useEstimate(w: Wizard) {
  return estimateMatches({
    geoUnits: coverageUnits(w.geo), nationwide: w.geo.nationwide, federal: w.geo.federal,
    types: w.customers.types, capCount: w.caps.selected.length, certs: w.customers.certs,
    min: w.customers.min, max: w.customers.max,
  });
}

function Card({ title, step, onEdit, children }: { title: string; step: number; onEdit: (s: number) => void; children: React.ReactNode }) {
  return (
    <section className="rounded-r3 border border-border">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="type-title-m text-text-1">{title}</h3>
        <button type="button" onClick={() => onEdit(step)} className="type-label text-accent hover:underline" aria-label={`Edit ${title}`}>Edit</button>
      </header>
      <dl className="divide-y divide-border">{children}</dl>
    </section>
  );
}
function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="type-body-s text-text-3">{k}</dt>
      <dd className="type-body-s text-text-1">{children}</dd>
    </div>
  );
}

export function StepSummary({ w, patch, errors, onEdit }: P & { onEdit: (s: number) => void }) {
  const { s, types, certs, priority } = profileLists(w);
  const est = useEstimate(w);
  const a = w.account, g = w.geo, cu = w.customers, c = w.caps;
  const caps = c.selected;
  return (
    <div className="space-y-5">
      <p className="rounded-r3 bg-accent-tint px-4 py-3 type-body text-text-1">
        <span className="mr-1 text-xl font-semibold text-accent" aria-live="polite">{formatNumber(est)}</span>
        open solicitations fit this profile today. We&apos;ll show the ten that fit best.
      </p>

      <Card title="Account" step={0} onEdit={onEdit}>
        <Row k="Name">{a.name}, {a.company}</Row>
        <Row k="Email">{a.email}</Row>
        {a.website || a.phone ? <Row k="Website and phone">{[a.website && `https://${a.website}`, a.phone].filter(Boolean).join(", ")}</Row> : null}
      </Card>
      <Card title="Geography" step={1} onEdit={onEdit}>
        <Row k={g.nationwide ? "Coverage" : `States (${g.states.length})`}>{s.join(", ")}</Row>
        {priority.length ? <Row k="Priority">{priority.join(", ")}</Row> : null}
        <Row k="Federal work">{g.federal ? "Included" : "Not included"}</Row>
      </Card>
      <Card title="Customers" step={2} onEdit={onEdit}>
        <Row k="Buyer types">{types.join(", ")}</Row>
        {cu.agencies.length ? <Row k="Target agencies">{cu.agencies.join(", ")}</Row> : null}
        <Row k="Contract size"><span className="tabular-nums">{formatCurrencyCompact(cu.min)} to {formatCurrencyCompact(cu.max)}</span></Row>
        <Row k="Certifications">{certs.length ? certs.join(", ") : "None listed"}</Row>
      </Card>
      <Card title="Capabilities" step={3} onEdit={onEdit}>
        <Row k={`Capabilities (${caps.length})`}>{caps.slice(0, 8).map(capLabel).join(", ")}{caps.length > 8 ? `, +${caps.length - 8} more` : ""}</Row>
      </Card>

      <section aria-labelledby="su-inferred" className="rounded-r3 border border-border p-4">
        <h3 id="su-inferred" className="type-title-m text-text-1">Your profile, as we read it</h3>
        <p className="mt-2 type-body text-text-2">
          We think you perform <strong className="font-semibold text-text-1">{caps.slice(0, 3).map(capLabel).join(", ") || "work in the categories you picked"}</strong>
          {" "}for <strong className="font-semibold text-text-1">{types.slice(0, 3).join(", ")}</strong> buyers
          {g.nationwide ? " nationwide" : ` in ${g.states.length > 3 ? `${g.states.length} states` : g.states.map(stateName).join(", ")}`}, contracts around{" "}
          <span className="tabular-nums">{formatCurrencyCompact(cu.min)} to {formatCurrencyCompact(cu.max)}</span>.
        </p>
        {caps.length ? <div className="mt-3 flex max-h-28 flex-wrap gap-2 overflow-y-auto">{caps.map((t) => <RemovableChip key={t} label={capLabel(t)} onRemove={() => patch("caps", { selected: caps.filter((x) => x !== t) })} />)}</div> : null}
        <div className="mt-4">
          <Checkbox id="su-confirm" checked={w.confirmedInferred} onChange={(v) => patch("confirmedInferred", v)} error={errors.confirmed}>
            This describes my firm. I can change it later in Settings.
          </Checkbox>
        </div>
      </section>

      <Checkbox id="su-consent" checked={w.consent} onChange={(v) => patch("consent", v)} error={errors.consent}>
        I agree to the <a className="prose-link text-accent" href="/terms">terms of service</a> and <a className="prose-link text-accent" href="/privacy">privacy policy</a>.
      </Checkbox>
    </div>
  );
}
