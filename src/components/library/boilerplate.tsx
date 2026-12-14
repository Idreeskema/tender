"use client";

import { useState } from "react";
import { FileSearch, Pencil, Plus } from "lucide-react";
import { formatDate, formatNumber } from "@/lib/format";
import { Button, Dialog, EmptyState, Field, ICON, ICON_14, ICON_20, Input, Textarea, useToast } from "@/components/ui";
import { SoftCard } from "./soft";
import type { BoilerplateBlock } from "./data";

export function matchesBlock(b: BoilerplateBlock, query: string): boolean {
  const q = query.trim().toLowerCase();
  return !q || `${b.title} ${b.body}`.toLowerCase().includes(q);
}

function wordCount(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

function BPCard({ children }: { children: React.ReactNode }) {
  return (
    <SoftCard id="bp-h" title="Boilerplate blocks" meta="Text you paste into every proposal. Tender reuses it when it drafts a matching section.">
      {children}
    </SoftCard>
  );
}

export function BoilerplateList({
  blocks,
  query,
  onEdit,
  onAdd,
  onClear,
}: {
  blocks: BoilerplateBlock[];
  query: string;
  onEdit: (id: string) => void;
  onAdd: () => void;
  onClear: () => void;
}) {
  const rows = blocks.filter((b) => matchesBlock(b, query));

  if (blocks.length === 0) {
    return (
      <BPCard>
        <EmptyState
          icon={<Plus {...ICON_20} />}
          title="No boilerplate blocks yet"
          description="Save the text you paste into every proposal, such as your company overview or safety record, and Tender will reuse it."
          action={
            <Button variant="primary" leftIcon={<Plus {...ICON} />} onClick={onAdd}>
              Add block
            </Button>
          }
        />
      </BPCard>
    );
  }

  if (rows.length === 0) {
    return (
      <BPCard>
        <EmptyState
          icon={<FileSearch {...ICON_20} />}
          title="No blocks match your search"
          description="Check the spelling, or try a shorter phrase."
          action={
            <Button variant="secondary" onClick={onClear}>
              Clear search
            </Button>
          }
        />
      </BPCard>
    );
  }

  return (
    <BPCard>
      <ul aria-label="Boilerplate blocks" className="-mx-3 md:-mx-4">
        {rows.map((b) => (
          <li
            key={b.id}
            className="flex flex-col gap-3 rounded-[20px] px-4 py-4 transition-colors duration-[120ms] hover:bg-bg focus-within:bg-bg sm:flex-row sm:items-start sm:gap-6"
          >
            <div className="min-w-0 flex-1">
              <h3 className="type-title-m text-heading">{b.title}</h3>
              <p className="type-body-s mt-1 line-clamp-2 text-text-2">{b.body}</p>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 sm:w-56 sm:flex-col sm:items-end sm:justify-start sm:gap-2">
              <div className="sm:text-right">
                <p className="type-caption text-text-3">
                  Last updated <span className="type-num-s text-text-2">{formatDate(b.updated)}</span>
                </p>
                <p className="type-caption text-text-3">
                  Used in <span className="type-num-s text-text-2">{formatNumber(b.usedIn)}</span> drafts
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Pencil {...ICON_14} />}
                aria-label={`Edit ${b.title}`}
                onClick={() => onEdit(b.id)}
              >
                Edit
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </BPCard>
  );
}

/** Dialog with a title field and a textarea. Mount it only while open so its fields start fresh. */
export function BlockEditor({
  block,
  onClose,
  onSave,
}: {
  /** Null creates a new block. */
  block: BoilerplateBlock | null;
  onClose: () => void;
  onSave: (title: string, body: string) => void;
}) {
  const toast = useToast();
  const [title, setTitle] = useState(block?.title ?? "");
  const [body, setBody] = useState(block?.body ?? "");
  const [tried, setTried] = useState(false);

  const titleError = tried && !title.trim() ? "Give the block a name so you can find it later." : undefined;
  const bodyError = tried && !body.trim() ? "Add the text Tender should reuse." : undefined;

  function save() {
    setTried(true);
    if (!title.trim() || !body.trim()) return;
    onSave(title.trim(), body.trim());
    toast({ message: block ? `Saved changes to ${title.trim()}` : `Added ${title.trim()}` });
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={block ? `Edit ${block.title}` : "Add boilerplate block"}
      description="Tender uses this text when it drafts a matching section. You can still edit it inside each proposal."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save}>
            {block ? "Save changes" : "Add block"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Block name" error={titleError}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quality control plan" data-autofocus />
        </Field>
        <Field label="Text" error={bodyError} help={`${formatNumber(wordCount(body))} words`}>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} className="min-h-64" />
        </Field>
      </div>
    </Dialog>
  );
}
