"use client";

import { useMemo, useState } from "react";
import { Button, Checkbox, Dialog, Field, Select, Textarea } from "@/components/ui";
import { formatCurrencyCompact, formatDate } from "@/lib/format";
import { RequesterNotice } from "./bits";
import { AWARDS, DOC_DEFS, RULES, buildLetter, getAward, type DocKey, type FoiaRequest } from "./data";

export type NewRequestPayload = { awardId: string; docs: DocKey[]; letter: string; file: boolean };

const AWARD_OPTIONS = AWARDS.map((a) => ({
  value: a.id,
  label: `${a.solicitation}, ${a.agency}`,
  description: `${a.title}. Awarded to ${a.awardee}, ${formatDate(a.awarded)}`,
}));

export function NewRequestDialog({
  open,
  onClose,
  onCreate,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (p: NewRequestPayload) => void;
  existing: FoiaRequest[];
}) {
  // Unmounting on close resets the form, so each opening starts from a clean draft.
  if (!open) return null;
  return <Form onClose={onClose} onCreate={onCreate} existing={existing} />;
}

function Form({
  onClose,
  onCreate,
  existing,
}: {
  onClose: () => void;
  onCreate: (p: NewRequestPayload) => void;
  existing: FoiaRequest[];
}) {
  const [awardId, setAwardId] = useState("");
  const [docs, setDocs] = useState<DocKey[]>(["proposal", "scoresheets"]);
  const [custom, setCustom] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const award = getAward(awardId);
  const rule = award ? RULES[award.jurisdiction] : null;
  const draft = useMemo(() => (award ? buildLetter(award, docs) : ""), [award, docs]);
  const letter = custom ?? draft;
  const prior = award ? existing.find((r) => r.awardId === award.id) : undefined;
  const ready = Boolean(award) && docs.length > 0;

  function toggle(k: DocKey, on: boolean) {
    setDocs((cur) => (on ? DOC_DEFS.map((d) => d.key).filter((x) => x === k || cur.includes(x)) : cur.filter((x) => x !== k)));
  }

  function submit(file: boolean) {
    if (!award || !ready) return;
    onCreate({ awardId: award.id, docs, letter, file });
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="New FOIA request"
      description="Choose an awarded solicitation and the records you want. Tender drafts the letter for you to review."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="secondary" disabled={!ready} onClick={() => submit(false)}>Save as draft</Button>
          <Button variant="primary" disabled={!ready} onClick={() => submit(true)}>Submit request</Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <RequesterNotice />

        <Field
          label="Awarded solicitation"
          required
          help={
            award && rule ? (
              <>
                Awarded for {formatCurrencyCompact(award.value)}. Under the {rule.law}: {rule.clock.toLowerCase()}.
                {prior ? ` You already filed ${prior.ref} for this solicitation.` : ""}
              </>
            ) : (
              "Only solicitations that have been awarded can be requested."
            )
          }
        >
          <Select
            options={AWARD_OPTIONS}
            value={awardId}
            onChange={(v) => {
              setAwardId(v);
              setCustom(null);
              setEditing(false);
            }}
            placeholder="Select an award"
          />
        </Field>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="type-label mb-2 p-0 text-text-1">Records to request</legend>
          <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {DOC_DEFS.map((d) => (
              <Checkbox
                key={d.key}
                label={d.label}
                description={d.hint}
                checked={docs.includes(d.key)}
                onChange={(e) => toggle(d.key, e.target.checked)}
              />
            ))}
          </div>
          {docs.length === 0 && <p className="type-caption mt-2 text-danger">Select at least one record to request.</p>}
        </fieldset>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span id="foia-letter-label" className="type-label text-text-1">Request letter</span>
            <div className="flex items-center gap-1">
              {custom !== null && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCustom(null);
                    setEditing(false);
                  }}
                >
                  Reset to draft
                </Button>
              )}
              {award && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (editing) setEditing(false);
                    else {
                      setCustom(letter);
                      setEditing(true);
                    }
                  }}
                >
                  {editing ? "Done editing" : "Edit letter"}
                </Button>
              )}
            </div>
          </div>
          {!award ? (
            <p className="type-body-s rounded-[16px] border border-dashed border-border-strong px-4 py-6 text-text-3">
              Select an award and the letter appears here.
            </p>
          ) : editing ? (
            <Textarea
              aria-labelledby="foia-letter-label"
              rows={12}
              value={letter}
              onChange={(e) => setCustom(e.target.value)}
              className="type-body-s"
            />
          ) : (
            <div
              role="region"
              aria-labelledby="foia-letter-label"
              tabIndex={0}
              className="type-body-s max-h-64 overflow-auto rounded-[16px] bg-bg px-4 py-3.5 whitespace-pre-wrap text-text-1"
            >
              {letter}
            </div>
          )}
          {custom !== null && !editing && (
            <p className="type-caption mt-1 text-text-3">Edited by you. Changing the records above will not update this text.</p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
