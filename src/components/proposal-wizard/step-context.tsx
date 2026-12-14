"use client";

import { Check } from "lucide-react";
import { Checkbox, ICON_14, StatusChip, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import { LIBRARY_SUGGESTIONS, WIN_THEMES } from "./data";
import type { WizardState } from "./state";
import { UploadZone } from "./upload-zone";

export function ContextStep({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
}) {
  function toggleLibrary(id: string) {
    onChange({
      libraryIds: state.libraryIds.includes(id) ? state.libraryIds.filter((x) => x !== id) : [...state.libraryIds, id],
    });
  }
  function toggleTheme(t: string) {
    onChange({ themes: state.themes.includes(t) ? state.themes.filter((x) => x !== t) : [...state.themes, t] });
  }

  return (
    <div>
      <h2 id="wizard-heading" tabIndex={-1} className="type-title-l text-heading outline-none">
        Provide context
      </h2>
      <p className="type-body-s mt-1 text-text-3">
        Give the draft something real to work from. Tender cites these sources next to the text it writes, so you can check
        them. Pick at least one.
      </p>

      <section className="mt-6 rounded-r4 border border-border bg-surface p-4 shadow-card md:p-5" aria-labelledby="past-props">
        <h3 id="past-props" className="type-label text-text-1">
          Past proposals
        </h3>
        <p className="type-caption mt-0.5 mb-3 text-text-3">
          Your own winning or well-scored proposals. Tender reuses their structure and the facts in them.
        </p>
        <UploadZone files={state.pastFiles} onChange={(pastFiles) => onChange({ pastFiles })} />
      </section>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-4 shadow-card md:p-5" aria-labelledby="lib-sugg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id="lib-sugg" className="type-label text-text-1">
              From your library
            </h3>
            <p className="type-caption mt-0.5 text-text-3">Items that match this solicitation. Checked items can be cited in the draft.</p>
          </div>
          <span className="type-caption shrink-0 text-text-3">
            <span className="type-num-s text-text-2">{state.libraryIds.length}</span> of {LIBRARY_SUGGESTIONS.length} selected
          </span>
        </div>
        <ul className="mt-3 divide-y divide-border">
          {LIBRARY_SUGGESTIONS.map((item) => (
            <li key={item.id} className="py-2.5">
              <div className="flex items-start gap-2">
                <Checkbox
                  className="min-w-0 flex-1"
                  checked={state.libraryIds.includes(item.id)}
                  onChange={() => toggleLibrary(item.id)}
                  label={item.title}
                  description={
                    <span>
                      {item.kind} · {item.detail}
                    </span>
                  }
                />
                {item.suggested && <StatusChip tone="accent">Suggested</StatusChip>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-4 shadow-card md:p-5">
        <label htmlFor="ctx-notes" className="type-label block text-text-1">
          Anything the AI should know
        </label>
        <p id="ctx-notes-help" className="type-caption mt-0.5 mb-2 text-text-3">
          Teaming partners, pricing posture, facts the solicitation does not state, things to avoid saying.
        </p>
        <Textarea
          id="ctx-notes"
          aria-describedby="ctx-notes-help"
          rows={5}
          value={state.context}
          onChange={(e) => onChange({ context: e.target.value })}
          placeholder="Example: We are teaming with a certified SDVOSB for 40 percent of the work. Do not promise weekend shifts."
        />
      </section>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-4 shadow-card md:p-5" aria-labelledby="themes">
        <h3 id="themes" className="type-label text-text-1">
          Win themes
        </h3>
        <p className="type-caption mt-0.5 mb-3 text-text-3">Choose the points you want every section to come back to.</p>
        <div role="group" aria-labelledby="themes" className="flex flex-wrap gap-2">
          {WIN_THEMES.map((t) => {
            const on = state.themes.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => toggleTheme(t)}
                className={cn(
                  "inline-flex h-8 items-center gap-1 rounded-full border px-3.5 type-label transition-colors duration-[150ms]",
                  on ? "border-accent-button bg-accent-button text-white" : "border-border-strong bg-surface text-text-1 hover:bg-bg",
                )}
              >
                {on && <Check {...ICON_14} aria-hidden="true" />}
                {t}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
