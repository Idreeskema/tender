"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button, ICON_14, Spinner } from "@/components/ui";
import type { ProposalContent } from "@/components/proposal/data";
import { seeded, stagesFor, type Evaluator } from "./model";

const STAGE_COUNT = 5;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, []);
  return reduced;
}

export function RunView({
  proposalId,
  content,
  evaluators,
  onDone,
  onCancel,
}: {
  proposalId: string;
  content: ProposalContent;
  evaluators: Evaluator[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState<number[]>(() => evaluators.map(() => 0));
  const [live, setLive] = useState(`Simulation started with ${evaluators.length} ${evaluators.length === 1 ? "evaluator" : "evaluators"}.`);
  const ref = useRef(progress);
  const announced = useRef(new Set<string>());
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });

  const stages = useMemo(() => evaluators.map((e) => stagesFor(e, content)), [evaluators, content]);
  const speeds = useMemo(() => evaluators.map((e) => 2.2 + seeded(`${proposalId}:${e.id}:speed`) * 1.8), [evaluators, proposalId]);

  useEffect(() => {
    const tick = reduced ? 450 : 120;
    const id = setInterval(() => {
      const next = ref.current.map((p, i) => {
        if (p >= 100) return 100;
        // Reduced motion: no smooth fill, only whole-stage steps.
        return Math.min(100, reduced ? p + 20 : p + speeds[i]);
      });
      ref.current = next;
      setProgress(next);
      next.forEach((p, i) => {
        if (p >= 100 && !announced.current.has(evaluators[i].id)) {
          announced.current.add(evaluators[i].id);
          setLive(`${evaluators[i].name} finished.`);
        }
      });
      if (next.every((p) => p >= 100)) {
        clearInterval(id);
        setLive("All evaluators finished. Opening results.");
        setTimeout(() => doneRef.current(), reduced ? 300 : 700);
      }
    }, tick);
    return () => clearInterval(id);
  }, [evaluators, speeds, reduced]);

  const finished = progress.filter((p) => p >= 100).length;

  return (
    <div>
      <h2 tabIndex={-1} data-step-heading className="type-title-l text-heading outline-none">
        Simulating your evaluation
      </h2>
      <p className="type-body mt-2 text-text-2">
        {evaluators.length === 1 ? "One evaluator is" : `${evaluators.length} evaluators are`} reading the solicitation and your draft in parallel.
        This takes a few seconds. <span className="type-num">{finished}</span> of <span className="type-num">{evaluators.length}</span> finished.
      </p>

      <ul className="mt-5 flex flex-col gap-3">
        {evaluators.map((e, i) => {
          const p = Math.min(100, Math.round(progress[i]));
          const done = p >= 100;
          const stage = Math.min(STAGE_COUNT - 1, Math.floor(p / (100 / STAGE_COUNT)));
          return (
            <li key={e.id} className="rounded-r4 border border-border bg-surface p-4 shadow-card">
              <div className="flex items-center justify-between gap-3">
                <p className="type-label text-heading">{e.name}</p>
                <span className="type-num-s tabular text-text-3">{p}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${e.name} progress`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={p}
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-meter-track"
              >
                <div className="h-full rounded-full bg-accent-solid" style={{ width: `${p}%` }} />
              </div>
              <p className="type-body-s mt-2 flex items-center gap-2 text-text-2">
                {done ? (
                  <>
                    <Check {...ICON_14} className="text-success" aria-hidden />
                    Done
                  </>
                ) : (
                  <>
                    <Spinner size={14} className="text-text-3" />
                    {stages[i][stage]}
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <p className="type-caption text-text-3">Nothing is sent anywhere. Scores are generated in your browser.</p>
      </div>

      <div role="status" aria-live="polite" className="sr-only-ui">
        {live}
      </div>
    </div>
  );
}
