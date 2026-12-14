"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Eye, Search } from "lucide-react";
import type { Deal } from "@/components/pipeline/data";
import { Button, Dialog, ICON, useOutsideClick } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatCurrencyCompact, formatDate } from "@/lib/format";
import { buildSolicitation, formatBytes, pursuits, solicitationFile } from "./data";
import { SolicitationDocument } from "./solicitation-document";
import type { WizardState } from "./state";
import { FileRow, UploadZone } from "./upload-zone";

function PursuitCombobox({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const uid = useId();
  const all = useMemo(() => pursuits(), []);
  const selected = all.find((d) => d.id === value);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useOutsideClick(wrap, () => setOpen(false), open);

  const q = query.trim().toLowerCase();
  const options = q
    ? all.filter((d) => `${d.title} ${d.agency} ${d.solicitation}`.toLowerCase().includes(q))
    : all;
  const safeActive = Math.min(active, Math.max(options.length - 1, 0));

  function choose(d: Deal | undefined) {
    if (!d) return;
    onChange(d.id);
    setOpen(false);
    setQuery("");
  }

  function move(delta: number) {
    if (options.length === 0) return;
    const i = (safeActive + delta + options.length) % options.length;
    setActive(i);
    queueMicrotask(() => list.current?.children[i]?.scrollIntoView({ block: "nearest" }));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      else move(-1);
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      choose(options[safeActive]);
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      setOpen(false);
      setQuery("");
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrap} className="relative">
      <Search
        {...ICON}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-2"
        aria-hidden="true"
      />
      <input
        id="sol-combobox"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && options.length ? `${uid}-opt-${safeActive}` : undefined}
        autoComplete="off"
        placeholder="Search title, agency, or number"
        value={open ? query : (selected?.title ?? "")}
        onFocus={() => {
          setQuery("");
          setOpen(true);
        }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        className={cn(
          "h-[50px] w-full rounded-full border border-border-strong bg-surface pl-11 pr-11 type-body text-text-1",
          "transition-[border-color,box-shadow] duration-[120ms] hover:border-text-3 focus:border-focus-ring focus:shadow-glow focus:outline-none",
        )}
      />
      <ChevronDown
        {...ICON}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-2"
        aria-hidden="true"
      />
      {open && (
        <ul
          ref={list}
          id={`${uid}-list`}
          role="listbox"
          aria-label="Pursuits"
          className="absolute left-0 top-full z-popover mt-1 max-h-80 w-full overflow-auto rounded-r3 bg-surface py-1 shadow-l1 animate-popover-in"
        >
          {options.length === 0 && <li className="type-body-s px-3 py-3 text-text-3">No pursuit matches {query}.</li>}
          {options.map((d, i) => {
            const isSel = d.id === value;
            return (
              <li
                key={d.id}
                id={`${uid}-opt-${i}`}
                role="option"
                aria-selected={isSel}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setActive(i)}
                onClick={() => choose(d)}
                className={cn(
                  "flex cursor-pointer items-start gap-2 px-3 py-2",
                  isSel && "bg-accent-tint",
                  i === safeActive && !isSel && "bg-surface-2",
                )}
              >
                <span className="mt-0.5 flex w-4 shrink-0 justify-center text-accent">{isSel && <Check {...ICON} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="type-body-s block truncate text-text-1">{d.title}</span>
                  <span className="type-caption block truncate text-text-3">
                    {d.agency} · <span className="font-mono">{d.solicitation}</span> · due {formatDate(d.due)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function SolicitationStep({
  state,
  deal,
  onSolicitation,
  onSupportFiles,
}: {
  state: WizardState;
  deal: Deal | undefined;
  onSolicitation: (id: string) => void;
  onSupportFiles: (f: WizardState["supportFiles"]) => void;
}) {
  const [preview, setPreview] = useState(false);
  const file = deal ? solicitationFile(deal) : null;
  const sol = useMemo(() => (deal ? buildSolicitation(deal) : null), [deal]);

  return (
    <div>
      <h2 id="wizard-heading" tabIndex={-1} className="type-title-l text-heading outline-none">
        Approve documents
      </h2>
      <p className="type-body-s mt-1 text-text-3">
        Pick the pursuit you are writing for and check that Tender has the complete solicitation. You can add amendments and
        attachments from the buyer.
      </p>

      <div className="mt-6 rounded-r4 border border-border bg-surface p-5 shadow-card md:p-6">
        <label htmlFor="sol-combobox" className="type-label mb-1.5 block text-text-1">
          Solicitation
        </label>
        <PursuitCombobox value={state.solicitationId} onChange={onSolicitation} />
        <p className="type-caption mt-1 text-text-3">
          Pursuits in Watch and Bid. Changing this regenerates the outline.
        </p>
      </div>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-5 shadow-card md:p-6" aria-labelledby="primary-sol">
        <h3 id="primary-sol" className="type-label text-text-1">
          Primary solicitation
        </h3>
        <p className="type-caption mt-0.5 mb-2 text-text-3">Make sure this is the complete solicitation document.</p>
        {deal && file ? (
          <>
            <FileRow
              name={file.name}
              size={file.bytes}
              meta={<span className="type-num-s">{file.pages} pages</span>}
              actions={
                <Button variant="primary" size="sm" leftIcon={<Eye {...ICON} aria-hidden="true" />} onClick={() => setPreview(true)}>
                  Review
                </Button>
              }
            />
            <dl className="type-body-s mt-3 flex flex-wrap gap-x-8 gap-y-3 rounded-[16px] bg-bg p-4">
              <div>
                <dt className="type-caption text-text-3">Solicitation</dt>
                <dd className="whitespace-nowrap font-mono text-text-1">{deal.solicitation}</dd>
              </div>
              <div>
                <dt className="type-caption text-text-3">Offers due</dt>
                <dd className="text-text-1">{formatDate(deal.due)}</dd>
              </div>
              <div>
                <dt className="type-caption text-text-3">Est. value</dt>
                <dd className="type-num text-text-1">{formatCurrencyCompact(deal.value)}</dd>
              </div>
              <div>
                <dt className="type-caption text-text-3">Set-aside</dt>
                <dd className="text-text-1">{deal.setAside}</dd>
              </div>
            </dl>
          </>
        ) : (
          <div className="type-body-s rounded-[16px] border border-dashed border-border-strong px-4 py-4 text-text-3">
            Choose a solicitation above and its primary document appears here.
          </div>
        )}
      </section>

      <section className="mt-4 rounded-r4 border border-border bg-surface p-5 shadow-card md:p-6" aria-labelledby="support-docs">
        <h3 id="support-docs" className="type-label text-text-1">
          Supporting buyer bid documents <span className="font-normal text-text-2">(optional)</span>
        </h3>
        <p className="type-caption mt-0.5 mb-2 text-text-3">
          Add amendments or attachments from the buyer. They can change the requirements, so Tender reads them before it builds
          the outline. Upload documents from the buyer here, not your own past proposals.
        </p>
        <UploadZone files={state.supportFiles} onChange={onSupportFiles} />
      </section>

      {deal && file && sol && (
        <Dialog
          open={preview}
          onClose={() => setPreview(false)}
          size="lg"
          title={file.name}
          description={`${file.pages} pages, ${formatBytes(file.bytes)}. Showing the pages with requirements.`}
          footer={
            <Button variant="secondary" onClick={() => setPreview(false)}>
              Close
            </Button>
          }
        >
          <div className="-mx-1 max-h-[60vh] overflow-y-auto rounded-r3 bg-surface-2 p-3 sm:p-4">
            <SolicitationDocument deal={deal} reqs={sol.reqs} total={file.pages} />
          </div>
        </Dialog>
      )}
    </div>
  );
}
