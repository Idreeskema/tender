"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarClock, Columns3, Hourglass, Rows3, Trophy, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { daysUntil, formatCurrencyCompact, formatNumber } from "@/lib/format";
import {
  Button,
  ICON_14,
  ScoreMeter,
  Select,
  StatusChip,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  TableFooter,
  TitleCell,
  type SortDirection,
} from "@/components/ui";
import { Avatar, STAGE_TONE, StageDot } from "./bits";
import { SoftCard, Toolbar, pillSelect, segment, segmentTrack, tdFirst, tdLast, thFirst, thLast, thSoft, trSoft } from "./soft";
import { DEALS, OWNERS, STAGES, stageLabel, weightedValue, type Deal, type Stage } from "./data";
import { DealCard, DueCell, MoveMenu } from "./deal-card";
import { DealPanel } from "./deal-panel";
import { MoveDialog, type MoveExtra } from "./move-dialog";

type Toast = { text: string; undo: () => void } | null;
type SortKey = "score" | "due" | "value";

const WINDOWS = [
  { id: "all", label: "All dates", days: Infinity },
  { id: "7", label: "Due in 7 days", days: 7 },
  { id: "14", label: "Due in 14 days", days: 14 },
  { id: "30", label: "Due in 30 days", days: 30 },
];

const OWNER_OPTIONS = [{ value: "all", label: "All owners" }, ...OWNERS.map((o) => ({ value: o, label: o }))];
const WINDOW_OPTIONS = WINDOWS.map((w) => ({ value: w.id, label: w.label }));

function sum(deals: Deal[]) {
  return deals.reduce((a, d) => a + d.value, 0);
}

export function PipelineView() {
  const [deals, setDeals] = useState<Deal[]>(DEALS);
  const [view, setView] = useState<"board" | "table">("board");
  const [owner, setOwner] = useState("all");
  const [win, setWin] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [lift, setLift] = useState<{ id: string; target: Stage } | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [pending, setPending] = useState<{ id: string; to: Stage } | null>(null);
  const [live, setLive] = useState("");
  const [toast, setToast] = useState<Toast>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "due", dir: 1 });
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const filtered = useMemo(() => {
    const maxDays = WINDOWS.find((w) => w.id === win)!.days;
    return deals.filter((d) => {
      if (owner !== "all" && d.owner !== owner) return false;
      if (maxDays !== Infinity) {
        // Due window applies to open stages only; closed stages have no upcoming due date.
        if (d.stage === "submitted" || d.stage === "won") return false;
        const n = daysUntil(d.due);
        if (n < 0 || n > maxDays) return false;
      }
      return true;
    });
  }, [deals, owner, win]);

  const open = filtered.filter((d) => d.stage === "watch" || d.stage === "bid");
  const weighted = filtered.filter((d) => d.stage !== "nobid").reduce((a, d) => a + weightedValue(d), 0);
  const dueSoon = filtered.filter((d) => (d.stage === "watch" || d.stage === "bid") && daysUntil(d.due) >= 0 && daysUntil(d.due) <= 7);
  const submitted = filtered.filter((d) => d.stage === "submitted");

  const wonDelta = deals.filter((d) => d.stage === "won").length - DEALS.filter((d) => d.stage === "won").length;

  const announce = useCallback((t: string) => setLive(t), []);

  const applyMove = useCallback(
    (id: string, to: Stage, extra: MoveExtra = {}) => {
      const before = deals.find((d) => d.id === id);
      if (!before || before.stage === to) return;
      const entry =
        to === "nobid"
          ? `Moved to No-bid. Reason: ${extra.reason}`
          : to === "won"
            ? `Marked Won at $${formatNumber(extra.award ?? before.value)}`
            : `Moved from ${stageLabel(before.stage)} to ${stageLabel(to)}`;
      const text = `${before.title} moved to ${stageLabel(to)}`;
      announce(`${text}. ${stageLabel(to)} now has ${deals.filter((d) => d.stage === to).length + 1} deals.`);
      clearTimeout(toastTimer.current);
      setToast({
        text: to === "nobid" ? `Moved to No-bid. ${before.title}` : text,
        undo: () => {
          setDeals((p) => p.map((d) => (d.id === id ? before : d)));
          setToast(null);
          announce(`Move undone. ${before.title} is back in ${stageLabel(before.stage)}.`);
        },
      });
      toastTimer.current = setTimeout(() => setToast(null), 6000);
      setDeals((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                stage: to,
                value: extra.award ?? d.value,
                note: extra.note ? `${d.note ? d.note + "\n" : ""}No-bid note: ${extra.note}` : d.note,
                activity: [{ at: "Dec 6", who: "Rosa Martinez", text: entry }, ...d.activity],
              }
            : d,
        ),
      );
    },
    [deals, announce],
  );

  const requestMove = useCallback(
    (id: string, to: Stage) => {
      const d = deals.find((x) => x.id === id);
      if (!d || d.stage === to) return;
      if (to === "nobid" || to === "won") setPending({ id, to });
      else applyMove(id, to);
    },
    [deals, applyMove],
  );

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const openDeal = deals.find((d) => d.id === openId) ?? null;
  const pendingDeal = pending ? deals.find((d) => d.id === pending.id) : null;

  function onLiftKey(deal: Deal, e: React.KeyboardEvent) {
    const idx = (s: Stage) => STAGES.findIndex((x) => x.id === s);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!lift || lift.id !== deal.id) {
        setLift({ id: deal.id, target: deal.stage });
        announce(`Lifted ${deal.title}. Currently in ${stageLabel(deal.stage)}. Use left and right arrows to choose a column, space to drop, escape to cancel.`);
      } else {
        const target = lift.target;
        setLift(null);
        if (target === deal.stage) announce(`Dropped ${deal.title} in ${stageLabel(target)}. No change.`);
        else requestMove(deal.id, target);
      }
    } else if (lift?.id === deal.id && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const next = STAGES[Math.max(0, Math.min(STAGES.length - 1, idx(lift.target) + (e.key === "ArrowRight" ? 1 : -1)))].id;
      setLift({ id: deal.id, target: next });
      announce(`${stageLabel(next)}, ${filtered.filter((d) => d.stage === next).length} deals. Space to drop here.`);
    } else if (e.key === "Escape" && lift) {
      e.stopPropagation();
      setLift(null);
      announce(`Move cancelled. ${deal.title} stays in ${stageLabel(deal.stage)}.`);
    }
  }

  // Keep focus on the grip after a keyboard move re-renders the card in a new column.
  useEffect(() => {
    if (lift) document.querySelector<HTMLElement>(`[data-grip="${lift.id}"]`)?.focus();
  }, [lift]);

  const sorted = useMemo(() => {
    const a = [...filtered];
    a.sort((x, y) => {
      const k = sort.key;
      const closed = (d: Deal) => (d.stage === "submitted" || d.stage === "won" ? 1 : 0);
      if (k === "due" && closed(x) !== closed(y)) return closed(x) - closed(y);
      const xv = k === "due" ? daysUntil(x.due) : x[k];
      const yv = k === "due" ? daysUntil(y.due) : y[k];
      return (xv - yv) * sort.dir;
    });
    return a;
  }, [filtered, sort]);

  const filtersActive = owner !== "all" || win !== "all";
  const sortProps = (k: SortKey) => ({
    sort: (sort.key === k ? (sort.dir === 1 ? "asc" : "desc") : undefined) as SortDirection | undefined,
    onSort: () => setSort((s) => ({ key: k, dir: s.key === k ? (s.dir === 1 ? -1 : 1) : k === "due" ? 1 : -1 })),
  });

  return (
    <div className="flex min-h-full min-w-0 flex-col px-4 pb-6 md:px-6 md:pb-8">
      <Toolbar
        caption={
          <>
            <span className="type-num text-text-2">{filtered.length}</span> {filtered.length === 1 ? "deal" : "deals"}
            {" · "}
            <span className="type-num text-text-2">{formatCurrencyCompact(sum(open))}</span> open in Watch and Bid
          </>
        }
      >
        <Select
          size="sm"
          aria-label="Filter by owner"
          options={OWNER_OPTIONS}
          value={owner}
          onChange={setOwner}
          className={cn("min-w-[7.75rem] flex-1 sm:w-44 sm:flex-none", pillSelect)}
        />
        <Select
          size="sm"
          aria-label="Filter by due date"
          options={WINDOW_OPTIONS}
          value={win}
          onChange={setWin}
          className={cn("min-w-[7rem] flex-1 sm:w-40 sm:flex-none", pillSelect)}
        />
        {filtersActive && (
          <Button variant="ghost" size="sm" onClick={() => { setOwner("all"); setWin("all"); }}>
            Clear
          </Button>
        )}
        <div role="group" aria-label="View" className={segmentTrack}>
          {(["board", "table"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={segment(view === v)}>
              {v === "board" ? <Columns3 {...ICON_14} aria-hidden /> : <Rows3 {...ICON_14} aria-hidden />}
              <span className="max-sm:sr-only-ui">{v === "board" ? "Board" : "Table"}</span>
            </button>
          ))}
        </div>
      </Toolbar>

      <h2 className="sr-only-ui">Pipeline summary</h2>
      <dl className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <Stat Icon={Wallet} tile="ui-tile-blue" label="Weighted value" value={formatCurrencyCompact(weighted)} hint={`${formatCurrencyCompact(sum(open))} open across ${open.length} ${open.length === 1 ? "deal" : "deals"}`} />
        <Stat Icon={Trophy} tile="ui-tile-green" label="Win rate, last 12 months" value={`${Math.round(((8 + wonDelta) / (21 + wonDelta)) * 100)}%`} hint={`${8 + wonDelta} won of ${21 + wonDelta} decided`} />
        <Stat Icon={CalendarClock} tile="ui-tile-amber" label="Due this week" value={String(dueSoon.length)} hint={dueSoon.length ? `${formatCurrencyCompact(sum(dueSoon))} due by Dec 13` : "Nothing due by Dec 13"} warn={dueSoon.length > 0} />
        <Stat Icon={Hourglass} tile="ui-tile-violet" label="Awaiting decision" value={String(submitted.length)} hint={`${formatCurrencyCompact(sum(submitted))} submitted`} />
      </dl>

      {view === "board" ? (
        <Board
          filtered={filtered}
          filtersActive={filtersActive}
          over={over}
          lift={lift}
          dragId={dragId}
          setOver={setOver}
          onDropDeal={(id, to) => {
            setOver(null);
            setDragId(null);
            requestMove(id, to);
          }}
          renderCard={(d) => (
            <DealCard
              key={d.id}
              deal={d}
              selected={openId === d.id}
              lifted={lift?.id === d.id || dragId === d.id}
              onOpen={() => setOpenId(d.id)}
              onMove={(to) => requestMove(d.id, to)}
              onLiftKey={(e) => onLiftKey(d, e)}
              onDragStart={() => setDragId(d.id)}
              onDragEnd={() => {
                setDragId(null);
                setOver(null);
              }}
            />
          )}
        />
      ) : (
        <SoftCard as="div" className="mt-4 overflow-hidden p-2 md:mt-5">
          <Table label="Pipeline deals" minWidth="880px">
            <THead>
              <tr>
                <TH width="w-[120px]" className={cn(thSoft, thFirst)} {...sortProps("score")}>Score</TH>
                <TH className={thSoft}>Opportunity</TH>
                <TH width="w-[150px]" className={thSoft}>Stage</TH>
                <TH width="w-[190px]" className={thSoft} {...sortProps("due")}>Due</TH>
                <TH width="w-[96px]" align="right" className={thSoft} {...sortProps("value")}>Value</TH>
                <TH width="w-[170px]" className={cn(thSoft, thLast)}>Owner</TH>
              </tr>
            </THead>
            <TBody>
              {sorted.map((d) => (
                <TR key={d.id} selected={openId === d.id} className={cn(trSoft, "h-14!")}>
                  <TD className={tdFirst}><ScoreMeter score={d.score} /></TD>
                  <TD className="max-w-0">
                    <button type="button" onClick={() => setOpenId(d.id)} className="block max-w-full text-left">
                      <TitleCell
                        title={d.title}
                        subtitle={<>{d.agency} · <span className="font-mono">{d.solicitation}</span></>}
                      />
                    </button>
                  </TD>
                  <TD>
                    <span className="inline-flex items-center gap-1">
                      <StatusChip tone={STAGE_TONE[d.stage]} className="min-w-[72px] justify-center">{stageLabel(d.stage)}</StatusChip>
                      <MoveMenu deal={d} onMove={(to) => requestMove(d.id, to)} align="left" />
                    </span>
                  </TD>
                  <TD><DueCell deal={d} /></TD>
                  <TD mono align="right" className="font-semibold! text-heading!">{formatCurrencyCompact(d.value)}</TD>
                  <TD className={tdLast}>
                    <span className="inline-flex items-center gap-2"><Avatar name={d.owner} />{d.owner}</span>
                  </TD>
                </TR>
              ))}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={6} className="type-body-s px-4 py-8 text-text-2">
                    No deals match these filters. Clear the owner or due-date filter to see the full pipeline.
                  </td>
                </tr>
              )}
            </TBody>
          </Table>
          <TableFooter summary={`${sorted.length} of ${deals.length} deals`} className="border-t-0! px-4!" />
        </SoftCard>
      )}

      <div aria-live="polite" role="status" className="sr-only-ui">{live}</div>
      {lift && (
        <p className="type-body-s fixed bottom-4 left-1/2 z-toast w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-r3 bg-surface px-4 py-2.5 text-text-1 shadow-l1">
          Moving to <strong className="font-semibold">{stageLabel(lift.target)}</strong>. Space to drop, Esc to cancel.
        </p>
      )}
      {toast && !lift && (
        <div className="animate-popover-in fixed bottom-4 left-1/2 z-toast flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-r3 bg-surface py-2 pr-2 pl-4 shadow-l1">
          <span className="type-body-s min-w-0 truncate text-text-1">{toast.text}</span>
          <Button variant="ghost" size="sm" className="text-accent!" onClick={toast.undo}>Undo</Button>
        </div>
      )}

      {openDeal && (
        <DealPanel
          key={openDeal.id}
          deal={openDeal}
          onClose={() => {
            // The move dialog stacks above the panel and handles its own Esc.
            if (!pending) setOpenId(null);
          }}
          onMove={(to) => requestMove(openDeal.id, to)}
          onNote={(text) => {
            setDeals((p) => p.map((d) => (d.id === openDeal.id ? { ...d, note: text, activity: [{ at: "Dec 6", who: "Rosa Martinez", text: "Updated notes" }, ...d.activity] } : d)));
            announce("Changes saved");
          }}
          onComment={(text) =>
            setDeals((p) => p.map((d) => (d.id === openDeal.id ? { ...d, comments: [...d.comments, { at: "Dec 6", who: "Rosa Martinez", text }], activity: [{ at: "Dec 6", who: "Rosa Martinez", text: "Commented" }, ...d.activity] } : d)))
          }
        />
      )}
      {pending && pendingDeal && (
        <MoveDialog
          deal={pendingDeal}
          to={pending.to}
          onCancel={() => setPending(null)}
          onConfirm={(extra) => {
            applyMove(pending.id, pending.to, extra);
            setPending(null);
          }}
        />
      )}
    </div>
  );
}

function Board({
  filtered,
  filtersActive,
  over,
  lift,
  dragId,
  setOver,
  onDropDeal,
  renderCard,
}: {
  filtered: Deal[];
  filtersActive: boolean;
  over: Stage | null;
  lift: { id: string; target: Stage } | null;
  dragId: string | null;
  setOver: (s: Stage | null) => void;
  onDropDeal: (id: string, to: Stage) => void;
  renderCard: (d: Deal) => React.ReactNode;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const lanes = useRef<Partial<Record<Stage, HTMLElement | null>>>({});
  const [moreRight, setMoreRight] = useState(false);
  const [moreLeft, setMoreLeft] = useState(false);
  const [inView, setInView] = useState<Stage>("watch");

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setMoreRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    setMoreLeft(el.scrollLeft > 4);
    // The stage whose left edge is nearest the scroller's left padding is the one "in view".
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const left = el.getBoundingClientRect().left + pad;
    let best: Stage = "watch";
    let dist = Infinity;
    for (const s of STAGES) {
      const lane = lanes.current[s.id];
      if (!lane) continue;
      const d = Math.abs(lane.getBoundingClientRect().left - left);
      if (d < dist) {
        dist = d;
        best = s.id;
      }
    }
    setInView(best);
  }, []);

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  function jumpTo(s: Stage) {
    const el = scroller.current;
    const lane = lanes.current[s];
    if (!el || !lane) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      left: el.scrollLeft + lane.getBoundingClientRect().left - el.getBoundingClientRect().left - pad,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <div className="mt-4 flex min-h-0 min-w-0 flex-1 flex-col md:mt-5">
      {/* Phones: stage switcher doubles as a position indicator for the sideways board. */}
      <div className="mb-3 md:hidden">
        <div role="group" aria-label="Jump to stage" className="grid grid-cols-5 gap-0.5 rounded-full border border-border-strong bg-surface p-0.5">
          {STAGES.map((s) => {
            const count = filtered.filter((d) => d.stage === s.id).length;
            const current = inView === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={current ? "true" : undefined}
                aria-label={`${s.label}, ${count} ${count === 1 ? "deal" : "deals"}`}
                onClick={() => jumpTo(s.id)}
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center rounded-full py-1 transition-colors duration-[120ms]",
                  current ? "bg-accent-button text-white" : "text-text-2 hover:bg-bg",
                )}
              >
                <span className="type-caption w-full truncate px-0.5 text-center font-semibold">{s.label}</span>
                <span className={cn("type-num-s", current ? "text-white" : "text-text-3")}>{count}</span>
              </button>
            );
          })}
        </div>
        <p className="type-caption mt-1.5 text-text-3" aria-hidden>
          {moreRight ? "Swipe for more stages" : "Last stage. Swipe back for the rest"}
        </p>
      </div>

      <div className="relative -mx-4 min-h-0 flex-1 md:-mx-6">
        <div
          ref={scroller}
          onScroll={measure}
          tabIndex={0}
          role="region"
          aria-label="Pipeline board. Scrolls sideways."
          className="h-full snap-x snap-mandatory scroll-px-4 overflow-x-auto overscroll-x-contain rounded-r2 md:scroll-px-6"
        >
          <div className="grid h-full w-max min-w-full auto-cols-[min(82vw,320px)] grid-flow-col gap-3 px-4 pb-2 md:w-auto md:min-w-[1100px] md:auto-cols-fr md:px-6">
            {STAGES.map((s) => {
              const col = filtered.filter((d) => d.stage === s.id);
              const targeted = over === s.id || lift?.target === s.id;
              return (
                <section
                  key={s.id}
                  ref={(el) => {
                    lanes.current[s.id] = el;
                  }}
                  aria-label={`${s.label}, ${col.length} deals`}
                  onDragOver={(e) => {
                    if (dragId) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      setOver(s.id);
                    }
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData("text/plain") || dragId;
                    if (id) onDropDeal(id, s.id);
                  }}
                  className={cn(
                    "flex min-w-0 snap-start flex-col rounded-[24px] p-2 transition-colors duration-[120ms]",
                    targeted ? "bg-accent-tint outline-2 -outline-offset-2 outline-accent-solid" : "bg-chip-neutral-bg",
                  )}
                >
                  <header className="flex items-center justify-between gap-2 px-2.5 pt-2.5 pb-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <StageDot stage={s.id} />
                      <h2 className="type-label truncate text-heading">{s.label}</h2>
                      <span className="type-num-s inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface px-1.5 text-text-2">
                        {col.length}
                      </span>
                    </div>
                    <span className="type-num shrink-0 font-semibold text-heading">{formatCurrencyCompact(sum(col))}</span>
                  </header>
                  {col.length === 0 ? (
                    <p className="type-caption mb-1 rounded-[16px] border border-dashed border-border-strong px-3 py-6 text-center text-text-3">
                      {filtersActive ? "No deals match the current filters." : `Nothing in ${s.label} yet. Drag a deal here.`}
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">{col.map(renderCard)}</ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
        {/* Edge fades: shown only while columns are hidden on that side. */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-bg to-transparent transition-opacity duration-[150ms]",
            moreRight ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 w-6 bg-linear-to-r from-bg to-transparent transition-opacity duration-[150ms]",
            moreLeft ? "opacity-100" : "opacity-0",
          )}
        />
      </div>
    </div>
  );
}

function Stat({ label, value, hint, warn, Icon, tile }: { label: string; value: string; hint: string; warn?: boolean; Icon: LucideIcon; tile: string }) {
  return (
    <SoftCard as="div" className="flex flex-col p-4 md:p-5">
      <dt className="flex items-center gap-3 text-[13px] leading-5 text-text-2 md:text-[14px]">
        <span className={cn("ui-tile", tile)}>
          <Icon size={20} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
        </span>
        {label}
      </dt>
      <dd className={cn("mt-2 text-[32px] font-medium leading-[1.05] tracking-[-0.04em] tabular-nums md:text-[40px]", warn ? "text-warning" : "text-heading")}>{value}</dd>
      <dd className="type-caption mt-2 text-text-3">{hint}</dd>
    </SoftCard>
  );
}
