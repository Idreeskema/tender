"use client";

import { useEffect, useRef } from "react";

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The one orchestrated landing moment, part 1: a bar fill that grows over 600ms.
 * Server HTML is the empty track with the number printed beside it; static when reduced motion.
 */
export function BarFill({ percent, color, className = "" }: { percent: number; color: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const final = `scaleX(${percent / 100})`;
    if (prefersReduced()) {
      el.style.transform = final;
      return;
    }
    el.style.transition = "transform 600ms cubic-bezier(0.2, 0, 0, 1)";
    const id = requestAnimationFrame(() => requestAnimationFrame(() => (el.style.transform = final)));
    return () => cancelAnimationFrame(id);
  }, [percent]);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`h-full w-full origin-left ${className}`}
      style={{ backgroundColor: color, transform: "scaleX(0)" }}
    />
  );
}

/** Part 2: figures count up once. Server HTML carries the final text (no-JS and reduced motion keep it). */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) =>
    prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced()) return;
    const start = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    el.textContent = fmt(0);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = fmt(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, prefix, suffix]);
  return <span ref={ref}>{fmt(value)}</span>;
}
