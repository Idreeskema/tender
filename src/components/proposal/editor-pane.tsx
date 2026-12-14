"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { FilePenLine, Square } from "lucide-react";
import { Button, ICON_12, ICON_14, StatusChip } from "@/components/ui";
import { SoftTabs } from "@/components/pipeline/soft-tabs";
import { WORDS_PER_PAGE, type SectionDef, type SectionId } from "./data";
import { countPlaceholders, wordCount } from "./status";

const TOKEN = /(\[NEEDS INPUT[^\]]*\]|\[Req [^\]]+\])/g;

function Backdrop({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[NEEDS INPUT") ? (
          <mark key={i} className="rounded-r1 bg-chip-warning-bg text-chip-warning-fg [box-decoration-break:clone]">{p}</mark>
        ) : p.startsWith("[Req ") ? (
          <span key={i} title="Linked RFP requirement" className="text-accent underline decoration-border-strong underline-offset-2">{p}</span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
      {"\n "}
    </>
  );
}

export function EditorPane({
  sections,
  texts,
  active,
  onActive,
  onChange,
  streaming,
  onDraft,
  onStop,
  reviewed,
  draftSources,
  textareaRef,
}: {
  sections: SectionDef[];
  texts: Record<SectionId, string>;
  active: SectionId;
  onActive: (id: SectionId) => void;
  onChange: (id: SectionId, text: string) => void;
  streaming: boolean;
  onDraft: () => void;
  onStop: () => void;
  reviewed: Record<SectionId, boolean>;
  draftSources: string;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const sec = sections.find((s) => s.id === active)!;
  const text = texts[active];
  const taRef = textareaRef;
  const open = countPlaceholders(text);
  const words = wordCount(text);

  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${ta.scrollHeight}px`;
  }, [text, active, taRef]);

  // Follow the stream so the newest text stays visible.
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (streaming) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [text, streaming]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-4 pt-4">
      <SoftTabs
        wrap
        aria-label="Proposal sections"
        idBase="sec"
        value={active}
        onChange={(id) => onActive(id as SectionId)}
        tabs={sections.map((s) => {
          const ph = countPlaceholders(texts[s.id]);
          return {
            id: s.id,
            label: (
              <span className="relative inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="type-num-s text-text-3 max-xl:hidden">{s.cite}</span>
                {s.title}
                {ph > 0 && (
                  <span className="type-num-s inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-chip-warning-bg px-1 font-semibold text-chip-warning-fg">
                    {ph}
                    <span className="sr-only-ui"> open input items</span>
                  </span>
                )}
                {reviewed[s.id] && ph === 0 && <span className="sr-only-ui">, reviewed</span>}
              </span>
            ),
          };
        })}
      />
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pt-3 pb-1">
        <div className="flex min-w-0 items-center gap-3">
          {streaming ? (
            <Button variant="secondary" size="sm" onClick={onStop} leftIcon={<Square {...ICON_12} aria-hidden />}>
              Stop drafting
            </Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={onDraft} leftIcon={<FilePenLine {...ICON_14} aria-hidden />}>
              Draft with AI
            </Button>
          )}
          <span className="type-caption hidden min-w-0 text-text-3 2xl:inline">
            {streaming ? `Drafting from ${draftSources}` : "Adds a draft at the end. You review before export."}
          </span>
        </div>
        <p className="type-caption text-text-3">
          <span className="type-num-s text-text-2">{words}</span> of <span className="type-num-s">{sec.target}</span> words
          {" · "}
          <span className="type-num-s text-text-2">{(words / WORDS_PER_PAGE).toFixed(1)}</span> pages
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div id={`sec-panel-${active}`} role="tabpanel" aria-labelledby={`sec-tab-${active}`} className="mx-auto max-w-[720px] px-5 py-6 md:px-8 md:py-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-display-m text-heading">{sec.cite}. {sec.title}</h2>
            {open > 0 ? <StatusChip tone="warning">{open} to fill in</StatusChip> : <StatusChip tone="success">No open inputs</StatusChip>}
          </div>
          {streaming && <p className="type-caption mb-3 text-text-3 2xl:hidden">Drafting from {draftSources}</p>}
          {/* Backdrop and textarea share the same type role so the caret lines up with the highlighted text.
              16px on phones keeps iOS from zooming on focus. */}
          <div className="type-body relative text-text-1 max-md:text-base">
            <div aria-hidden className="pointer-events-none break-words whitespace-pre-wrap">
              <Backdrop text={text} />
            </div>
            <label htmlFor="editor" className="sr-only-ui">{sec.title} draft</label>
            <textarea
              id="editor"
              ref={taRef}
              value={text}
              spellCheck
              readOnly={streaming}
              onChange={(e) => onChange(active, e.target.value)}
              className="type-body absolute inset-0 h-full w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-transparent caret-text-1 outline-offset-8 selection:bg-accent/25 max-md:text-base"
            />
          </div>
          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}
