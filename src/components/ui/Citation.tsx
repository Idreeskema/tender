"use client";

import { useId, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_12 } from "./icons";
import { useOutsideClick } from "./use-layer";

export interface CitationSource {
  n: number;
  /** "Sec. L.4.2" */
  section: string;
  page: number;
  /** Quoted passage; truncated to 280 characters. */
  quote: string;
  document?: string;
}

export interface CitationProps {
  source: CitationSource;
  /** Link target for "Open in document". If omitted and no onOpen, the link is not shown. */
  href?: string;
  onOpen?: (source: CitationSource) => void;
  className?: string;
}

/** Inline [n] marker. Hover, focus, or click opens an L1 popover with the quoted passage. Esc closes. */
export function Citation({ source, href, onOpen, className }: CitationProps) {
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
      className={cn("relative inline-block align-baseline", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node | null)) setFocused(false);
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
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          // Keep the popover open while focus moves into it (e.g. the "Open in document" button).
          if (!wrap.current?.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
        className="type-num-s inline-flex h-4 min-w-4 items-center justify-center rounded-r1 px-[2px] text-accent hover:bg-accent-tint"
      >
        [{source.n}]
      </button>
      {open && (
        <span
          id={id}
          role="dialog"
          aria-label={`Source ${source.n}`}
          className="absolute left-1/2 top-full z-popover mt-1 block w-72 -translate-x-1/2 rounded-r4 bg-surface p-3 text-left shadow-l1 animate-popover-in"
        >
          <span className="type-body-s block text-text-1">&ldquo;{quote}&rdquo;</span>
          <span className="type-caption mt-2 block text-text-3">{where}</span>
          {source.document && <span className="type-caption block text-text-3">{source.document}</span>}
          {(href || onOpen) && (
            <span className="mt-2 block">
              {href ? (
                <a href={href} className="type-caption inline-flex items-center gap-1 text-accent underline underline-offset-2">
                  Open in document <ExternalLink {...ICON_12} aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpen?.(source)}
                  className="type-caption inline-flex items-center gap-1 text-accent underline underline-offset-2"
                >
                  Open in document <ExternalLink {...ICON_12} aria-hidden="true" />
                </button>
              )}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
