import { WINDOW_MONTHS, type PreBid } from "./data";

/** Estimated RFP window: light band is the 80% interval, strong band the middle half. 12 months from Dec 2026. */
export function RangeBar({ project, showAxis = false }: { project: PreBid; showAxis?: boolean }) {
  const { p10, p25, p75, p90 } = project.window;
  const span = 12;
  const pct = (v: number) => `${(v / span) * 100}%`;
  return (
    <div>
      <div
        className="relative h-2.5 overflow-hidden rounded-full bg-meter-track"
        role="img"
        aria-label={`Estimate: RFP expected ${project.windowLabel}. 80 percent interval from month ${p10} to ${p90}; middle half from ${p25} to ${p75}.`}
      >
        <span className="absolute inset-y-0 block rounded-full bg-meter-weak" style={{ left: pct(p10), width: pct(p90 - p10) }} />
        <span className="absolute inset-y-0 block rounded-full bg-accent-solid" style={{ left: pct(p25), width: pct(p75 - p25) }} />
      </div>
      {showAxis ? (
        <div className="relative mt-1 h-4">
          {WINDOW_MONTHS.map((m, i) =>
            i % 2 === 0 && i <= span ? (
              <span key={i} className={`type-num-s absolute text-text-3 ${i === 0 ? "" : i === span ? "-translate-x-full" : "-translate-x-1/2"}`}
                style={{ left: pct(i) }}>
                {m}
              </span>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}
