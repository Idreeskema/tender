"use client";

import { Download, ExternalLink } from "lucide-react";
import type { Deal } from "@/components/pipeline/data";
import { Button, ButtonLink, Checkbox, ICON, RadioGroup, useToast } from "@/components/ui";
import { addressedCount, draftWordCount, FIRM, flattenOutline, solicitationFile, workspaceFor, type SolReq } from "./data";
import type { ExportFormat, WizardState } from "./state";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <dt className="type-caption text-text-3">{label}</dt>
      <dd className="type-num-l text-heading">{value}</dd>
      {sub && <dd className="type-caption text-text-3">{sub}</dd>}
    </div>
  );
}

export function ExportStep({
  state,
  deal,
  reqs,
  onChange,
  onLeave,
}: {
  state: WizardState;
  deal: Deal;
  reqs: SolReq[];
  onChange: (patch: Partial<WizardState>) => void;
  /** Clears saved wizard state before navigating to the workspace. */
  onLeave: () => void;
}) {
  const toast = useToast();
  const sections = state.outline.length;
  const subs = flattenOutline(state.outline).length - sections;
  const words = draftWordCount(state.draft, state.outline);
  const met = addressedCount(state.outline, reqs);
  const pages = Math.max(1, Math.round(words / 500));
  const ext = state.exportFormat === "docx" ? "docx" : "pdf";
  const fileName = `${solicitationFile(deal).name.replace(/_Solicitation\.pdf$/, "")}_${FIRM.replace(/\s+/g, "")}_Proposal.${ext}`;

  return (
    <div>
      <h2 id="wizard-heading" tabIndex={-1} className="type-title-l text-heading outline-none">
        Export
      </h2>
      <p className="type-body-s mt-1 text-text-3">
        Check the totals, choose a format, and download. Or keep working in the proposal workspace, where you can review
        compliance and invite reviewers.
      </p>

      <section aria-label="Summary" className="mt-6 rounded-r4 border border-border bg-surface p-5 shadow-card">
        <h3 className="type-title-m text-heading">{deal.title}</h3>
        <p className="type-body-s mt-0.5 text-text-3">
          {deal.agency} · <span className="font-mono">{deal.solicitation}</span>
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
          <Stat label="Sections" value={`${sections}`} sub={`${subs} subsections`} />
          <Stat label="Words" value={words.toLocaleString("en-US")} sub={`About ${pages} ${pages === 1 ? "page" : "pages"}`} />
          <Stat label="Requirements met" value={`${met} of ${reqs.length}`} sub={met === reqs.length ? "Every requirement has an answer" : `${reqs.length - met} have no section`} />
        </dl>
      </section>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-5 shadow-card">
        <RadioGroup
          legend="Format"
          name="export-format"
          value={state.exportFormat}
          onChange={(v) => onChange({ exportFormat: v as ExportFormat })}
          orientation="horizontal"
          options={[
            { value: "docx", label: "Word (.docx)", description: "Editable, keeps styles" },
            { value: "pdf", label: "PDF (.pdf)", description: "Fixed layout for submission" },
          ]}
        />
        <fieldset className="mt-5 m-0 border-0 p-0">
          <legend className="type-label mb-2 p-0 text-text-1">Include</legend>
          <div className="flex flex-col gap-2">
            <Checkbox label="Table of contents" checked={state.include.toc} onChange={(e) => onChange({ include: { ...state.include, toc: e.target.checked } })} />
            <Checkbox
              label="Compliance matrix"
              description="Each requirement, its clause, and where the proposal answers it"
              checked={state.include.matrix}
              onChange={(e) => onChange({ include: { ...state.include, matrix: e.target.checked } })}
            />
            <Checkbox label="Cover sheet" checked={state.include.cover} onChange={(e) => onChange({ include: { ...state.include, cover: e.target.checked } })} />
          </div>
        </fieldset>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          size="lg"
          leftIcon={<Download {...ICON} aria-hidden="true" />}
          onClick={() => toast({ message: "Mock only: no file was created.", duration: 6000 })}
        >
          Download
        </Button>
        <ButtonLink
          href={`/proposals/${workspaceFor(deal)}`}
          variant="secondary"
          size="lg"
          leftIcon={<ExternalLink {...ICON} aria-hidden="true" />}
          onClick={onLeave}
        >
          Open in workspace
        </ButtonLink>
      </div>
      <p className="type-caption mt-3 text-text-3">
        File name: <span className="font-mono">{fileName}</span>
      </p>
    </div>
  );
}
