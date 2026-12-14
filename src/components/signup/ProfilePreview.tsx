"use client";

import { formatCurrencyCompact } from "@/lib/format";
import { capLabel } from "./capabilities-data";
import { profileLists } from "./steps-b";
import type { Wizard } from "./state";

function Line({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-border py-2 last:border-b-0">
      <dt className="type-caption text-text-3">{k}</dt>
      <dd className="type-body-s text-text-1">{children}</dd>
    </div>
  );
}
const empty = <span className="text-text-3">Not set yet</span>;

/** Live read-only profile that updates as the wizard state changes. */
export function ProfilePreview({ w }: { w: Wizard }) {
  const { s, types, certs, priority } = profileLists(w);
  const a = w.account;
  const places = s.length > 3 ? `${s.slice(0, 3).join(", ")} +${s.length - 3}` : s.join(", ");
  const caps = w.caps.selected;
  return (
    <section aria-label="Profile preview">
      <dl aria-live="polite" aria-atomic="false">
        <Line k="Company">{a.company ? <>{a.company}{a.name ? <span className="text-text-3">, {a.name}</span> : null}</> : empty}</Line>
        <Line k="Coverage">{w.geo.nationwide ? "Nationwide" : places || empty}{w.geo.federal ? "" : <span className="text-text-3">, no federal</span>}</Line>
        {priority.length ? <Line k="Priority">{priority.join(", ")}</Line> : null}
        <Line k="Buyers">{types.length ? types.join(", ") : empty}</Line>
        <Line k="Contract size"><span className="tabular-nums">{formatCurrencyCompact(w.customers.min)} to {formatCurrencyCompact(w.customers.max)}</span></Line>
        <Line k="Status">{certs.length ? certs.join(", ") : empty}</Line>
        <Line k="Capabilities">{caps.length ? caps.slice(0, 4).map(capLabel).join(", ") + (caps.length > 4 ? ` +${caps.length - 4}` : "") : empty}</Line>
      </dl>
    </section>
  );
}
