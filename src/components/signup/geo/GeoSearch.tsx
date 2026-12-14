"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Input } from "@/components/ui";
import { loadCounties, searchGeo, type CountyMap, type SearchHit } from "./geo-data";

const KIND_LABEL = { state: "States", county: "Counties", metro: "Metro areas" } as const;

/** Search box with autocomplete over states, counties ("County, ST") and metro areas. */
export function GeoSearch({ id, label, onPick, filter, status }: {
  id: string; label: string; onPick: (h: SearchHit) => void; filter?: (h: SearchHit) => boolean; status?: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [counties, setCounties] = useState<CountyMap | null>(null);
  const listId = useId();

  // Counties are a lazy chunk: fetch when the user first types.
  useEffect(() => {
    if (!q.trim() || counties) return;
    let live = true;
    loadCounties().then((c) => { if (live) setCounties(c); });
    return () => { live = false; };
  }, [q, counties]);

  const hits = useMemo(() => {
    const all = searchGeo(q, counties, 6);
    return filter ? all.filter(filter) : all;
  }, [q, counties, filter]);
  const loading = !!q.trim() && !counties;

  const pick = (h: SearchHit) => { onPick(h); setQ(""); setOpen(false); setActive(0); };
  const showList = open && !!q.trim();
  const activeId = showList && hits[active] ? `${listId}-${active}` : undefined;

  return (
    <div className="relative">
      <Input
        id={id} size="lg" role="combobox" aria-label={label} aria-expanded={showList} aria-controls={listId}
        aria-autocomplete="list" aria-activedescendant={activeId} autoComplete="off"
        leftIcon={<Search size={16} strokeWidth={1.75} />}
        placeholder="Search states, counties, or metro areas"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, hits.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter") { if (showList && hits[active]) { e.preventDefault(); pick(hits[active]); } else e.preventDefault(); }
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {showList ? (
        <ul id={listId} role="listbox" aria-label={`${label} results`} className="absolute left-0 right-0 z-popover mt-1 max-h-72 overflow-y-auto rounded-r3 bg-surface py-1 shadow-l1">
          {hits.map((h, i) => {
            const first = i === 0 || hits[i - 1].kind !== h.kind;
            return (
              <li key={`${h.kind}-${h.id}`} role="presentation">
                {first ? <p className="px-3 pb-1 pt-2 type-caption font-semibold uppercase tracking-wide text-text-3" role="presentation">{KIND_LABEL[h.kind]}</p> : null}
                <div
                  id={`${listId}-${i}`} role="option" aria-selected={i === active}
                  onMouseDown={(e) => { e.preventDefault(); pick(h); }} onMouseMove={() => setActive(i)}
                  className={cn("flex min-h-10 cursor-pointer items-center justify-between gap-3 px-3 type-body", i === active ? "bg-accent-tint text-accent" : "text-text-1")}
                >
                  <span>{h.label}</span>
                  {h.sub ? <span className="type-caption text-text-3">{h.sub}</span> : null}
                </div>
              </li>
            );
          })}
          {hits.length === 0 ? <li role="presentation" className="px-3 py-3 type-body text-text-3">{loading ? "Loading counties..." : `No match for "${q}".`}</li> : null}
          {hits.length > 0 && loading ? <li role="presentation" className="px-3 py-2 type-caption text-text-3">Loading counties...</li> : null}
        </ul>
      ) : null}
      <p className="sr-only-ui" role="status" aria-live="polite">{status ?? ""}</p>
    </div>
  );
}
