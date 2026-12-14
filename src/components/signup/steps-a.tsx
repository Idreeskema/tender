"use client";

import { useMemo, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Input } from "@/components/ui";
import { CUSTOMER_TYPES, CERTS, AGENCY_SUGGESTIONS } from "./data";
import { ErrorLine, NumberField, RemovableChip, SectionRule, TextField, ToggleChip } from "./controls";
import { isFreeMail, validateAccount, type Errors, type Wizard } from "./state";

export { StepGeography } from "./geo/GeographyStep";
export { StepCapabilities } from "./CapabilitiesStep";

type P = { w: Wizard; patch: <K extends keyof Wizard>(k: K, v: Partial<Wizard[K]>) => void; errors: Errors };

/* 1. Account ---------------------------------------------------------- */
export function StepAccount({ w, patch }: P) {
  const a = w.account;
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const set = (v: Partial<typeof a>) => patch("account", v);
  const all = validateAccount(a);
  const err = (k: string) => (touched[k] ? all[k] : undefined);
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));
  const freeMail = a.email.includes("@") && isFreeMail(a.email);
  return (
    <div className="space-y-5">
      <TextField id="su-name" label="Name" required autoComplete="name" value={a.name} onChange={(e) => set({ name: e.target.value })} onBlur={blur("name")} error={err("name")} placeholder="Priya Raman" />
      <div>
        <TextField id="su-email" label="Email" required type="email" autoComplete="email" value={a.email} onChange={(e) => set({ email: e.target.value })} onBlur={blur("email")} error={err("email")} placeholder="priya@delmarmechanical.com"
          help="We email a verification link. Teammates at the same domain join this workspace." />
        {freeMail && !all.email ? (
          <p className="mt-2 flex items-start gap-1.5 type-caption text-warning" role="status">
            <TriangleAlert size={14} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
            <span>This is a personal address. You can continue, but a company email lets us match your domain to an existing workspace.</span>
          </p>
        ) : null}
      </div>
      <TextField id="su-company" label="Company" required autoComplete="organization" value={a.company} onChange={(e) => set({ company: e.target.value })} onBlur={blur("company")} error={err("company")} placeholder="Delmar Mechanical, Inc." />
      <TextField id="su-web" label="Website" prefixText="https://" type="text" inputMode="url" autoComplete="url" value={a.website.replace(/^https?:\/\//i, "")}
        onChange={(e) => set({ website: e.target.value.replace(/^https?:\/\//i, "") })} onBlur={blur("website")} error={err("website")} placeholder="delmarmechanical.com"
        help="Optional. We read it once to suggest capabilities." />
      <TextField id="su-phone" label="Company Phone" type="tel" autoComplete="tel" value={a.phone} onChange={(e) => set({ phone: e.target.value })} onBlur={blur("phone")} error={err("phone")} placeholder="555-555-5555" help="Optional." />
    </div>
  );
}

/* 3. Customers -------------------------------------------------------- */
export function StepCustomers({ w, patch, errors }: P) {
  const c = w.customers;
  const set = (v: Partial<typeof c>) => patch("customers", v);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const options = useMemo(() => {
    const t = q.trim().toLowerCase();
    return AGENCY_SUGGESTIONS.filter((a) => !c.agencies.includes(a) && (!t || a.toLowerCase().includes(t))).slice(0, 6);
  }, [q, c.agencies]);
  const add = (name: string) => { if (name && !c.agencies.includes(name)) set({ agencies: [...c.agencies, name] }); setQ(""); setActive(0); };
  const toggleType = (id: string) => set({ types: c.types.includes(id) ? c.types.filter((t) => t !== id) : [...c.types, id] });
  const toggleCert = (id: string) => set({ certs: c.certs.includes(id) ? c.certs.filter((t) => t !== id) : [...c.certs, id] });

  return (
    <div>
      <SectionRule title={`Customer types (${c.types.length} selected)`}>
        <div role="group" aria-label="Customer types" aria-describedby={errors.types ? "su-types-err" : undefined} className="grid gap-3 sm:grid-cols-2">
          {CUSTOMER_TYPES.map((t) => {
            const on = c.types.includes(t.id);
            return (
              <button key={t.id} type="button" aria-pressed={on} onClick={() => toggleType(t.id)}
                className={cn("flex min-h-16 flex-col justify-center rounded-r3 border px-4 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                  on ? "border-accent bg-accent-tint" : "border-border bg-surface hover:border-border-strong hover:bg-bg")}>
                <span className={cn("type-body font-semibold", on ? "text-accent" : "text-text-1")}>{t.label}</span>
                <span className="type-caption text-text-3">{t.example}</span>
              </button>
            );
          })}
        </div>
        {errors.types ? <ErrorLine id="su-types-err">{errors.types}</ErrorLine> : null}
      </SectionRule>

      <SectionRule title="Target agencies">
        <div className="relative">
          <label htmlFor="su-agency" className="mb-1.5 block type-label text-text-1">Agencies you want to win from</label>
          <Input id="su-agency" size="lg" role="combobox" aria-expanded={open && options.length > 0} aria-controls="su-agency-list" aria-autocomplete="list"
            aria-activedescendant={open && options[active] ? `su-ag-${active}` : undefined}
            value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); if (open && options[active]) add(options[active]); else if (q.trim()) add(q.trim()); }
              else if (e.key === "Escape") setOpen(false);
            }}
            placeholder="Type an agency, district, or university" />
          {open && options.length > 0 ? (
            <ul id="su-agency-list" role="listbox" className="absolute left-0 right-0 z-popover mt-1 rounded-r3 bg-surface py-1 shadow-l1">
              {options.map((o, i) => (
                <li key={o} id={`su-ag-${i}`} role="option" aria-selected={i === active} onMouseDown={(e) => { e.preventDefault(); add(o); }}
                  className={cn("flex min-h-10 cursor-pointer items-center px-3 type-body", i === active ? "bg-accent-tint text-accent" : "text-text-1")}>{o}</li>
              ))}
            </ul>
          ) : null}
          {c.agencies.length ? (
            <div className="mt-2 flex flex-wrap gap-2">{c.agencies.map((a) => <RemovableChip key={a} label={a} onRemove={() => set({ agencies: c.agencies.filter((x) => x !== a) })} />)}</div>
          ) : null}
          <p className="mt-1 type-caption text-text-3">Optional. Agencies like these get a ranking boost. Press Enter to add one that isn&apos;t listed.</p>
        </div>
      </SectionRule>

      <SectionRule title="Typical contract size">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="su-min" label="Minimum" prefix="$" value={c.min} onChange={(n) => set({ min: n })} />
          <NumberField id="su-max" label="Maximum" prefix="$" value={c.max} onChange={(n) => set({ max: n })} error={errors.max} />
        </div>
      </SectionRule>

      <SectionRule title={`Certifications and set-aside status (${c.certs.length})`}>
        <div role="group" aria-label="Certifications" className="flex flex-wrap gap-2">
          {CERTS.map((x) => <ToggleChip key={x.id} pressed={c.certs.includes(x.id)} onClick={() => toggleCert(x.id)} title={x.full}>{x.label}</ToggleChip>)}
        </div>
        <p className="type-caption text-text-3">Set-aside opportunities you can&apos;t bid on are hidden. Ones you qualify for rank higher.</p>
      </SectionRule>
    </div>
  );
}
