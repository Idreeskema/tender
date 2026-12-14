"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/pipeline/bits";
import { Button, ICON_14, Input, Select } from "@/components/ui";
import { pillInput, pillSelect, pillToggle } from "@/components/pipeline/soft";
import { STATUS_LABEL, type ReqStatus, type Requirement, type SectionDef } from "./data";
import { ReqStatusChip, STATUS_ORDER } from "./status";

const FILTERS: ("all" | ReqStatus)[] = ["all", "missing", "partial", "unclear", "met"];
const STATUS_OPTIONS = (Object.keys(STATUS_LABEL) as ReqStatus[]).map((s) => ({ value: s, label: STATUS_LABEL[s] }));

export function RequirementsPane({
  reqs,
  sections,
  groups,
  selected,
  onSelect,
  onStatus,
  onInsert,
  onGoto,
}: {
  reqs: Requirement[];
  sections: SectionDef[];
  groups: string[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  onStatus: (id: string, s: ReqStatus) => void;
  onInsert: (r: Requirement) => void;
  onGoto: (r: Requirement) => void;
}) {
  const [filter, setFilter] = useState<"all" | ReqStatus>("all");
  const [q, setQ] = useState("");
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: reqs.length, met: 0, partial: 0, missing: 0, unclear: 0 };
    reqs.forEach((r) => c[r.status]++);
    return c;
  }, [reqs]);

  const visible = reqs.filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      (!q || `${r.ref} ${r.text}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-3 px-4 pt-5 pb-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="type-title-m text-heading">RFP requirements</h2>
          <span className="type-caption text-text-3"><span className="type-num-s">{counts.met}</span> of <span className="type-num-s">{counts.all}</span> met</span>
        </div>
        <Input
          id="req-q"
          type="search"
          size="sm"
          className={pillInput}
          aria-label="Search requirements"
          placeholder="Search clause or text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          leftIcon={<Search {...ICON_14} />}
        />
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={pillToggle(filter === f, true)}
            >
              {f === "all" ? "All" : STATUS_LABEL[f]} <span className="type-num-s font-normal">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {visible.length === 0 && (
          <p className="type-body-s px-3 py-4 text-text-2">No requirements match. Clear the status filter or search.</p>
        )}
        {groups.map((g) => {
          const list = visible.filter((r) => r.group === g).sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
          if (!list.length) return null;
          return (
            <section key={g} aria-label={g}>
              <h3 className="type-caption sticky top-0 z-[1] flex items-center justify-between bg-surface px-3 pt-3 pb-1.5 font-semibold text-text-2">
                {g} <span className="type-num-s font-normal text-text-3">{list.length}</span>
              </h3>
              <ul>
                {list.map((r) => {
                  const sel = selected === r.id;
                  return (
                    <li key={r.id} className={cn("rounded-[16px] transition-colors duration-[120ms]", sel && "bg-bg")}>
                      <button
                        type="button"
                        aria-expanded={sel}
                        onClick={() => onSelect(sel ? null : r.id)}
                        className={cn(
                          "block w-full rounded-[16px] px-3 py-3 text-left transition-colors duration-[120ms]",
                          !sel && "hover:bg-bg",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="type-num-s font-mono font-semibold text-heading">{r.ref}</span>
                          <ReqStatusChip status={r.status} />
                        </span>
                        <span className="type-body-s mt-1.5 line-clamp-3 block text-text-1">{r.text}</span>
                        <span className="type-caption mt-2 flex items-center justify-between text-text-3">
                          <span>{r.mandatory ? "Required" : "Optional"} · p.<span className="type-num-s">{r.page}</span></span>
                          {r.owner ? <Avatar name={r.owner} size={22} /> : <span>Unassigned</span>}
                        </span>
                      </button>
                      {sel && (
                        <div className="space-y-2.5 px-3 pb-3">
                          <div className="flex items-center gap-2">
                            <label htmlFor={`st-${r.id}`} className="type-label shrink-0 text-text-1">Status</label>
                            <Select
                              id={`st-${r.id}`}
                              size="sm"
                              className={pillSelect}
                              options={STATUS_OPTIONS}
                              value={r.status}
                              onChange={(v) => onStatus(r.id, v as ReqStatus)}
                            />
                          </div>
                          <p className="type-caption text-text-2">
                            {r.section
                              ? `Answered in ${sections.find((s) => s.id === r.section)!.title}, section ${r.proposalCite}`
                              : "Not answered anywhere in the draft yet."}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="secondary" size="sm" onClick={() => onInsert(r)}>Insert reference</Button>
                            {r.section && (
                              <Button variant="secondary" size="sm" onClick={() => onGoto(r)}>Go to draft</Button>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
