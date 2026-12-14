"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, Layers, MapPin, Plus, Search, SearchX, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, RadioGroup } from "@/components/ui/Checkbox";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { StatusChip } from "@/components/ui/StatusChip";
import { Tooltip } from "@/components/ui/Tooltip";
import { ICON, ICON_14, ICON_20 } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatDate, formatNumber } from "@/lib/format";
import { US_STATES } from "@/lib/mock-data";
import { Card } from "@/components/overview/bits";
import { SoftHeader } from "@/components/overview/soft";
import { EXPLORE_ROWS, EXPLORE_STATES, type ExploreRow } from "./explore-data";
import { InlinePopover } from "./floating";
import { addSolicitation, removeAdded, useInbox } from "./inbox-store";
import { Toaster, useToasts } from "./toast";
import { pillControl, softHover, softTable, tintPill } from "./soft-ui";

const PAGE = 15;
const STATE_NAME = Object.fromEntries(US_STATES.map((s) => [s.code, s.name]));

type By = "title" | "keywords";
type ColId = "agency" | "number" | "naics" | "value" | "posted";
const COLUMNS: { id: ColId; label: string }[] = [
  { id: "agency", label: "Agency" },
  { id: "number", label: "Solicitation number" },
  { id: "naics", label: "NAICS" },
  { id: "value", label: "Estimated value" },
  { id: "posted", label: "Posted" },
];

type Shown = "inbox" | "archived" | "filtered" | "docs";

const btnSm = pillControl;

export function ExploreView() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const demo = sp.get("demo");
  const urlQ = sp.get("q") ?? "";
  const by: By = sp.get("by") === "keywords" ? "keywords" : "title";
  const urlGeo = (sp.get("geo") ?? "").split(",").filter((c) => EXPLORE_STATES.includes(c)).join(",");
  // Local copy so the checkboxes respond instantly; the URL follows, and wins when it changes (back button).
  const [geoLocal, setGeoLocal] = useState({ seen: urlGeo, list: urlGeo ? urlGeo.split(",") : [] });
  if (geoLocal.seen !== urlGeo) setGeoLocal({ seen: urlGeo, list: urlGeo ? urlGeo.split(",") : [] });
  const geo = geoLocal.list;
  const dir = sp.get("dir") === "desc" ? "desc" : "asc";

  const inbox = useInbox();
  const { items: toastItems, push, dismiss } = useToasts();

  const [draft, setDraft] = useState(urlQ);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [cols, setCols] = useState<ColId[]>(["agency"]);
  const [compact, setCompact] = useState(false);
  const [limit, setLimit] = useState({ key: "", n: PAGE });
  const commitTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => () => clearTimeout(commitTimer.current), []);

  /* ---------------------------------------------------------------- URL */
  const go = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "" || (k === "by" && v === "title") || (k === "dir" && v === "asc")) next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [sp, pathname, router],
  );
  const onSearch = (v: string) => {
    setDraft(v);
    clearTimeout(commitTimer.current);
    commitTimer.current = setTimeout(() => go({ q: v.trim() || null }), 250);
  };
  const setGeo = (next: string[]) => {
    setGeoLocal((g) => ({ seen: g.seen, list: next }));
    go({ geo: next.join(",") || null });
  };
  const clearAll = () => {
    clearTimeout(commitTimer.current);
    setDraft("");
    go({ q: null, geo: null });
  };

  /* ------------------------------------------------------------ row data */
  const shownStatus = useCallback(
    (r: ExploreRow): Shown => {
      const oppId = r.opportunityId ?? inbox.exploreAdded[r.id];
      if (oppId) return inbox.overrides[oppId]?.status === "Dismissed" ? "archived" : "inbox";
      return r.status === "docs" ? "docs" : "filtered";
    },
    [inbox],
  );

  const q = draft.trim().toLowerCase();
  const rows = useMemo(() => {
    const words = q.split(/\s+/).filter(Boolean);
    const list = EXPLORE_ROWS.filter((r) => {
      if (geo.length && !geo.includes(r.state)) return false;
      if (!words.length) return true;
      const hay = (by === "title" ? r.title : `${r.title} ${r.agency} ${r.keywords.join(" ")} ${r.naicsTitle} ${r.solicitationId}`).toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    const m = dir === "asc" ? 1 : -1;
    return [...list].sort((a, b) => a.dueDate.localeCompare(b.dueDate) * m || a.title.localeCompare(b.title));
  }, [q, by, geo, dir]);

  const key = `${q}|${by}|${geo.join(",")}|${dir}`;
  const n = limit.key === key ? limit.n : PAGE;
  const visible = rows.slice(0, n);
  const filtersOn = q !== "" || geo.length > 0;

  const loadMore = () => {
    setMore(true);
    setTimeout(() => {
      setLimit({ key, n: n + PAGE });
      setMore(false);
    }, 450);
  };

  const addToInbox = (r: ExploreRow) => {
    const o = addSolicitation({
      title: r.title,
      agency: r.agency,
      solicitationId: r.solicitationId,
      dueDate: r.dueDate,
      state: r.state,
      naics: r.naics,
      naicsTitle: r.naicsTitle,
      value: r.value,
      exploreId: r.id,
      summary: `Added from Explore. ${r.status === "docs" ? "Tender is still fetching the documents." : "It sits outside your saved matches, so the score is a placeholder."}`,
    });
    push(`Added ${r.solicitationId} to your inbox`, () => removeAdded(o.id));
  };

  const col = (id: ColId) => cols.includes(id);
  const cell = compact ? "py-1.5" : "py-3";
  const thBase = "type-label h-10 whitespace-nowrap px-3 text-left text-text-2";

  return (
    <div className="max-w-[1600px] px-4 pb-8 md:px-6 md:pb-10">
      <Link href="/opportunities" className="type-body-s mb-3 inline-flex items-center gap-1 text-text-2 hover:text-text-1 hover:no-underline md:hidden">
        <ChevronLeft {...ICON_14} /> Opportunities
      </Link>

      <div className="relative mb-4 flex flex-wrap items-center gap-2">
        <div className="min-w-[200px] flex-1 basis-72">
          <Input
            type="search"
            size="md"
            aria-label={by === "title" ? "Search by title" : "Search by keywords"}
            placeholder={by === "title" ? "Search solicitations by title" : "Search title, agency, NAICS, and keywords"}
            leftIcon={<Search {...ICON} />}
            value={draft}
            onChange={(e) => onSearch(e.target.value)}
            className="rounded-full! [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <div role="group" aria-label="Search in" className="flex h-10 shrink-0 items-center rounded-full border border-border-strong bg-surface p-1">
          {(["title", "keywords"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={by === v}
              onClick={() => go({ by: v })}
              className="type-label h-8 rounded-full px-3.5 text-text-2 transition-colors duration-[120ms] hover:text-text-1 aria-pressed:bg-accent-button aria-pressed:text-white"
            >
              {v === "title" ? "Title" : "Keywords"}
            </button>
          ))}
        </div>
        <GeoControl value={geo} onChange={setGeo} rows={EXPLORE_ROWS} />
        <DisplayControl cols={cols} setCols={setCols} compact={compact} setCompact={setCompact} />
      </div>

      {geo.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="type-caption text-text-3">Geo</span>
          {geo.map((c) => (
            <span key={c} className={tintPill}>
              {STATE_NAME[c] ?? c}
              <button type="button" aria-label={`Remove ${STATE_NAME[c] ?? c}`} onClick={() => setGeo(geo.filter((x) => x !== c))} className="flex size-6 items-center justify-center rounded-full hover:bg-surface/70">
                <X size={12} strokeWidth={1.5} absoluteStrokeWidth />
              </button>
            </span>
          ))}
          <button type="button" onClick={() => setGeo([])} className="type-label ml-1 text-accent hover:text-accent-hover hover:underline">Clear geo</button>
        </div>
      )}

      <Card aria-labelledby="explore-h" className="p-5 md:p-6">
        <SoftHeader id="explore-h" title="Solicitations" meta="Every solicitation Tender tracks, including ones outside your matches." />
        {loading || demo === "loading" ? (
          <ExploreSkeleton />
        ) : demo === "empty" ? (
          <EmptyState
            icon={<SearchX {...ICON_20} />}
            title="Nothing tracked for your account yet"
            description="Tender indexes new solicitations after each 8:00 AM sync. Check back after the next run."
            action={<ButtonLink href="/opportunities" variant="secondary">Back to inbox</ButtonLink>}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<SearchX {...ICON_20} />}
            title="No solicitations match"
            description={
              by === "title"
                ? "Nothing has that in its title. Try fewer words, or switch to Keywords to search agency, NAICS, and tags."
                : "Try a broader keyword, or remove the state filter."
            }
            action={filtersOn ? <Button variant="primary" onClick={clearAll}>Clear search and geo</Button> : undefined}
          />
        ) : (
          <div className="relative overflow-x-auto">
            <table aria-label="Solicitations Tender tracks" className={cn(softTable, softHover)}>
              <thead>
                <tr>
                  <th scope="col" className={cn(thBase, "pl-4")}>Solicitation</th>
                  {col("agency") && <th scope="col" className={cn(thBase, "min-w-[180px] max-md:hidden")}>Agency</th>}
                  {col("number") && <th scope="col" className={cn(thBase, "max-lg:hidden")}>Number</th>}
                  {col("naics") && <th scope="col" className={cn(thBase, "text-right max-lg:hidden")}>NAICS</th>}
                  {col("value") && <th scope="col" className={cn(thBase, "text-right max-md:hidden")}>Value</th>}
                  {col("posted") && <th scope="col" className={cn(thBase, "max-lg:hidden")}>Posted</th>}
                  <th scope="col" aria-sort={dir === "asc" ? "ascending" : "descending"} className={cn(thBase, "w-[120px] p-0 px-3 max-md:hidden")}>
                    <button type="button" onClick={() => go({ dir: dir === "asc" ? "desc" : "asc" })} className="type-label inline-flex h-10 items-center gap-1 text-heading hover:text-text-1">
                      Due {dir === "asc" ? <ArrowUp {...ICON_14} /> : <ArrowDown {...ICON_14} />}
                    </button>
                  </th>
                  <th scope="col" className={cn(thBase, "w-[148px] max-xl:hidden")}>State</th>
                  <th scope="col" className={cn(thBase, "w-[96px] pr-4 md:w-[124px]")}><span className="sr-only-ui">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const st = shownStatus(r);
                  const oppId = r.opportunityId ?? inbox.exploreAdded[r.id];
                  return (
                    <tr key={r.id}>
                      <td className={cn("max-w-0 border-b border-border pl-4 pr-3", cell, "w-full xl:min-w-[220px]")}>
                        <span className="flex items-center gap-2">
                          <span className="type-body-s min-w-0 truncate font-medium text-heading" title={r.title}>{r.title}</span>
                          <span className="type-caption shrink-0 rounded-full bg-surface-2 px-2 text-text-2">{r.state}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 xl:hidden">
                          <span className="type-num-s text-text-2 md:hidden">Due {formatDate(r.dueDate)}</span>
                          <StateChip status={st} reason={r.reason} />
                        </span>
                        {!compact && (
                          <span className="type-caption block truncate text-text-3">
                            <span className={cn(col("agency") && "md:hidden")}>{r.agency}<span aria-hidden> · </span></span>
                            <span className={cn("font-mono", col("number") && "lg:hidden")}>{r.solicitationId}</span>
                          </span>
                        )}
                      </td>
                      {col("agency") && <td className={cn("type-body-s min-w-[180px] border-b border-border px-3 text-text-2 max-md:hidden", cell)}><span className="line-clamp-2">{r.agency}</span></td>}
                      {col("number") && <td className={cn("type-num-s whitespace-nowrap border-b border-border px-3 font-mono text-text-2 max-lg:hidden", cell)}>{r.solicitationId}</td>}
                      {col("naics") && <td className={cn("type-num border-b border-border px-3 text-right text-text-2 max-lg:hidden", cell)}>{r.naics}</td>}
                      {col("value") && <td className={cn("type-num border-b border-border px-3 text-right text-text-1 max-md:hidden", cell)}>{formatCurrencyCompact(r.value)}</td>}
                      {col("posted") && <td className={cn("type-num whitespace-nowrap border-b border-border px-3 text-text-2 max-lg:hidden", cell)}>{formatDate(r.postedDate)}</td>}
                      <td className={cn("type-num whitespace-nowrap border-b border-border px-3 text-text-1 max-md:hidden", cell)}>{formatDate(r.dueDate)}</td>
                      <td className={cn("border-b border-border px-3 max-xl:hidden", cell)}>
                        <StateChip status={st} reason={r.reason} />
                      </td>
                      <td className={cn("border-b border-border pl-1 pr-4 text-right", cell)}>
                        {st === "inbox" || st === "archived" ? (
                          oppId && st === "inbox" ? (
                            <ButtonLink href={`/opportunities?o=${encodeURIComponent(oppId)}`} variant="ghost" size="sm">Open</ButtonLink>
                          ) : null
                        ) : (
                          <Button variant="secondary" size="sm" leftIcon={<Plus {...ICON_14} />} aria-label={`Add ${r.solicitationId} to inbox`} onClick={() => addToInbox(r)}>
                            Add<span className="max-md:hidden">&nbsp;to inbox</span>
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!(loading || demo === "loading" || demo === "empty") && rows.length > 0 && (
          <div className="mt-3 flex min-h-12 flex-wrap items-center gap-3">
            <span className="type-body-s text-text-2" aria-live="polite">
              Showing <span className="tabular">{formatNumber(visible.length)}</span> of <span className="tabular">{formatNumber(rows.length)}</span>
              {filtersOn && <span className="text-text-3"> matching</span>}
            </span>
            {visible.length < rows.length && (
              <Button variant="secondary" size="sm" loading={more} onClick={loadMore} className="ml-auto">
                Load {Math.min(PAGE, rows.length - visible.length)} more
              </Button>
            )}
          </div>
        )}
      </Card>
      <Toaster items={toastItems} dismiss={dismiss} />
    </div>
  );
}

function StateChip({ status, reason }: { status: Shown; reason?: string }) {
  if (status === "inbox") return <StatusChip tone="success">In inbox</StatusChip>;
  if (status === "archived") return <StatusChip tone="neutral">Archived</StatusChip>;
  if (status === "docs") return <StatusChip tone="info">Getting documents</StatusChip>;
  return (
    <Tooltip side="left" delay={150} content={reason ?? "Does not match your preferences"}>
      <span tabIndex={0} className="inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
        <StatusChip tone="outline">Filtered out</StatusChip>
        <span className="sr-only-ui">. {reason}</span>
      </span>
    </Tooltip>
  );
}

function GeoControl({ value, onChange, rows }: { value: string[]; onChange: (v: string[]) => void; rows: ExploreRow[] }) {
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    rows.forEach((r) => { m[r.state] = (m[r.state] ?? 0) + 1; });
    return m;
  }, [rows]);
  return (
    <InlinePopover
      label="Geo"
      className="w-[264px] max-sm:inset-x-0 max-sm:w-auto"
      trigger={({ props }) => (
        <button type="button" className={btnSm} {...props}>
          <MapPin {...ICON} />
          Geo
          {value.length > 0 && <span className="type-num-s rounded-full bg-accent-button px-1.5 font-semibold text-white">{value.length}</span>}
        </button>
      )}
    >
      <div className="flex items-center justify-between px-3 pt-3">
        <p className="type-label text-heading">States</p>
        <button type="button" disabled={value.length === 0} onClick={() => onChange([])} className="type-caption text-accent hover:text-accent-hover hover:underline disabled:text-text-3 disabled:no-underline">
          Clear
        </button>
      </div>
      <ul className="max-h-[340px] overflow-y-auto px-1 py-2">
        {EXPLORE_STATES.map((c) => (
          <li key={c}>
            <div className="flex h-9 items-center gap-2 rounded-[12px] px-2 hover:bg-surface-2">
              <Checkbox
                className="min-w-0 flex-1 items-center"
                checked={value.includes(c)}
                onChange={(e) => onChange(e.target.checked ? [...value, c] : value.filter((x) => x !== c))}
                label={<span className="type-body-s">{STATE_NAME[c] ?? c}</span>}
              />
              <span className="type-num-s text-text-3">{counts[c]}</span>
            </div>
          </li>
        ))}
      </ul>
    </InlinePopover>
  );
}

function DisplayControl({ cols, setCols, compact, setCompact }: { cols: ColId[]; setCols: (c: ColId[]) => void; compact: boolean; setCompact: (b: boolean) => void }) {
  return (
    <InlinePopover
      label="Display"
      className="w-[264px] max-sm:inset-x-0 max-sm:w-auto"
      trigger={({ props }) => (
        <button type="button" className={btnSm} {...props}>
          <Layers {...ICON} />
          Display
        </button>
      )}
    >
      <div className="space-y-4 p-3">
        <fieldset className="m-0 border-0 p-0">
          <legend className="type-label mb-1 p-0 text-heading">Columns</legend>
          <div className="flex flex-col">
            {COLUMNS.map((c) => (
              <Checkbox
                key={c.id}
                className="py-1"
                checked={cols.includes(c.id)}
                onChange={(e) => setCols(e.target.checked ? [...cols, c.id] : cols.filter((x) => x !== c.id))}
                label={<span className="type-body-s">{c.label}</span>}
              />
            ))}
          </div>
        </fieldset>
        <RadioGroup
          legend="Density"
          value={compact ? "compact" : "comfortable"}
          onChange={(v) => setCompact(v === "compact")}
          options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]}
          className="[&_legend]:type-label"
        />
      </div>
    </InlinePopover>
  );
}

export function ExploreSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading solicitations">
      <div className="h-10 rounded-[14px] bg-surface-2" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex h-[60px] items-center gap-4 px-4">
          <div className="flex-1 space-y-1.5">
            <div className="h-2.5 animate-skeleton rounded-r1 bg-surface-2" style={{ width: `${46 + ((i * 13) % 34)}%` }} />
            <div className="h-2 w-1/4 animate-skeleton rounded-r1 bg-surface-2" />
          </div>
          <div className="hidden h-2.5 w-32 animate-skeleton rounded-r1 bg-surface-2 md:block" />
          <div className="h-2.5 w-20 animate-skeleton rounded-r1 bg-surface-2" />
          <div className="h-5 w-20 animate-skeleton rounded-full bg-surface-2" />
        </div>
      ))}
      <span className="sr-only-ui">Loading solicitations</span>
    </div>
  );
}

