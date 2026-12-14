"use client";

import { useId, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Opportunity, SourceCitation } from "@/lib/mock-data";
import {
  Checkbox as UiCheckbox,
  ICON_12,
  useOutsideClick,
  ScoreMeter as UiScoreMeter,
  SetAsideTag as UiSetAsideTag,
  StatusChip as UiStatusChip,
  type ChipTone,
  type StatusName,
} from "@/components/ui";

/** Thin adapters over the shared primitives so feed and detail code stay terse. */

const KNOWN: StatusName[] = ["Watching", "Bidding", "Open", "No-bid", "Submitted", "Won", "Lost", "Met", "Partial", "Gap", "Unreviewed"];

export function StatusChip({ children, tone }: { children: string; tone?: ChipTone }) {
  if (tone) return <UiStatusChip tone={tone}>{children}</UiStatusChip>;
  if ((KNOWN as string[]).includes(children)) return <UiStatusChip status={children as StatusName} />;
  return <UiStatusChip tone="neutral">{children}</UiStatusChip>;
}

export function SetAsideTag({ code }: { code: string | null }) {
  if (!code) return <span className="type-caption text-text-3">None</span>;
  return <UiSetAsideTag>{code}</UiSetAsideTag>;
}

export function ScoreMeter({ score, className }: { score: number; className?: string }) {
  return <UiScoreMeter score={score} className={className} />;
}

export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (next: boolean) => void;
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex", className)} onClick={(e) => e.stopPropagation()}>
      <UiCheckbox checked={checked} indeterminate={indeterminate} aria-label={label} onChange={(e) => onChange(e.target.checked)} />
    </span>
  );
}

export function Cite({ n, sources, onOpen }: { n: number; sources: SourceCitation[]; onOpen?: (n: number) => void }) {
  const s = sources.find((x) => x.n === n);
  if (!s) return <span className="type-num-s text-text-3">[{n}]</span>;
  return <Citation source={s} onOpen={onOpen ? () => onOpen(n) : undefined} />;
}

/**
 * Local copy of the shared Citation marker. The shared one closes on button blur, so tabbing into its
 * "Open in document" button unmounts the popover and drops focus to <body> (which also escapes a drawer
 * focus trap). This version stays open while focus is anywhere inside the marker or its popover.
 */
function Citation({ source, onOpen }: { source: SourceCitation; onOpen?: () => void }) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const open = hover || pinned || focused;
  useOutsideClick(wrap, () => setPinned(false), pinned);
  const quote = source.quote.length > 280 ? `${source.quote.slice(0, 277)}...` : source.quote;
  const where = `${source.section}, page ${source.page}`;
  return (
    <span
      ref={wrap}
      className="relative inline-block align-baseline"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setHover(false);
          setPinned(false);
          setFocused(false);
        }
      }}
    >
      <button
        type="button"
        aria-label={`Source ${source.n}, ${where}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setPinned((p) => !p)}
        className="type-num-s inline-flex h-4 min-w-4 items-center justify-center rounded-r1 px-[2px] text-accent hover:bg-accent-tint"
      >
        [{source.n}]
      </button>
      {open && (
        <span
          id={id}
          role="dialog"
          aria-label={`Source ${source.n}`}
          className="absolute left-1/2 top-full z-popover mt-1 block w-72 -translate-x-1/2 rounded-r3 bg-surface p-3 text-left shadow-l1 animate-popover-in"
        >
          <span className="type-body-s block text-text-1">&ldquo;{quote}&rdquo;</span>
          <span className="type-caption mt-2 block text-text-3">{where}</span>
          {source.document && <span className="type-caption block text-text-3">{source.document}</span>}
          {onOpen && (
            <span className="mt-2 block">
              <button type="button" onClick={onOpen} className="type-caption inline-flex items-center gap-1 font-semibold text-accent hover:text-accent-hover hover:underline">
                Open in document <ExternalLink {...ICON_12} aria-hidden="true" />
              </button>
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export function SummaryProse({ o, onOpen, className }: { o: Opportunity; onOpen?: (n: number) => void; className?: string }) {
  return (
    <p className={className}>
      {o.summary.map((s, i) => (
        <span key={i}>
          {s.text}
          {s.cites?.map((n) => (
            <Cite key={n} n={n} sources={o.sources} onOpen={onOpen} />
          ))}{" "}
        </span>
      ))}
    </p>
  );
}
