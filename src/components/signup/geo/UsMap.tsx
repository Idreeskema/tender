"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { stateName } from "../data";
import { MAP_H, MAP_W, STATE_GEO } from "./us-geo";
import styles from "./UsMap.module.css";

export type UsMapProps = {
  /** Accessible name for the whole map. */
  label: string;
  /** States painted with the selected stripe pattern. */
  selected: ReadonlySet<string>;
  /** Lightly tinted states (required locations in priority mode). */
  tinted?: ReadonlySet<string>;
  onToggle: (code: string) => void;
  /** Only these states are drawn and the view zooms to them. Omit for the whole country. */
  only?: readonly string[];
  /** Verb for the aria-label, e.g. "Require" or "Prioritize". */
  action?: string;
};

const ALL = Object.keys(STATE_GEO);

function viewFor(only: readonly string[] | undefined): [number, number, number, number] {
  if (!only || only.length === 0) return [0, 0, MAP_W, MAP_H];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const c of only) {
    const b = STATE_GEO[c]?.b; if (!b) continue;
    x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
  }
  let w = x1 - x0, h = y1 - y0;
  const minW = 140, minH = 100;
  if (w < minW) { x0 -= (minW - w) / 2; w = minW; }
  if (h < minH) { y0 -= (minH - h) / 2; h = minH; }
  const px = w * 0.1, py = h * 0.12;
  return [x0 - px, y0 - py, w + px * 2, h + py * 2];
}

/** Interactive US map. Every state is a focusable toggle; the search box is the non-visual alternative. */
export function UsMap({ label, selected, tinted, onToggle, only, action = "Select" }: UsMapProps) {
  const pid = `stripe-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const codes = only && only.length ? only : ALL;
  const zoomed = !!(only && only.length);
  const [vx, vy, vw, vh] = useMemo(() => viewFor(only), [only]);
  const [focus, setFocus] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const tip = hover ?? focus;
  const dc = STATE_GEO.DC;
  // Map units per screen pixel, so labels keep a readable size at any zoom or width.
  const svgRef = useRef<SVGSVGElement>(null);
  const [pw, setPw] = useState(700);
  useEffect(() => {
    const el = svgRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setPw(el.clientWidth || 700));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const k = 1 / Math.min(pw / vw, 460 / vh);
  const showDc = codes.includes("DC");

  return (
    <div className={styles.panel}>
      <div className={styles.scroll}>
      <svg ref={svgRef} className={`${styles.svg} ${zoomed ? "" : styles.wide}`} viewBox={`${vx} ${vy} ${vw} ${vh}`} role="group" aria-label={label}>
        <defs>
          <pattern id={pid} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--map-on)" />
            <rect width="3" height="7" fill="var(--map-on-2)" />
          </pattern>
        </defs>
        {codes.filter((c) => c !== "DC").map((c) => {
          const on = selected.has(c);
          return (
            <path
              key={c} d={STATE_GEO[c].d} className={styles.state}
              data-on={on} data-req={!on && !!tinted?.has(c)}
              style={on ? { fill: `url(#${pid})` } : undefined}
              role="button" tabIndex={0} aria-pressed={on}
              aria-label={`${action} ${stateName(c)}`}
              onClick={() => onToggle(c)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(c); } }}
              onFocus={() => setFocus(c)} onBlur={() => setFocus((f) => (f === c ? null : f))}
              onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover((h) => (h === c ? null : h))}
            />
          );
        })}
        {showDc ? (
          <path d={dc.d} className={`${styles.state} ${styles.stateInert}`} data-on={selected.has("DC")} data-req={!selected.has("DC") && !!tinted?.has("DC")}
            style={selected.has("DC") ? { fill: "var(--map-on)" } : undefined} aria-hidden />
        ) : null}
        {focus && focus !== "DC" && codes.includes(focus) ? <path d={STATE_GEO[focus].d} className={styles.ring} aria-hidden /> : null}
        {zoomed ? codes.filter((c) => c !== "DC" && STATE_GEO[c].n > 0).map((c) => {
          const g = STATE_GEO[c];
          if (g.b[2] - g.b[0] < 18) return null;
          return <text key={c} x={g.c[0]} y={g.c[1]} style={{ fontSize: 13 * k }} className={`${styles.code} ${selected.has(c) ? styles.codeOn : ""}`} aria-hidden>{c}</text>;
        }) : null}
        {showDc ? (() => {
          const bw = 40 * k, bh = 22 * k;
          const bx = dc.c[0] + 34 * k, by = dc.c[1] - bh / 2 - 2 * k;
          const on = selected.has("DC");
          return (
            <g>
              <line x1={dc.c[0]} y1={dc.c[1]} x2={bx} y2={by + bh / 2} className={styles.dcLine} />
              <g
                className={styles.dc} data-on={on} data-req={!on && !!tinted?.has("DC")}
                role="button" tabIndex={0} aria-pressed={on} aria-label={`${action} District of Columbia`}
                onClick={() => onToggle("DC")}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle("DC"); } }}
                onFocus={() => setFocus("DC")} onBlur={() => setFocus((f) => (f === "DC" ? null : f))}
                onMouseEnter={() => setHover("DC")} onMouseLeave={() => setHover((h) => (h === "DC" ? null : h))}
              >
                <rect x={bx} y={by} width={bw} height={bh} rx={bh / 2} className={styles.dcBox} />
                <text x={bx + bw / 2} y={by + bh / 2} textAnchor="middle" dominantBaseline="central" style={{ fontSize: 12 * k }} className={styles.dcText}>DC</text>
              </g>
            </g>
          );
        })() : null}
      </svg>
      </div>
      {tip ? <span className={styles.tip} aria-hidden>{stateName(tip)}</span> : null}
    </div>
  );
}
