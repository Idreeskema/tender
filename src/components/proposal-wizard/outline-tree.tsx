"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, CornerDownRight, Plus, Trash2 } from "lucide-react";
import { Button, ICON, ICON_14, StatusChip, useToast, type ChipTone } from "@/components/ui";
import { cn } from "@/lib/cn";
import { flattenOutline, newId, type OutlineNode, type SolReq } from "./data";

const KIND_TONE: Record<SolReq["kind"], ChipTone> = {
  Instruction: "neutral",
  Evaluation: "accent",
  Clause: "info",
  Certification: "outline",
};

function move<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function OutlineTree({
  outline,
  reqById,
  onChange,
  onPage,
  activeReq,
}: {
  outline: OutlineNode[];
  reqById: Record<string, SolReq>;
  onChange: (next: OutlineNode[]) => void;
  onPage: (reqId: string) => void;
  activeReq: string | null;
}) {
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  /** Where focus should land after the next render (a move or an add re-orders DOM nodes). */
  const pending = useRef<{ primary: string; fallback?: string } | null>(null);

  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const el = root.current?.querySelector<HTMLElement>(p.primary);
    if (el && !(el as HTMLButtonElement).disabled) el.focus();
    else if (p.fallback) root.current?.querySelector<HTMLElement>(p.fallback)?.focus();
  });

  function rename(id: string, title: string) {
    onChange(
      outline.map((s) =>
        s.id === id ? { ...s, title } : { ...s, children: s.children.map((c) => (c.id === id ? { ...c, title } : c)) },
      ),
    );
  }

  function moveNode(id: string, dir: -1 | 1) {
    const si = outline.findIndex((s) => s.id === id);
    pending.current = { primary: `[data-act="${dir < 0 ? "up" : "down"}:${id}"]`, fallback: `[data-act="${dir < 0 ? "down" : "up"}:${id}"]` };
    if (si >= 0) {
      const to = si + dir;
      if (to < 0 || to >= outline.length) return;
      onChange(move(outline, si, to));
      return;
    }
    onChange(
      outline.map((s) => {
        const ci = s.children.findIndex((c) => c.id === id);
        if (ci < 0) return s;
        const to = ci + dir;
        if (to < 0 || to >= s.children.length) return s;
        return { ...s, children: move(s.children, ci, to) };
      }),
    );
  }

  function remove(node: OutlineNode) {
    const prev = outline;
    const hasKids = node.children.length > 0;
    onChange(
      outline
        .filter((s) => s.id !== node.id)
        .map((s) => ({ ...s, children: s.children.filter((c) => c.id !== node.id) })),
    );
    toast({
      message: hasKids ? `Deleted ${node.title || "section"} and its subsections` : `Deleted ${node.title || "entry"}`,
      actionLabel: "Undo",
      onAction: () => onChange(prev),
    });
  }

  function addSection() {
    const n: OutlineNode = { id: newId(), title: "New section", reqId: null, children: [] };
    pending.current = { primary: `[data-title="${n.id}"]` };
    onChange([...outline, n]);
  }

  function addChild(sectionId: string) {
    const n: OutlineNode = { id: newId(), title: "New subsection", reqId: null, children: [] };
    pending.current = { primary: `[data-title="${n.id}"]` };
    onChange(outline.map((s) => (s.id === sectionId ? { ...s, children: [...s.children, n] } : s)));
  }

  // A render function, not a component: a nested component would remount (and drop input focus) on every keystroke.
  function renderRow(node: OutlineNode, depth: 0 | 1, index: number, count: number, num: string) {
    const req = node.reqId ? reqById[node.reqId] : undefined;
    const label = node.title || (depth === 0 ? "section" : "subsection");
    function onKey(e: KeyboardEvent<HTMLInputElement>) {
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        moveNode(node.id, e.key === "ArrowUp" ? -1 : 1);
        // Keep the caret in the title field after a keyboard move.
        pending.current = { primary: `[data-title="${node.id}"]` };
      }
    }
    return (
      <div
        className={cn(
          "group flex flex-wrap items-start gap-x-2 rounded-[16px] px-2 py-2 transition-colors duration-[120ms] hover:bg-bg focus-within:bg-bg",
          req && activeReq === req.id && "bg-accent-tint hover:bg-accent-tint focus-within:bg-accent-tint",
        )}
      >
        <span className="type-num-s w-8 shrink-0 pt-2.5 text-right text-text-3" aria-hidden="true">
          {num}
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <input
            data-title={node.id}
            value={node.title}
            onChange={(e) => rename(node.id, e.target.value)}
            onKeyDown={onKey}
            aria-label={`${depth === 0 ? "Section" : "Subsection"} ${num} title`}
            aria-invalid={node.title.trim() === "" || undefined}
            placeholder="Untitled"
            className={cn(
              "h-9 w-full rounded-r2 border border-transparent bg-transparent px-2 text-heading placeholder:text-danger",
              "hover:border-border-strong focus:border-focus-ring focus:bg-surface focus:shadow-glow focus:outline-none",
              "aria-[invalid=true]:border-danger",
              depth === 0 ? "type-title-m" : "type-label",
            )}
          />
          {req ? (
            <div className="mt-1 px-2">
              <p className="type-body-s line-clamp-3 border-l-2 border-border-strong pl-3 text-text-2">&ldquo;{req.quote}&rdquo;</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusChip tone={KIND_TONE[req.kind]}>{req.kind}</StatusChip>
                <button
                  type="button"
                  onClick={() => onPage(req.id)}
                  aria-label={`Show page ${req.page} of the solicitation, clause ${req.ref}`}
                  className="type-num-s inline-flex h-[22px] items-center rounded-r1 bg-chip-accent-bg px-1.5 font-semibold text-chip-accent-fg hover:bg-accent-tint hover:underline"
                >
                  p{req.page}
                </button>
                <span className="type-num-s text-text-3">{req.ref}</span>
              </div>
            </div>
          ) : (
            <p className="type-caption mt-1 px-2 text-text-3">Not tied to a solicitation requirement. Tender drafts it from your context.</p>
          )}
        </div>
        <div
          className={cn(
            "flex shrink-0 items-center gap-0.5 max-md:basis-full max-md:pl-10 max-md:pt-1",
            "md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100",
          )}
        >
          <Button variant="ghost" size="sm" iconOnly data-act={`up:${node.id}`} disabled={index === 0} aria-label={`Move ${label} up`} onClick={() => moveNode(node.id, -1)}>
            <ArrowUp {...ICON_14} />
          </Button>
          <Button variant="ghost" size="sm" iconOnly data-act={`down:${node.id}`} disabled={index === count - 1} aria-label={`Move ${label} down`} onClick={() => moveNode(node.id, 1)}>
            <ArrowDown {...ICON_14} />
          </Button>
          {depth === 0 && (
            <Button variant="ghost" size="sm" iconOnly aria-label={`Add a subsection under ${label}`} onClick={() => addChild(node.id)}>
              <CornerDownRight {...ICON_14} />
            </Button>
          )}
          <Button variant="ghost" size="sm" iconOnly aria-label={`Delete ${label}`} onClick={() => remove(node)}>
            <Trash2 {...ICON_14} />
          </Button>
        </div>
      </div>
    );
  }

  const subs = flattenOutline(outline).length - outline.length;

  return (
    <div ref={root} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2 md:px-3">
        {outline.length === 0 && (
          <p className="type-body-s px-3 py-6 text-text-3">The outline is empty. Add a section to start.</p>
        )}
        <ol className="m-0 list-none p-0" aria-label="Proposal outline">
          {outline.map((s, i) => (
            <li key={s.id} className="border-b border-border/60 py-1 last:border-0">
              {renderRow(s, 0, i, outline.length, `${i + 1}`)}
              {s.children.length > 0 && (
                <ol className="m-0 ml-6 list-none border-l border-border p-0 pl-1" aria-label={`Subsections of ${s.title}`}>
                  {s.children.map((c, j) => (
                    <li key={c.id}>
                      {renderRow(c, 1, j, s.children.length, `${i + 1}.${j + 1}`)}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 pt-2 pb-4">
        <Button variant="secondary" size="sm" leftIcon={<Plus {...ICON} aria-hidden="true" />} onClick={addSection}>
          Add section
        </Button>
        <p className="type-caption text-text-3">
          <span className="type-num-s text-text-2">{outline.length}</span> sections, <span className="type-num-s text-text-2">{subs}</span> subsections
        </p>
      </div>
    </div>
  );
}
