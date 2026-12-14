"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Checkbox, Input } from "@/components/ui";
import { CAP_CATEGORIES, capLabel } from "./capabilities-data";
import { ErrorLine, RemovableChip } from "./controls";
import type { Errors, Wizard } from "./state";

type P = { w: Wizard; patch: <K extends keyof Wizard>(k: K, v: Partial<Wizard[K]>) => void; errors: Errors };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, (m) => `\\${m}`);

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${esc(q)})`, "ig"));
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <mark key={i} className="rounded-r1 bg-accent-tint px-0.5 text-accent">{p}</mark> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

export function StepCapabilities({ w, patch, errors }: P) {
  const sel = w.caps.selected;
  const selSet = useMemo(() => new Set(sel), [sel]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const term = q.trim();
  const lower = term.toLowerCase();

  const groups = useMemo(() => {
    if (!lower) return CAP_CATEGORIES.map((c) => ({ cat: c, items: c.items }));
    return CAP_CATEGORIES.map((c) => {
      const catHit = c.name.toLowerCase().includes(lower);
      return { cat: c, items: catHit ? c.items : c.items.filter((i) => i.name.toLowerCase().includes(lower) || i.desc.toLowerCase().includes(lower)) };
    }).filter((g) => g.items.length > 0);
  }, [lower]);

  const toggle = (id: string) => patch("caps", { selected: selSet.has(id) ? sel.filter((x) => x !== id) : [...sel, id] });
  const toggleOpen = (id: string) => setOpen((p) => { const s = new Set(p); if (s.has(id)) s.delete(id); else s.add(id); return s; });

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <Input
            id="su-caps" size="lg" aria-label="Search capabilities" aria-describedby={errors.caps ? "su-caps-err" : undefined} invalid={!!errors.caps}
            leftIcon={<Search size={16} strokeWidth={1.75} />} placeholder="Search capabilities or descriptions..."
            value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
          />
        </div>
        <p className="shrink-0 type-body text-text-2" role="status" aria-live="polite"><span className="font-semibold text-text-1">{sel.length}</span> selected</p>
      </div>
      {errors.caps ? <ErrorLine id="su-caps-err">{errors.caps}</ErrorLine> : null}

      {sel.length ? (
        <ul className="mt-4 flex max-h-28 flex-wrap gap-2 overflow-y-auto" aria-label="Selected capabilities">
          {sel.map((id) => <li key={id}><RemovableChip label={capLabel(id)} onRemove={() => toggle(id)} /></li>)}
        </ul>
      ) : null}

      <div className="mt-5 divide-y divide-border rounded-r3 border border-border">
        {groups.length === 0 ? <p className="p-5 type-body text-text-3">No capability matches &ldquo;{term}&rdquo;. Try a broader word such as roofing or software.</p> : null}
        {groups.map(({ cat, items }) => {
          const isOpen = !!lower || open.has(cat.id);
          const count = cat.items.filter((i) => selSet.has(i.id)).length;
          const pid = `cap-${cat.id}`;
          return (
            <section key={cat.id}>
              <h3>
                <button
                  type="button" aria-expanded={isOpen} aria-controls={pid} onClick={() => !lower && toggleOpen(cat.id)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left hover:bg-bg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span className="type-body font-semibold text-text-1">
                    <Highlight text={cat.name} q={term} />{" "}
                    <span className={cn("font-normal", count ? "text-accent" : "text-text-3")}>({count}/{cat.items.length})</span>
                  </span>
                  <ChevronDown size={18} strokeWidth={1.75} aria-hidden className={cn("shrink-0 text-text-3 transition-transform", isOpen && "rotate-180")} />
                </button>
              </h3>
              {isOpen ? (
                <ul id={pid} className="space-y-1 px-4 pb-3 pt-1">
                  {items.map((it) => (
                    <li key={it.id}>
                      <Checkbox
                        className="w-full rounded-r2 px-1 py-2 hover:bg-bg"
                        checked={selSet.has(it.id)} onChange={() => toggle(it.id)}
                        label={<span className="type-body font-medium text-text-1"><Highlight text={it.name} q={term} /></span>}
                        description={<Highlight text={it.desc} q={term} />}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
