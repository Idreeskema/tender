"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { AGENCY_TYPE_OPTIONS, DUE_DATE_OPTIONS, OPPORTUNITIES, SET_ASIDE_FILTERS } from "@/lib/mock-data";
import { formatCurrencyCompact } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ICON_14 } from "@/components/ui/icons";
import { Checkbox } from "./atoms";
import { STATE_OPTIONS, STATUS_FILTER_OPTIONS, SAVED_VIEWS, agencyType, activeFilterCount, type Filters } from "./filters";

export type Patch = Partial<Record<string, string | string[] | number | null>>;

const NAICS_LIST = Array.from(
  new Map(OPPORTUNITIES.map((o) => [o.naics, o.naicsTitle])).entries(),
).sort((a, b) => a[0].localeCompare(b[0]));

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function parseMoney(s: string): number | null {
  const m = s.trim().toLowerCase().replace(/[$,\s]/g, "").match(/^(\d*\.?\d+)([km]?)$/);
  if (!m) return null;
  return Math.round(Number(m[1]) * (m[2] === "m" ? 1_000_000 : m[2] === "k" ? 1_000 : 1));
}

function Group({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 px-5 py-3.5">
      <legend className="type-label float-left mb-2 w-full text-heading">
        {title}
        {count ? <span className="type-num-s ml-1 text-text-3">({count})</span> : null}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Option({ label, checked, onChange, count, mono }: { label: string; checked: boolean; onChange: () => void; count?: number; mono?: string }) {
  return (
    <div className="flex h-8 items-center gap-2">
      <Checkbox checked={checked} onChange={onChange} label={label} />
      <span className="type-body-s min-w-0 flex-1 cursor-pointer truncate text-text-1" onClick={onChange}>
        {mono && <span className="type-num mr-2 text-text-2">{mono}</span>}
        {label}
      </span>
      {count !== undefined && <span className="type-num-s text-text-3">{count}</span>}
    </div>
  );
}

function MoneyInput({ label, value, onCommit }: { label: string; value: number | null; onCommit: (v: number | null) => void }) {
  const [text, setText] = useState(value === null ? "" : formatCurrencyCompact(value));
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setText(value === null ? "" : formatCurrencyCompact(value));
  }
  return (
    <div className="min-w-0 flex-1">
      <label className="type-caption mb-1 block text-text-3">{label}</label>
      <Input
        size="sm"
        inputMode="decimal"
        placeholder="No limit"
        value={text}
        className="type-num rounded-full!"
        onChange={(e) => setText(e.target.value)}
        onBlur={() => onCommit(text.trim() === "" ? null : parseMoney(text))}
        onKeyDown={(e) => e.key === "Enter" && onCommit(text.trim() === "" ? null : parseMoney(text))}
      />
    </div>
  );
}

function ScoreSlider({ value, onCommit }: { value: number; onCommit: (v: number) => void }) {
  const [v, setV] = useState(value);
  const [synced, setSynced] = useState(value);
  if (synced !== value) {
    setSynced(value);
    setV(value);
  }
  useEffect(() => {
    if (v === value) return;
    const t = setTimeout(() => onCommit(v), 200);
    return () => clearTimeout(t);
  }, [v, value, onCommit]);
  return (
    <div>
      <div className="flex items-center gap-3">
        <input
          id="min-score"
          type="range"
          min={0}
          max={100}
          step={5}
          value={v}
          onChange={(e) => setV(Number(e.target.value))}
          className="h-6 flex-1 accent-[var(--accent-solid)]"
          aria-label="Minimum winnability"
        />
        <output htmlFor="min-score" className="type-num w-[3ch] text-right font-semibold text-text-1">{v}</output>
      </div>
      <div className="type-caption text-text-3">{v === 0 ? "Showing every score" : `Winnability ${v} and above`}</div>
    </div>
  );
}

export function FilterRail({
  filters: f,
  update,
  applyView,
  clear,
  className,
  variant = "rail",
}: {
  variant?: "rail" | "sheet";
  filters: Filters;
  update: (patch: Patch) => void;
  applyView: (query: string) => void;
  clear: () => void;
  className?: string;
}) {
  const [kw, setKw] = useState(f.q);
  const [kwSynced, setKwSynced] = useState(f.q);
  if (kwSynced !== f.q) {
    setKwSynced(f.q);
    setKw(f.q);
  }
  useEffect(() => {
    if (kw === f.q) return;
    const t = setTimeout(() => update({ q: kw }), 250);
    return () => clearTimeout(t);
  }, [kw, f.q, update]);

  const n = activeFilterCount(f);
  return (
    <div className={cn("text-text-1", className)}>
      {variant === "rail" && (
        <div className="sticky top-0 z-sticky flex h-14 items-center justify-between bg-surface px-5 pt-1">
          <h2 className="type-title-m text-heading">Filters</h2>
          <button
            type="button"
            disabled={n === 0}
            onClick={clear}
            className="type-label text-accent hover:text-accent-hover hover:underline disabled:text-text-3 disabled:no-underline"
          >
            Clear all{n > 0 ? ` (${n})` : ""}
          </button>
        </div>
      )}
      <div className="px-5 pb-3 pt-2">
        <label htmlFor="kw" className="type-label mb-1.5 block text-heading">Keywords</label>
        <Input id="kw" size="md" className="rounded-full!" value={kw} onChange={(e) => setKw(e.target.value)} placeholder="Title, agency, solicitation ID" />
      </div>

      <Group title="Saved views">
        <ul>
          {SAVED_VIEWS.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => applyView(v.query)}
                className="type-body-s -mx-2 flex h-9 w-[calc(100%+16px)] items-center gap-2 rounded-[12px] px-2 text-left text-text-1 transition-colors duration-[120ms] hover:bg-surface-2"
              >
                <Bookmark {...ICON_14} className="shrink-0 text-text-3" />
                <span className="truncate">{v.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Agency type" count={f.agency.length}>
        {AGENCY_TYPE_OPTIONS.map((a) => (
          <Option
            key={a.value}
            label={a.label}
            checked={f.agency.includes(a.value)}
            onChange={() => update({ agency: toggle(f.agency, a.value) })}
            count={OPPORTUNITIES.filter((o) => agencyType(o.buyerLevel) === a.value).length}
          />
        ))}
      </Group>

      <Group title="Place of performance" count={f.state.length}>
        <div className="flex flex-wrap gap-1.5">
          {STATE_OPTIONS.map((s) => {
            const on = f.state.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => update({ state: toggle(f.state, s) })}
                className={cn(
                  "type-num-s h-8 min-w-10 rounded-full border px-2.5 transition-colors duration-[120ms]",
                  on ? "border-accent-solid bg-accent-tint font-semibold text-accent" : "border-border-strong bg-surface text-text-1 hover:border-text-3",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="NAICS" count={f.naics.length}>
        {NAICS_LIST.map(([code, title]) => (
          <div key={code} className="flex h-8 items-center gap-2" title={title}>
            <Checkbox checked={f.naics.includes(code)} onChange={() => update({ naics: toggle(f.naics, code) })} label={`NAICS ${code}, ${title}`} />
            <span className="type-num text-text-1">{code}</span>
            <span className="type-caption min-w-0 flex-1 truncate text-text-3">{title}</span>
          </div>
        ))}
      </Group>

      <Group title="Set-aside" count={f.setAside.length}>
        {SET_ASIDE_FILTERS.map((s) => (
          <Option
            key={s}
            label={s}
            checked={f.setAside.includes(s)}
            onChange={() => update({ setAside: toggle(f.setAside, s) })}
            count={OPPORTUNITIES.filter((o) => o.setAsideCode === s).length}
          />
        ))}
      </Group>

      <Group title="Estimated value">
        <div className="flex items-end gap-2">
          <MoneyInput label="Minimum" value={f.min} onCommit={(v) => update({ min: v })} />
          <span aria-hidden className="type-caption pb-2 text-text-3">to</span>
          <MoneyInput label="Maximum" value={f.max} onCommit={(v) => update({ max: v })} />
        </div>
      </Group>

      <Group title="Due date">
        <Select
          aria-label="Due date"
          size="md"
          className="[&_button[role=combobox]]:rounded-full"
          value={f.due}
          onChange={(v) => update({ due: v })}
          options={DUE_DATE_OPTIONS}
        />
      </Group>

      <Group title="Minimum winnability">
        <ScoreSlider value={f.minScore} onCommit={(v) => update({ minScore: v })} />
      </Group>

      <Group title="Status" count={f.status.length}>
        {STATUS_FILTER_OPTIONS.map((s) => (
          <Option key={s} label={s} checked={f.status.includes(s)} onChange={() => update({ status: toggle(f.status, s) })} />
        ))}
        {f.status.length === 0 && <p className="type-caption mt-1 text-text-3">Dismissed items are hidden unless selected.</p>}
      </Group>

      {variant === "sheet" && (
      <div className="sticky bottom-0 bg-surface px-5 py-3 shadow-[0_-8px_16px_-8px_rgba(0,0,0,0.06)]">
        <button
          type="button"
          disabled={n === 0}
          onClick={clear}
          className="type-label text-accent hover:underline disabled:text-text-3 disabled:no-underline"
        >
          Clear all{n > 0 ? ` (${n})` : ""}
        </button>
      </div>
      )}
    </div>
  );
}
