"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, ArchiveRestore, Bookmark, Compass, Download, Eye, Flag, ListFilter, Plus, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Kbd } from "@/components/ui/Kbd";
import { Drawer } from "@/components/ui/Drawer";
import { Select } from "@/components/ui/Select";
import { ICON, ICON_12, ICON_14 } from "@/components/ui/icons";
import { formatCurrencyCompact, formatNumber } from "@/lib/format";
import { OPPORTUNITIES } from "@/lib/mock-data";
import { AddSolicitationDialog } from "./AddSolicitationDialog";
import { FilterRail, type Patch } from "./FilterRail";
import { PreferencesDialog } from "./PreferencesDialog";
import { PillTabs, Toolbar, selectPill, tintPill } from "./soft-ui";
import { addSolicitation, markViewed, removeAdded, setOverrides, setPrefs, useInbox } from "./inbox-store";
import { OpportunityTable, type RowAction } from "./OpportunityTable";
import { PreviewDrawer } from "./PreviewDrawer";
import { EmptyFeed, ErrorPanel, FeedSkeleton } from "./States";
import { Toaster, useToasts } from "./toast";
import {
  FILTER_KEYS,
  activeFilterCount,
  applyFilters,
  buildQuery,
  effectiveStatus,
  inReview,
  parseFilters,
  tabCounts,
  type Filters,
  type Overrides,
  type SortKey,
  type Tab,
} from "./filters";

const TABS: { id: Exclude<Tab, "archived">; label: string }[] = [
  { id: "all", label: "All leads" },
  { id: "hot", label: "Hot leads" },
  { id: "warm", label: "Warm leads" },
  { id: "review", label: "In review" },
];

const sideLink =
  "type-label inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-text-2 transition-colors duration-[120ms] hover:bg-surface-2 hover:text-text-1 hover:no-underline aria-pressed:bg-accent-button aria-pressed:text-white aria-pressed:hover:bg-accent-button-hover aria-pressed:hover:text-white";
/** Labels fit only on very wide screens; below that the icon carries the control and `title` names it. */
const sideLabel = "max-[1535px]:sr-only";

const SORT_DEFAULT_DIR: Record<SortKey, "asc" | "desc"> = { score: "desc", value: "desc", due: "asc", title: "asc", status: "asc" };

function chipsFor(f: Filters): { key: string; label: string; remove: Patch }[] {
  const out: { key: string; label: string; remove: Patch }[] = [];
  if (f.q) out.push({ key: "q", label: `Keywords: ${f.q}`, remove: { q: null } });
  f.agency.forEach((a) => out.push({ key: `agency-${a}`, label: `Agency: ${a === "k12" ? "K-12 district" : a[0].toUpperCase() + a.slice(1)}`, remove: { agency: f.agency.filter((x) => x !== a) } }));
  f.state.forEach((s) => out.push({ key: `state-${s}`, label: `State: ${s}`, remove: { state: f.state.filter((x) => x !== s) } }));
  f.naics.forEach((s) => out.push({ key: `naics-${s}`, label: `NAICS ${s}`, remove: { naics: f.naics.filter((x) => x !== s) } }));
  f.setAside.forEach((s) => out.push({ key: `sa-${s}`, label: `Set-aside: ${s}`, remove: { setAside: f.setAside.filter((x) => x !== s) } }));
  if (f.min !== null) out.push({ key: "min", label: `Value from ${formatCurrencyCompact(f.min)}`, remove: { min: null } });
  if (f.max !== null) out.push({ key: "max", label: `Value up to ${formatCurrencyCompact(f.max)}`, remove: { max: null } });
  if (f.due !== "any") out.push({ key: "due", label: `Due in next ${f.due} days`, remove: { due: null } });
  if (f.minScore > 0) out.push({ key: "score", label: `Winnability ${f.minScore}+`, remove: { minScore: null } });
  f.status.forEach((s) => out.push({ key: `st-${s}`, label: `Status: ${s}`, remove: { status: f.status.filter((x) => x !== s) } }));
  return out;
}

function csvEscape(v: string | number) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function OpportunitiesFeed() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const filters = useMemo(() => parseFilters(sp), [sp]);
  const openId = sp.get("o");
  const demo = sp.get("demo");

  const inbox = useInbox();
  const overrides = inbox.overrides;
  const pool = useMemo(() => [...inbox.added, ...OPPORTUNITIES], [inbox.added]);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [focusId, setFocusId] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [sheet, setSheet] = useState(false);
  const { items: toastItems, push: pushToast, dismiss: dismissToast } = useToasts();
  const scroller = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => applyFilters(filters, overrides, pool), [filters, overrides, pool]);
  const counts = useMemo(() => tabCounts(filters, overrides, pool), [filters, overrides, pool]);
  const total = useMemo(() => pool.filter((o) => effectiveStatus(o, overrides) !== "Dismissed").length, [overrides, pool]);
  const archivedView = filters.tab === "archived";
  const nActive = activeFilterCount(filters);

  /* ------------------------------------------------------------ URL helpers */
  const go = useCallback(
    (patch: Record<string, string | string[] | number | null | undefined>, mode: "replace" | "push" = "replace") => {
      const qs = buildQuery(new URLSearchParams(sp.toString()), patch);
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (mode === "push") router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [sp, pathname, router],
  );
  const update = useCallback((p: Patch) => go(p), [go]);
  const clear = useCallback(() => {
    const next = new URLSearchParams(sp.toString());
    FILTER_KEYS.forEach((k) => next.delete(k));
    next.delete("demo");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [sp, pathname, router]);
  const applyView = useCallback(
    (query: string) => router.replace(`${pathname}?${query}`, { scroll: false }),
    [pathname, router],
  );

  const onSort = (k: SortKey) =>
    go(filters.sort === k ? { sort: k, dir: filters.dir === "asc" ? "desc" : "asc" } : { sort: k, dir: SORT_DEFAULT_DIR[k] });

  /* ---------------------------------------------------------------- actions */
  const apply = useCallback(
    (ids: string[], a: RowAction | "bid" | "nobid") => {
      if (ids.length === 0) return;
      const before = overrides;
      const next: Overrides = { ...overrides };
      // Flag everything unless every target is already in review, then clear them all.
      const reviewOn = !ids.every((id) => {
        const o = pool.find((x) => x.id === id);
        return o ? inReview(o, overrides) : false;
      });
      for (const id of ids) {
        const cur = next[id] ?? {};
        if (a === "watch") next[id] = { ...cur, status: "Watching" };
        else if (a === "bid") next[id] = { ...cur, status: "Bidding" };
        else if (a === "nobid") next[id] = { ...cur, status: "No-bid" };
        else if (a === "dismiss") next[id] = { ...cur, status: "Dismissed" };
        else if (a === "restore") next[id] = { ...cur, status: undefined };
        else if (a === "review") next[id] = { ...cur, review: reviewOn };
        else next[id] = { ...cur, saved: !cur.saved };
      }
      setOverrides(next);
      setSelected(new Set());
      const n = ids.length;
      const one = n === 1 ? pool.find((x) => x.id === ids[0])?.solicitationId : `${n} opportunities`;
      const msg =
        a === "watch" ? `Added ${one} to Watching`
        : a === "bid" ? `Moved ${one} to Bid`
        : a === "nobid" ? `Moved ${one} to No-bid`
        : a === "dismiss" ? `Archived ${one}`
        : a === "restore" ? `Restored ${one} to your inbox`
        : a === "review" ? (reviewOn ? `Flagged ${one} for review` : `Removed ${one} from In review`)
        : next[ids[0]]?.saved ? `Saved ${one}` : `Removed ${one} from saved`;
      pushToast(msg, () => setOverrides(before));
    },
    [overrides, pool, pushToast, setSelected],
  );

  const open = useCallback((id: string) => { markViewed(id); go({ o: id }, "push"); }, [go]);
  const close = useCallback(() => go({ o: null }), [go]);

  /* ------------------------------------------------------------- selection */
  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });
  const toggleAll = (on: boolean) => setSelected(on ? new Set(rows.map((r) => r.id)) : new Set());

  /* -------------------------------------------------------------- keyboard */
  const rowsRef = useRef(rows);
  const focusRef = useRef(focusId);
  const selRef = useRef(selected);
  useEffect(() => {
    rowsRef.current = rows;
    focusRef.current = focusId;
    selRef.current = selected;
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable || t.closest('[role="listbox"],[role="menu"]')) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const list = rowsRef.current;
      if (list.length === 0) return;
      const idx = list.findIndex((r) => r.id === focusRef.current);
      const focusAt = (i: number) => {
        const r = list[Math.max(0, Math.min(list.length - 1, i))];
        setFocusId(r.id);
        scroller.current?.querySelector<HTMLElement>(`[data-row="${r.id}"]`)?.focus();
      };
      const targets = () => (selRef.current.size ? [...selRef.current] : focusRef.current ? [focusRef.current] : []);
      switch (e.key) {
        case "j": e.preventDefault(); focusAt(idx < 0 ? 0 : idx + 1); break;
        case "k": e.preventDefault(); focusAt(idx < 0 ? 0 : idx - 1); break;
        case "Enter":
          if (t.tagName === "BUTTON" || t.tagName === "A") return;
          if (idx >= 0) { e.preventDefault(); open(list[idx].id); }
          break;
        case "x": if (idx >= 0) toggle(list[idx].id, !selRef.current.has(list[idx].id)); break;
        case "w": apply(targets(), "watch"); break;
        case "b": apply(targets(), "bid"); break;
        case "n": apply(targets(), "nobid"); break;
        case "Escape": if (selRef.current.size) setSelected(new Set()); break;
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [apply, open]);

  /* ----------------------------------------------------------------- export */
  const exportCsv = () => {
    const head = ["Solicitation", "Title", "Agency", "Due", "Value", "NAICS", "Set-aside", "Winnability", "Status"];
    const lines = rows.map((o) => [o.solicitationId, o.title, o.agency, o.dueDate, o.value, o.naics, o.setAsideCode ?? "None", o.score, effectiveStatus(o, overrides)].map(csvEscape).join(","));
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tender-opportunities.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    pushToast(`Exported ${rows.length} opportunities to CSV`);
  };

  useEffect(() => {
    if (openId) markViewed(openId);
  }, [openId]);

  const onAddSolicitation = (input: Parameters<typeof addSolicitation>[0]) => {
    const o = addSolicitation(input);
    setAddOpen(false);
    pushToast(`Added ${o.solicitationId} to your inbox`, () => removeAdded(o.id));
  };

  const chips = chipsFor(filters);
  const openOpp = openId ? pool.find((x) => x.id === openId) ?? null : null;

  if (demo === "loading") return <FeedSkeleton />;

  return (
    <div className="flex h-full flex-col px-4 pb-4 md:px-6 md:pb-6">
      <Toolbar
        className="shrink-0"
        caption={
          <>
            <span className="tabular font-semibold text-text-1">{formatNumber(total)}</span> open in your states and NAICS codes
            <span className="hidden sm:inline">. Data as of Dec 6, 7:42 AM ET.</span>
          </>
        }
      >
        <Button variant="secondary" size="sm" className="xl:hidden" leftIcon={<ListFilter {...ICON} />} onClick={() => setSheet(true)}>
          Filters{nActive ? ` (${nActive})` : ""}
        </Button>
        <Button variant="secondary" size="sm" leftIcon={<Download {...ICON} />} onClick={exportCsv} className="max-sm:hidden">Export CSV</Button>
        <Button variant="secondary" size="sm" leftIcon={<Bookmark {...ICON} />} onClick={() => pushToast("Search saved. Daily digest at 7:00 AM; manage it under Alerts")} className="max-sm:hidden">
          Save search
        </Button>
        <Button variant="primary" size="sm" leftIcon={<Plus {...ICON} />} onClick={() => setAddOpen(true)}>
          Add solicitation
        </Button>
      </Toolbar>

      <div className="flex min-h-0 flex-1 gap-5">
        <aside aria-label="Filters" className="relative hidden w-[264px] shrink-0 overflow-y-auto rounded-r6 border border-border bg-surface shadow-raise xl:block">
          <FilterRail filters={filters} update={update} applyView={applyView} clear={clear} />
        </aside>

        <section aria-label="Results" className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-r6 border border-border bg-surface shadow-raise">
          <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-2 px-4 pb-3 pt-4 md:px-5 md:pt-5">
            <PillTabs
              tone="card"
              idBase="opp"
              controls={false}
              label="Lead tiers"
              value={filters.tab}
              onChange={(id) => go({ tab: id })}
              tabs={TABS.map((t) => ({ id: t.id, label: t.label, count: counts[t.id] }))}
              tabIndexFor={(id, i) => (id === filters.tab || (archivedView && i === 0) ? 0 : -1)}
              className="min-w-0 basis-full sm:flex-1 sm:basis-0"
            />
            <div className="flex shrink-0 items-center gap-0.5">
              <Link href="/opportunities/explore" className={sideLink} title="Explore">
                <Compass {...ICON} />
                <span className={sideLabel}>Explore</span>
              </Link>
              <button type="button" aria-pressed={archivedView} onClick={() => go({ tab: archivedView ? null : "archived" })} className={sideLink} title={`Archived (${counts.archived})`}>
                <Archive {...ICON} />
                <span className={sideLabel}>Archived</span>
                <span className="type-num-s opacity-75 max-[1535px]:hidden">{counts.archived}</span>
              </button>
              <button type="button" onClick={() => setPrefsOpen(true)} className={sideLink} title="Preferences">
                <SlidersHorizontal {...ICON} />
                <span className={sideLabel}>Preferences</span>
              </button>
            </div>
          </div>
          {chips.length > 0 && (
            <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-3 md:px-5">
              <span className="type-caption text-text-3">Active filters</span>
              {chips.map((c) => (
                <span key={c.key} className={tintPill}>
                  {c.label}
                  <button
                    type="button"
                    aria-label={`Remove filter ${c.label}`}
                    onClick={() => update(c.remove)}
                    className="flex size-6 items-center justify-center rounded-full hover:bg-surface/70"
                  >
                    <X {...ICON_12} />
                  </button>
                </span>
              ))}
              <button type="button" onClick={clear} className="type-label ml-1 text-accent hover:text-accent-hover hover:underline">Clear all</button>
            </div>
          )}

          <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto px-2 md:px-3" tabIndex={-1}>
            {demo === "error" ? (
              <ErrorPanel onRetry={() => go({ demo: null })} />
            ) : rows.length === 0 ? (
              <EmptyFeed onClear={clear} tab={filters.tab} filtered={nActive > 0} onAdd={() => setAddOpen(true)} />
            ) : (
              <OpportunityTable
                rows={rows}
                overrides={overrides}
                selected={selected}
                focusId={focusId}
                openId={openId}
                sort={filters.sort}
                dir={filters.dir}
                compact={compact}
                mode={archivedView ? "archived" : "inbox"}
                onSort={onSort}
                onToggle={toggle}
                onToggleAll={toggleAll}
                onOpen={open}
                onFocusRow={setFocusId}
                onAction={(id, a) => apply([id], a)}
                bulk={
                  <div className="flex h-10 items-center gap-1 px-3">
                    <span className="type-label mr-3 text-chip-accent-fg"><span className="tabular">{selected.size}</span> selected</span>
                    {archivedView ? (
                      <Button variant="ghost" size="sm" leftIcon={<ArchiveRestore {...ICON_14} />} onClick={() => apply([...selected], "restore")}>Restore</Button>
                    ) : (
                      <>
                        <Button variant="ghost" size="sm" leftIcon={<Bookmark {...ICON_14} />} onClick={() => apply([...selected], "save")}>Save</Button>
                        <Button variant="ghost" size="sm" leftIcon={<Eye {...ICON_14} />} onClick={() => apply([...selected], "watch")}>Watch</Button>
                        <Button variant="ghost" size="sm" leftIcon={<Flag {...ICON_14} />} onClick={() => apply([...selected], "review")}>In review</Button>
                        <Button variant="ghost" size="sm" leftIcon={<Archive {...ICON_14} />} onClick={() => apply([...selected], "dismiss")}>Archive</Button>
                      </>
                    )}
                    <Button variant="link" size="sm" className="ml-auto" onClick={() => setSelected(new Set())}>Clear selection</Button>
                  </div>
                }
              />
            )}
          </div>

          <div className="flex min-h-14 shrink-0 items-center gap-4 px-5 py-2">
            <span className="type-body-s whitespace-nowrap text-text-2">
              {demo === "error" ? "Results unavailable" : rows.length === 0 ? "0 results" : <><span className="tabular">1 to {rows.length}</span> of <span className="tabular">{rows.length}</span></>}
            </span>
            <span className="type-caption hidden text-text-3 xl:inline">
              <Kbd>j</Kbd> <Kbd>k</Kbd> to move, <Kbd>Enter</Kbd> to open, <Kbd>x</Kbd> select, <Kbd>w</Kbd> watch, <Kbd>b</Kbd> bid, <Kbd>n</Kbd> no-bid
            </span>
            <div className="ml-auto flex items-center gap-2">
              <span className="type-caption hidden text-text-3 sm:inline">Rows</span>
              <Select
                size="sm"
                aria-label="Row density"
                className={`w-[140px] ${selectPill}`}
                value={compact ? "compact" : "comfortable"}
                onChange={(v) => setCompact(v === "compact")}
                options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]}
              />
            </div>
          </div>
        </section>
      </div>

      <Drawer open={sheet} onClose={() => setSheet(false)} title={`Filters${nActive ? ` (${nActive})` : ""}`}>
        <FilterRail variant="sheet" filters={filters} update={update} applyView={(q) => { applyView(q); setSheet(false); }} clear={clear} />
      </Drawer>
      <PreviewDrawer
        o={openOpp}
        overrides={overrides}
        onClose={close}
        onStatus={(id, s) => apply([id], s === "Watching" ? "watch" : s === "Bidding" ? "bid" : "nobid")}
        onReview={(id) => apply([id], "review")}
        onArchive={(id) => { apply([id], "dismiss"); close(); }}
        onRestore={(id) => apply([id], "restore")}
      />
      {addOpen && <AddSolicitationDialog onAdd={onAddSolicitation} onClose={() => setAddOpen(false)} />}
      {prefsOpen && (
        <PreferencesDialog
          prefs={inbox.prefs}
          onClose={() => setPrefsOpen(false)}
          onSave={(p) => {
            setPrefs(p);
            setPrefsOpen(false);
            pushToast(`Preferences saved: ${p.naics.length} NAICS codes, ${p.states.length} states`);
          }}
        />
      )}
      <Toaster items={toastItems} dismiss={dismissToast} />
    </div>
  );
}
