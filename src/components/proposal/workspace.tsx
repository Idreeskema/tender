"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, ChevronDown, CircleCheck, ClipboardCheck, Download, PanelLeft, PanelRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { daysUntil, formatDate, formatRelativeDays } from "@/lib/format";
import { Button, ButtonLink, Checkbox, ICON, ICON_14 } from "@/components/ui";
import { SoftCard, Toolbar } from "@/components/pipeline/soft";
import { getContent, initialTexts, pageEstimate, type Proposal, type ReqStatus, type Requirement, type SectionId } from "./data";
import { CompliancePane } from "./compliance-pane";
import { EditorPane } from "./editor-pane";
import { RequirementsPane } from "./requirements-pane";
import { countPlaceholders } from "./status";

function subscribeWide(cb: () => void) {
  const m = window.matchMedia("(min-width: 1280px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

const PANES = ["Requirements", "Draft", "Compliance"] as const;
type Pane = (typeof PANES)[number];

const EXPORTS = [
  { id: "docx", label: "Proposal, Word (.docx)" },
  { id: "pdf", label: "Proposal, PDF" },
  { id: "xlsx", label: "Compliance matrix (.xlsx)" },
];

export function Workspace({ proposal }: { proposal: Proposal }) {
  const content = useMemo(() => getContent(proposal.id), [proposal.id]);
  const { sections: SECTIONS, aiDrafts: AI_DRAFTS, pageLimit: PAGE_LIMIT } = content;
  const [reqs, setReqs] = useState(content.requirements);
  const [texts, setTexts] = useState<Record<SectionId, string>>(() => initialTexts(content));
  const [reviewed, setReviewed] = useState<Record<SectionId, boolean>>({ exec: false, tech: false, past: false, price: false });
  const [active, setActive] = useState<SectionId>("tech");
  const [selected, setSelected] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [saved, setSaved] = useState(proposal.saved);
  const [mobile, setMobile] = useState<Pane>("Draft");
  const [leftPref, setLeftPref] = useState<boolean | null>(null);
  const [rightPref, setRightPref] = useState<boolean | null>(null);
  // Three panes need about 1280px of content. Below that, the compliance pane starts closed
  // so the draft keeps a readable measure, and opening one side pane closes the other.
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 1280px)").matches, () => true);
  const left = leftPref ?? true;
  const right = rightPref ?? wide;
  const togglePane = (side: "left" | "right") => {
    if (side === "left") {
      setLeftPref(!left);
      if (!wide && !left) setRightPref(false);
    } else {
      setRightPref(!right);
      if (!wide && !right) setLeftPref(false);
    }
  };
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const menuRef = useRef<HTMLDivElement>(null);

  const markSaved = useCallback(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSaved("just now"), 800);
  }, []);

  const change = useCallback(
    (id: SectionId, text: string) => {
      setTexts((t) => ({ ...t, [id]: text }));
      setReviewed((r) => (r[id] ? { ...r, [id]: false } : r));
      markSaved();
    },
    [markSaved],
  );

  useEffect(() => () => { clearInterval(timer.current); clearTimeout(saveTimer.current); }, []);

  useEffect(() => {
    if (!menu) return;
    const down = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [menu]);

  const stop = useCallback(() => {
    clearInterval(timer.current);
    setStreaming(false);
    setLive("Drafting stopped.");
  }, []);

  const draft = useCallback(() => {
    const id = active;
    const add = AI_DRAFTS[id];
    setReviewed((r) => ({ ...r, [id]: false }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTexts((t) => ({ ...t, [id]: t[id] + add }));
      setLive("Draft added. It has open input items to fill in.");
      markSaved();
      return;
    }
    setStreaming(true);
    setLive("Drafting started.");
    let i = 0;
    timer.current = setInterval(() => {
      i += 3;
      const chunk = add.slice(i - 3, i);
      setTexts((t) => ({ ...t, [id]: t[id] + chunk }));
      if (i >= add.length) {
        clearInterval(timer.current);
        setStreaming(false);
        setLive("Draft added. It has open input items to fill in.");
        markSaved();
      }
    }, 22);
  }, [active, markSaved, AI_DRAFTS]);

  const insertRef = useCallback(
    (r: Requirement) => {
      const tag = `[Req ${r.ref}]`;
      const ta = taRef.current;
      const text = texts[active];
      const pos = ta ? ta.selectionStart : text.length;
      change(active, text.slice(0, pos) + tag + text.slice(pos));
      setMobile("Draft");
      requestAnimationFrame(() => {
        taRef.current?.focus();
        taRef.current?.setSelectionRange(pos + tag.length, pos + tag.length);
      });
    },
    [active, texts, change],
  );

  const goto = useCallback((r: Requirement) => {
    if (!r.section) return;
    setActive(r.section);
    setSelected(r.id);
    setMobile("Draft");
    requestAnimationFrame(() => document.getElementById(`sec-tab-${r.section}`)?.focus());
  }, []);

  const metrics = useMemo(() => {
    const met = reqs.filter((r) => r.status === "met").length;
    const open = SECTIONS.reduce((a, s) => a + countPlaceholders(texts[s.id]), 0);
    const pages = pageEstimate(texts, content);
    return { met, open, pages, over: pages > PAGE_LIMIT, allReviewed: SECTIONS.every((s) => reviewed[s.id]) };
  }, [reqs, texts, reviewed, content, SECTIONS, PAGE_LIMIT]);

  const canExport = metrics.allReviewed && metrics.open === 0 && !metrics.over;
  const dueN = daysUntil(proposal.due);
  const blockers: string[] = [];
  if (metrics.open > 0) blockers.push(`${metrics.open} [NEEDS INPUT] ${metrics.open === 1 ? "item" : "items"} open`);
  if (!metrics.allReviewed) blockers.push(`${SECTIONS.filter((s) => !reviewed[s.id]).length} of ${SECTIONS.length} sections not yet reviewed`);
  if (metrics.over) blockers.push("technical volume is over the page limit");

  const paneCard = "min-h-0 flex-col overflow-hidden rounded-r4 border border-border bg-surface shadow-card";
  const toggle = (on: boolean) => (on ? "bg-accent-button! text-white! border-accent-button! hover:bg-accent-button-hover!" : "");

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-3 px-4 pb-4 md:px-6 md:pb-6 lg:h-full lg:pb-0">
      <Toolbar
        className="mb-0 shrink-0 md:mb-0"
        caption={
          <>
            <span className="font-semibold text-heading">{proposal.title}</span>
            <br />
            {proposal.agency} · <span className="font-mono">{proposal.solicitation}</span> · Draft v<span className="type-num">{proposal.version}</span> · Saved {saved}
          </>
        }
      >
        <Button variant="secondary" size="sm" iconOnly className={cn("max-lg:hidden", toggle(left))} aria-pressed={left} onClick={() => togglePane("left")} aria-label="Show requirements pane" title="Requirements pane">
          <PanelLeft {...ICON} />
        </Button>
        <Button variant="secondary" size="sm" iconOnly className={cn("max-lg:hidden", toggle(right))} aria-pressed={right} onClick={() => togglePane("right")} aria-label="Show compliance pane" title="Compliance pane">
          <PanelRight {...ICON} />
        </Button>
        <ButtonLink href={`/proposals/${proposal.id}/evaluate`} variant="secondary" size="sm" leftIcon={<ClipboardCheck {...ICON} aria-hidden />}>
          Simulate evaluation
        </ButtonLink>
        <div ref={menuRef} className="relative" onKeyDown={(e) => { if (e.key === "Escape") setMenu(false); }}>
          <Button
            variant={canExport ? "primary" : "secondary"}
            size="sm"
            aria-haspopup="menu"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            leftIcon={<Download {...ICON} aria-hidden />}
          >
            <span className="inline-flex items-center gap-1.5">Export <ChevronDown {...ICON_14} aria-hidden /></span>
          </Button>
          {menu && (
            <div role="menu" aria-label="Export" className="animate-popover-in absolute right-0 z-popover mt-1 w-72 rounded-r3 bg-surface p-1 shadow-l1">
              {EXPORTS.map((x) => (
                <button
                  key={x.id}
                  role="menuitem"
                  type="button"
                  disabled={!canExport}
                  onClick={() => { setMenu(false); setToast(`Exported ${x.label} (sample, no file created)`); setTimeout(() => setToast(null), 5000); }}
                  className="type-body-s flex h-9 w-full items-center rounded-r2 px-3 text-left text-text-1 hover:bg-bg disabled:text-text-3 disabled:hover:bg-transparent"
                >
                  {x.label}
                </button>
              ))}
              {!canExport && <p className="type-caption mt-1 px-3 pt-2 pb-1 text-text-2">Export unlocks after human review. See the review checklist under the toolbar.</p>}
            </div>
          )}
        </div>
      </Toolbar>

      <SoftCard as="div" aria-label="Proposal status" className="shrink-0 px-5 py-3 md:px-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
          <Metric k="Due" v={formatDate(proposal.due)} sub={formatRelativeDays(proposal.due)} warn={dueN <= 7} />
          <Metric k="Compliance" v={`${metrics.met} of ${reqs.length}`} sub="met" />
          <Metric k="Page limit" v={`${metrics.pages.toFixed(1)} of ${PAGE_LIMIT}`} sub="estimated" warn={metrics.over} />
          <Metric k="Open inputs" v={String(metrics.open)} sub={metrics.open === 1 ? "item" : "items"} warn={metrics.open > 0} />
          <Metric k="Reviewed" v={`${SECTIONS.filter((s) => reviewed[s.id]).length} of ${SECTIONS.length}`} sub="sections" />
        </dl>
      </SoftCard>

      <SoftCard aria-label="Human review before export" className="shrink-0 px-5 py-3 md:px-6">
        <div className="flex flex-col gap-y-2">
          <p className="type-body-s flex min-w-0 items-start gap-2">
            {canExport ? (
              <CircleCheck {...ICON} className="mt-0.5 shrink-0 text-success" aria-hidden />
            ) : (
              <AlertTriangle {...ICON} className="mt-0.5 shrink-0 text-warning" aria-hidden />
            )}
            <span>
              <strong className="font-semibold text-heading">{canExport ? "Review complete. Export is unlocked." : "Human review required before export."}</strong>{" "}
              <span className="text-text-2">
                {canExport ? "Every section is marked reviewed and no inputs are open." : `Not ready: ${blockers.join("; ")}. AI-drafted text can contain errors; check each claim against the RFP.`}
              </span>
            </span>
          </p>
          <fieldset className="flex flex-col gap-y-1.5 pl-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <legend className="sr-only-ui">Mark each section as reviewed</legend>
            <span aria-hidden className="type-caption font-semibold text-text-2">Mark reviewed</span>
            {SECTIONS.map((s) => {
              const ph = countPlaceholders(texts[s.id]);
              return (
                <span key={s.id} className="inline-flex items-center gap-1.5">
                  <Checkbox
                    checked={reviewed[s.id]}
                    disabled={ph > 0}
                    onChange={(e) => setReviewed((r) => ({ ...r, [s.id]: e.target.checked }))}
                    aria-describedby={ph > 0 ? `why-${s.id}` : undefined}
                    label={<span className={cn("type-body-s", ph > 0 ? "text-text-3" : "text-text-1")}>{s.title}</span>}
                  />
                  {ph > 0 && <span id={`why-${s.id}`} className="type-caption text-text-3">({ph} open)</span>}
                </span>
              );
            })}
          </fieldset>
        </div>
      </SoftCard>

      <div role="tablist" aria-label="Workspace panes" className="grid shrink-0 grid-cols-3 gap-0.5 rounded-full border border-border-strong bg-surface p-0.5 lg:hidden">
        {PANES.map((p) => (
          <button
            key={p}
            role="tab"
            type="button"
            aria-selected={mobile === p}
            onClick={() => setMobile(p)}
            className={cn(
              "type-label h-8 rounded-full transition-colors duration-[120ms]",
              mobile === p ? "bg-accent-button text-white" : "text-text-2 hover:bg-bg",
            )}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex min-h-[560px] min-w-0 flex-1 gap-3 lg:min-h-[480px]">
        <aside aria-label="RFP requirements" className={cn(paneCard, "w-full shrink-0 lg:w-[260px] xl:w-[272px]", mobile === "Requirements" ? "flex" : "hidden", left ? "lg:flex" : "lg:hidden")}>
          <RequirementsPane
            reqs={reqs}
            sections={SECTIONS}
            groups={content.groupOrder}
            selected={selected}
            onSelect={setSelected}
            onStatus={(id, s: ReqStatus) => setReqs((rs) => rs.map((r) => (r.id === id ? { ...r, status: s } : r)))}
            onInsert={insertRef}
            onGoto={goto}
          />
        </aside>
        <div className={cn(paneCard, "min-w-0 flex-1", mobile === "Draft" ? "flex" : "hidden", "lg:flex")}>
          <EditorPane
            sections={SECTIONS}
            texts={texts}
            active={active}
            onActive={setActive}
            onChange={change}
            streaming={streaming}
            onDraft={draft}
            onStop={stop}
            reviewed={reviewed}
            draftSources={content.draftSources}
            textareaRef={taRef}
          />
        </div>
        <aside aria-label="Compliance" className={cn(paneCard, "w-full shrink-0 lg:w-[300px] xl:w-[320px]", mobile === "Compliance" ? "flex" : "hidden", right ? "lg:flex" : "lg:hidden")}>
          <CompliancePane reqs={reqs} texts={texts} content={content} onRow={goto} />
        </aside>
      </div>

      <div aria-hidden className="hidden h-3 shrink-0 lg:block" />
      <div role="status" aria-live="polite" className="sr-only-ui">{live}</div>
      {toast && (
        <p role="status" className="animate-popover-in type-body-s fixed bottom-4 left-1/2 z-toast w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-r3 bg-surface px-4 py-2.5 text-text-1 shadow-l1">
          {toast}
        </p>
      )}
    </div>
  );
}

function Metric({ k, v, sub, warn }: { k: string; v: string; sub: string; warn?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="type-caption text-text-3">{k}</dt>
      <dd className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
        <span className={cn("whitespace-nowrap text-[22px] font-medium leading-7 tracking-[-0.03em] tabular-nums lg:text-[20px] xl:text-[26px]", warn ? "text-warning" : "text-heading")}>{v}</span>
        <span className="type-caption text-text-3">{sub}</span>
      </dd>
    </div>
  );
}
