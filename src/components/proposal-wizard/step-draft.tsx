"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check, MessageSquare, Pencil, RefreshCw } from "lucide-react";
import type { Deal } from "@/components/pipeline/data";
import {
  Button,
  Citation,
  Dialog,
  ICON,
  ICON_14,
  Select,
  Spinner,
  Textarea,
  Tooltip,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import {
  draftNode,
  FIRM,
  flattenOutline,
  generateDraft,
  LIBRARY_SUGGESTIONS,
  newId,
  type Draft,
  type DraftContext,
  type OutlineNode,
  type Paragraph,
  type SolReq,
} from "./data";
import type { WizardState } from "./state";

/* ------------------------------------------------------------------ */
/* Generating state                                                    */
/* ------------------------------------------------------------------ */

function Generating({ ctx, state, onDone }: { ctx: DraftContext; state: WizardState; onDone: (d: Draft) => void }) {
  const sections = state.outline;
  const stages = useMemo(
    () => [
      { label: "Reading the solicitation", ms: 1300 },
      ...sections.map((s, i) => ({ label: `Drafting section ${i + 1} of ${sections.length}: ${s.title}`, ms: 750 })),
      { label: "Checking requirements", ms: 1200 },
    ],
    [sections],
  );
  const [idx, setIdx] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  const ctxRef = useRef(ctx);
  useEffect(() => {
    ctxRef.current = ctx;
  });

  useEffect(() => {
    if (idx >= stages.length) {
      done.current(generateDraft(state.outline, ctxRef.current));
      return;
    }
    const t = setTimeout(() => setIdx((i) => i + 1), stages[idx].ms);
    return () => clearTimeout(t);
  }, [idx, stages, state.outline]);

  const pct = Math.round((Math.min(idx, stages.length) / stages.length) * 100);
  const sources = [
    state.libraryIds.length > 0 && `${state.libraryIds.length} library ${state.libraryIds.length === 1 ? "item" : "items"}`,
    state.pastFiles.length > 0 && `${state.pastFiles.length} past ${state.pastFiles.length === 1 ? "proposal" : "proposals"}`,
    state.themes.length > 0 && `${state.themes.length} win ${state.themes.length === 1 ? "theme" : "themes"}`,
    state.context.trim() !== "" && "your notes",
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto w-full max-w-[560px] px-4 py-10 md:py-16">
      <h2 id="wizard-heading" tabIndex={-1} className="type-title-l text-heading outline-none">
        Drafting your proposal
      </h2>
      <p className="type-body-s mt-1 text-text-3">
        Working from the solicitation{sources.length > 0 && <>, {sources.join(", ")}</>}. This takes a few seconds.
      </p>
      <div className="mt-6 rounded-r4 border border-border bg-surface p-5 shadow-card">
        <div
          role="progressbar"
          aria-label="Drafting progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-2 overflow-hidden rounded-full bg-meter-track"
        >
          <div className="h-full rounded-full bg-accent-solid transition-[width] duration-[400ms] ease-out" style={{ width: `${pct}%` }} />
        </div>
        <p className="type-num-s mt-2 text-text-3">{pct}%</p>
        <ol className="mt-3 flex flex-col gap-2" aria-live="polite">
          {stages.map((s, i) => {
            const isDone = i < idx;
            const isCurrent = i === idx;
            if (!isDone && !isCurrent) return null;
            return (
              <li key={s.label} className={cn("type-body-s flex items-center gap-2", isDone ? "text-text-2" : "text-heading")}>
                <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                  {isDone ? <Check {...ICON} className="text-accent-solid" aria-hidden="true" /> : <Spinner />}
                </span>
                <span>{s.label}</span>
                {isDone && <span className="sr-only-ui">, done</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

function GrowTextarea({ value, onChange, label, onDone }: { value: string; onChange: (v: string) => void; label: string; onDone: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const ta = ref.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${ta.scrollHeight + 2}px`;
  }, [value]);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <Textarea
      ref={ref}
      aria-label={label}
      data-esc-owner
      value={value}
      rows={1}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onDone();
        }
      }}
      className="min-h-0! resize-none! overflow-hidden py-2!"
    />
  );
}

type Toolbar = {
  orientation: "vertical" | "horizontal";
  onRegen: () => void;
  onLibrary: () => void;
  onComment: () => void;
  busy: boolean;
};

function DraftToolbar({ orientation, onRegen, onLibrary, onComment, busy }: Toolbar) {
  const side = orientation === "vertical" ? "left" : "bottom";
  return (
    <div
      role="toolbar"
      aria-label="Section tools"
      aria-orientation={orientation}
      className={cn(
        "flex gap-1 rounded-[20px] bg-surface p-1 shadow-l1",
        orientation === "vertical" ? "flex-col" : "flex-row",
      )}
    >
      <Tooltip content="Regenerate section" side={side}>
        <Button variant="ghost" iconOnly aria-label="Regenerate section" onClick={onRegen} disabled={busy}>
          <RefreshCw {...ICON} />
        </Button>
      </Tooltip>
      <Tooltip content="Insert from library" side={side}>
        <Button variant="ghost" iconOnly aria-label="Insert from library" onClick={onLibrary}>
          <BookOpen {...ICON} />
        </Button>
      </Tooltip>
      <Tooltip content="Comment on section" side={side}>
        <Button variant="ghost" iconOnly aria-label="Comment on section" onClick={onComment}>
          <MessageSquare {...ICON} />
        </Button>
      </Tooltip>
    </div>
  );
}

function ParagraphBlock({
  p,
  n0,
  editing,
  onEdit,
  onDone,
  onText,
  onOpenSource,
  label,
  reqs,
}: {
  p: Paragraph;
  n0: number;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
  onText: (t: string) => void;
  onOpenSource: (reqId: string) => void;
  label: string;
  reqs: Record<string, SolReq>;
}) {
  const block = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={block}
      onClick={(e) => {
        // The source popover opens below the paragraph; on a short screen bring it into view.
        if ((e.target as HTMLElement).closest('button[aria-label^="Source"]')) {
          requestAnimationFrame(() => block.current?.querySelector('[role="dialog"]')?.scrollIntoView({ block: "nearest" }));
        }
      }}
      className="group relative -mx-3 rounded-r3 px-3 py-1.5 transition-colors duration-[120ms] hover:bg-surface-2 focus-within:bg-surface-2"
    >
      {editing ? (
        <div>
          <GrowTextarea value={p.text} onChange={onText} label={`Edit paragraph in ${label}`} onDone={onDone} />
          <div className="mt-2 flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={onDone}>
              Done
            </Button>
            <span className="type-caption text-text-3">Changes save as you type.</span>
          </div>
        </div>
      ) : (
        <>
          <p className="type-body pr-12 text-text-1">
            {p.text}
            {p.cites.map((c, k) => (
              <span key={k}>
                {" "}
                <Citation
                  className="static!"
                  source={{ n: n0 + k, section: c.section, page: c.page, quote: c.quote, document: c.document }}
                  onOpen={c.reqId && reqs[c.reqId] ? () => onOpenSource(c.reqId!) : undefined}
                />
              </span>
            ))}
          </p>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit paragraph in ${label}`}
            className={cn(
              "type-caption absolute right-2 top-2 inline-flex h-6 items-center gap-1 rounded-r2 px-1.5 text-text-2 hover:bg-surface hover:text-text-1",
              "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100",
              "[@media(hover:none)]:opacity-100",
            )}
          >
            <Pencil {...ICON_14} aria-hidden="true" />
            Edit
          </button>
        </>
      )}
    </div>
  );
}

function DraftEditor({
  deal,
  state,
  ctx,
  reqs,
  onDraft,
  onComments,
  onOpenSource,
}: {
  deal: Deal;
  state: WizardState;
  ctx: DraftContext;
  reqs: Record<string, SolReq>;
  onDraft: (d: Draft) => void;
  onComments: (c: Record<string, string[]>) => void;
  onOpenSource: (reqId: string) => void;
}) {
  const toast = useToast();
  const draft = state.draft as Draft;
  const nodes = useMemo(() => flattenOutline(state.outline), [state.outline]);
  const numbers = useMemo(() => {
    const map: Record<string, string> = {};
    state.outline.forEach((s, i) => {
      map[s.id] = `${i + 1}`;
      s.children.forEach((c, j) => (map[c.id] = `${i + 1}.${j + 1}`));
    });
    return map;
  }, [state.outline]);
  const nStart = useMemo(() => {
    const map: Record<string, number> = {};
    let n = 1;
    for (const node of nodes) for (const p of draft[node.id] ?? []) {
      map[p.id] = n;
      n += p.cites.length;
    }
    return map;
  }, [nodes, draft]);

  const [active, setActive] = useState(nodes[0]?.id ?? "");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"library" | "comment" | null>(null);
  const [comment, setComment] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const variants = useRef<Record<string, number>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const activeNode = nodes.find((n) => n.id === active) ?? nodes[0];
  const activeLabel = activeNode ? `${numbers[activeNode.id]} ${activeNode.title}` : "";

  function onScroll() {
    const box = scroller.current;
    if (!box) return;
    const top = box.getBoundingClientRect().top + 120;
    let current = nodes[0]?.id ?? "";
    for (const node of nodes) {
      const el = box.querySelector<HTMLElement>(`[data-node="${node.id}"]`);
      if (el && el.getBoundingClientRect().top <= top) current = node.id;
    }
    setActive((a) => (a === current ? a : current));
  }

  function jump(id: string) {
    setActive(id);
    scroller.current?.querySelector<HTMLElement>(`[data-node="${id}"]`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function setParas(id: string, paras: Paragraph[]) {
    onDraft({ ...draft, [id]: paras });
  }

  function regenerate() {
    if (!activeNode || busy) return;
    const node = activeNode;
    const label = activeLabel;
    setBusy(node.id);
    setEditing(null);
    timer.current = setTimeout(() => {
      variants.current[node.id] = (variants.current[node.id] ?? 0) + 1;
      onDraft({ ...draft, [node.id]: draftNode(node, ctx, variants.current[node.id]) });
      setBusy(null);
      toast({ message: `Regenerated ${label}` });
    }, 900);
  }

  function insertFromLibrary(itemId: string) {
    const item = LIBRARY_SUGGESTIONS.find((l) => l.id === itemId);
    if (!item || !activeNode) return;
    const p: Paragraph = {
      id: newId(),
      text: `${FIRM} draws on ${item.title.charAt(0).toLowerCase()}${item.title.slice(1)}. ${item.detail}.`,
      cites: [{ section: "Library", page: 1, quote: `${item.title}. ${item.detail}.`, document: item.title }],
    };
    setParas(activeNode.id, [...(draft[activeNode.id] ?? []), p]);
    setDialog(null);
    toast({ message: `Inserted ${item.title} into ${activeLabel}` });
  }

  function addComment() {
    const text = comment.trim();
    if (!text || !activeNode) return;
    onComments({ ...state.comments, [activeNode.id]: [...(state.comments[activeNode.id] ?? []), text] });
    setComment("");
  }

  const toolbar: Omit<Toolbar, "orientation"> = {
    onRegen: regenerate,
    onLibrary: () => setDialog("library"),
    onComment: () => setDialog("comment"),
    busy: busy !== null,
  };

  const selectedLibrary = LIBRARY_SUGGESTIONS.filter((l) => state.libraryIds.includes(l.id));

  function renderNode(node: OutlineNode, depth: 0 | 1) {
    const req = node.reqId ? reqs[node.reqId] : undefined;
    const paras = draft[node.id] ?? [];
    const num = numbers[node.id];
    const nComments = state.comments[node.id]?.length ?? 0;
    const label = `${num} ${node.title}`;
    const Heading = depth === 0 ? "h3" : "h4";
    return (
      <section
        key={node.id}
        data-node={node.id}
        aria-labelledby={`h-${node.id}`}
        aria-busy={busy === node.id || undefined}
        className={cn("scroll-mt-4", depth === 0 ? "" : "mt-6")}
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <Heading id={`h-${node.id}`} className={cn(depth === 0 ? "type-title-l" : "type-title-m", "text-heading")}>
            <span className="type-num mr-2 text-text-3">{num}</span>
            {node.title}
          </Heading>
          {nComments > 0 && (
            <button
              type="button"
              onClick={() => {
                setActive(node.id);
                setDialog("comment");
              }}
              className="type-caption inline-flex items-center gap-1 rounded-r1 px-1 text-accent hover:bg-accent-tint"
            >
              <MessageSquare {...ICON_14} aria-hidden="true" />
              {nComments} {nComments === 1 ? "comment" : "comments"}
            </button>
          )}
        </div>
        {req && (
          <p className="type-caption mt-0.5 text-text-3">
            Answers{" "}
            <button type="button" onClick={() => onOpenSource(req.id)} className="type-num-s text-accent hover:underline">
              {req.ref}, page {req.page}
            </button>
          </p>
        )}
        <div className="mt-2">
          {busy === node.id ? (
            <div className="flex flex-col gap-2 py-2" role="status">
              <span className="type-caption flex items-center gap-2 text-text-3">
                <Spinner /> Regenerating {label}
              </span>
              <div className="h-4 w-full animate-skeleton rounded-r1 bg-surface-2" />
              <div className="h-4 w-11/12 animate-skeleton rounded-r1 bg-surface-2" />
              <div className="h-4 w-2/3 animate-skeleton rounded-r1 bg-surface-2" />
            </div>
          ) : (
            paras.map((p) => (
              <ParagraphBlock
                key={p.id}
                p={p}
                n0={nStart[p.id] ?? 1}
                label={label}
                reqs={reqs}
                editing={editing === p.id}
                onEdit={() => {
                  setActive(node.id);
                  setEditing(p.id);
                }}
                onDone={() => setEditing(null)}
                onText={(t) => setParas(node.id, paras.map((x) => (x.id === p.id ? { ...x, text: t } : x)))}
                onOpenSource={onOpenSource}
              />
            ))
          )}
          {paras.length === 0 && busy !== node.id && <p className="type-body-s text-text-3">Nothing drafted here yet.</p>}
        </div>
      </section>
    );
  }

  return (
    <div className="flex h-full min-h-0 xl:gap-2 xl:py-3 xl:pl-6">
      <nav
        aria-label="Document outline"
        className="hidden w-64 shrink-0 overflow-y-auto rounded-r4 border border-border bg-surface px-3 py-4 shadow-card xl:block"
      >
        <p className="type-label px-2 pb-2 text-heading">Outline</p>
        <ol className="m-0 list-none p-0">
          {state.outline.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => jump(s.id)}
                aria-current={active === s.id ? "location" : undefined}
                className={cn(
                  "type-body-s flex w-full items-baseline gap-2 rounded-r2 px-2 py-1.5 text-left transition-colors duration-[120ms]",
                  active === s.id ? "bg-bg text-heading" : "text-text-1 hover:bg-bg",
                )}
              >
                <span className="type-num-s w-5 shrink-0 text-text-3">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{s.title}</span>
              </button>
              {s.children.length > 0 && (
                <ol className="m-0 ml-4 list-none border-l border-border p-0 pl-1">
                  {s.children.map((c, j) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => jump(c.id)}
                        aria-current={active === c.id ? "location" : undefined}
                        className={cn(
                          "type-body-s flex w-full items-baseline gap-2 rounded-r2 px-2 py-1 text-left transition-colors duration-[120ms]",
                          active === c.id ? "bg-bg text-heading" : "text-text-2 hover:bg-bg hover:text-text-1",
                        )}
                      >
                        <span className="type-num-s w-7 shrink-0 text-text-3">{`${i + 1}.${j + 1}`}</span>
                        <span className="min-w-0 flex-1 truncate">{c.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="relative min-w-0 flex-1">
        <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto px-3 py-4 md:px-6 md:py-6 md:pr-24">
          {/* Phones and tablets: jump control and an inline toolbar replace the sidebar and floating bar. */}
          <div className="mx-auto mb-3 flex max-w-[780px] items-center gap-2 xl:hidden">
            <Select
              aria-label="Jump to section"
              size="sm"
              value={active}
              onChange={jump}
              options={nodes.map((n) => ({ value: n.id, label: `${numbers[n.id]} ${n.title}` }))}
            />
            <div className="md:hidden">
              <DraftToolbar orientation="horizontal" {...toolbar} />
            </div>
          </div>

          <article className="mx-auto max-w-[780px] rounded-r4 border border-border bg-surface px-5 py-8 shadow-card md:px-8 md:py-10 xl:px-12 xl:py-12">
            <div className="h-0.5 w-full bg-heading" aria-hidden="true" />
            <header className="mb-10 mt-8">
              <h2 id="wizard-heading" tabIndex={-1} className="type-display-m md:type-display-l text-heading outline-none">
                {deal.title}
              </h2>
              <p className="type-body mt-3 text-text-2">Proposal for {deal.agency}</p>
              <p className="type-body-s mt-0.5 text-text-3">
                Submitted by {FIRM} · Solicitation <span className="font-mono">{deal.solicitation}</span> · Due {formatDate(deal.due)}
              </p>
            </header>
            {state.outline.map((s) => (
              <div key={s.id} className="mt-10 first:mt-0">
                {renderNode(s, 0)}
                {s.children.map((c) => renderNode(c, 1))}
              </div>
            ))}
          </article>
        </div>
        <div className="absolute right-4 top-6 hidden md:block">
          <DraftToolbar orientation="vertical" {...toolbar} />
        </div>
      </div>

      <Dialog
        open={dialog === "library"}
        onClose={() => setDialog(null)}
        title="Insert from library"
        description={`Adds a paragraph with a source to the end of ${activeLabel}.`}
        footer={
          <Button variant="secondary" onClick={() => setDialog(null)}>
            Cancel
          </Button>
        }
      >
        {selectedLibrary.length === 0 ? (
          <p className="type-body text-text-2">No library items are selected. Go back to Context and check the items you want to cite.</p>
        ) : (
          <ul className="divide-y divide-border">
            {selectedLibrary.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="type-body-s truncate text-text-1">{item.title}</p>
                  <p className="type-caption text-text-3">
                    {item.kind} · {item.detail}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => insertFromLibrary(item.id)}>
                  Insert
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Dialog>

      <Dialog
        open={dialog === "comment"}
        onClose={() => setDialog(null)}
        title={`Comment on ${activeLabel}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(null)}>
              Close
            </Button>
            <Button variant="primary" onClick={addComment} disabled={!comment.trim()}>
              Add comment
            </Button>
          </>
        }
      >
        {(state.comments[active] ?? []).length > 0 && (
          <ul className="mb-3 flex flex-col gap-2">
            {(state.comments[active] ?? []).map((c, i) => (
              <li key={i} className="type-body-s rounded-r3 bg-surface-2 px-3 py-2 text-text-1">
                {c}
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="draft-comment" className="sr-only-ui">
          Comment
        </label>
        <Textarea
          id="draft-comment"
          data-autofocus
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Leave a note for the team"
        />
      </Dialog>
    </div>
  );
}

export function DraftStep({
  state,
  deal,
  ctx,
  reqs,
  onDraft,
  onComments,
  onOpenSource,
}: {
  state: WizardState;
  deal: Deal;
  ctx: DraftContext;
  reqs: Record<string, SolReq>;
  onDraft: (d: Draft) => void;
  onComments: (c: Record<string, string[]>) => void;
  onOpenSource: (reqId: string) => void;
}) {
  if (!state.draft) return <div className="h-full overflow-y-auto"><Generating ctx={ctx} state={state} onDone={onDraft} /></div>;
  return <DraftEditor deal={deal} state={state} ctx={ctx} reqs={reqs} onDraft={onDraft} onComments={onComments} onOpenSource={onOpenSource} />;
}
