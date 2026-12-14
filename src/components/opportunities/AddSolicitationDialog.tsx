"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { REFERENCE_DATE } from "@/lib/format";
import { US_STATES } from "@/lib/mock-data";
import type { NewSolicitation } from "./inbox-store";

const STATE_OPTIONS = US_STATES.map((s) => ({ value: s.code, label: `${s.name} (${s.code})` }));

type Errors = Partial<Record<"url" | "title" | "agency" | "solicitationId" | "dueDate" | "state", string>>;

function validUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/** Adds a solicitation to the inbox by link plus a short manual form. */
export function AddSolicitationDialog({ onAdd, onClose }: { onAdd: (s: NewSolicitation) => void; onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [agency, setAgency] = useState("");
  const [solicitationId, setSolicitationId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [state, setState] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
    const e: Errors = {};
    if (url.trim() && !validUrl(url.trim())) e.url = "Enter a full link that starts with https://, or clear the field.";
    if (!title.trim()) e.title = "Add the solicitation title as it appears on the notice.";
    if (!agency.trim()) e.agency = "Add the issuing agency or district.";
    if (!solicitationId.trim()) e.solicitationId = "Add the solicitation or bid number.";
    if (!dueDate) e.dueDate = "Choose the proposal due date.";
    else if (dueDate < REFERENCE_DATE) e.dueDate = "That date has passed. Choose a due date from today onward.";
    if (!state) e.state = "Choose the state where the work is performed.";
    setErrors(e);
    if (Object.keys(e).length) return;
    onAdd({
      title: title.trim(),
      agency: agency.trim(),
      solicitationId: solicitationId.trim(),
      dueDate,
      state,
      url: url.trim() || undefined,
    });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Add solicitation"
      description="Paste a link to keep the source with the item, then confirm the basics. Tender reads the documents after it is added."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>Add to inbox</Button>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(ev) => ev.preventDefault()}
        onKeyDown={(ev) => {
          if (ev.key === "Enter" && (ev.target as HTMLElement).tagName === "INPUT") {
            ev.preventDefault();
            submit();
          }
        }}
        className="flex flex-col gap-4"
      >
        <Field label="Solicitation link" help="SAM.gov, a state portal, or a district bid page. Optional." error={errors.url}>
          <Input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://sam.gov/opp/..." data-autofocus />
        </Field>
        <Field label="Title" required error={errors.title}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chiller plant replacement, Building C" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Agency" required error={errors.agency}>
            <Input value={agency} onChange={(e) => setAgency(e.target.value)} placeholder="Tulsa Public Schools" />
          </Field>
          <Field label="Solicitation number" required error={errors.solicitationId}>
            <Input value={solicitationId} onChange={(e) => setSolicitationId(e.target.value)} placeholder="RFP 27-0114" className="font-mono" />
          </Field>
          <Field label="Due date" required error={errors.dueDate}>
            <Input type="date" value={dueDate} min={REFERENCE_DATE} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
          <Field label="State" required error={errors.state}>
            <Select options={STATE_OPTIONS} value={state} onChange={setState} placeholder="Choose a state" />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}
