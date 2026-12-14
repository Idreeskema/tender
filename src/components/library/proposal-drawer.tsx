"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { formatCurrencyFull, formatDate, formatNumber } from "@/lib/format";
import { Button, Dialog, Drawer, ICON, ICON_14, Spinner, useToast } from "@/components/ui";
import { Fact, FileIcon, IndexChip, KIND_LABEL, OutcomeChip } from "./bits";
import { formatBytes, formatPages, type PastProposal } from "./data";

function Heading({ id, title, caption }: { id: string; title: string; caption?: string }) {
  return (
    <div className="mb-3">
      <h3 id={id} className="type-title-m text-heading">
        {title}
      </h3>
      {caption && <p className="type-body-s mt-0.5 text-text-3">{caption}</p>}
    </div>
  );
}

function Block({ children }: { children: ReactNode }) {
  return <section className="px-5 py-5">{children}</section>;
}

export function ProposalDrawer({
  proposal,
  onClose,
  onDelete,
}: {
  proposal: PastProposal;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [queued, setQueued] = useState<Set<string>>(() => new Set());
  const processing = proposal.status === "Processing";

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast({ message: "Snippet copied to the clipboard" });
    } catch {
      toast({ message: "Could not copy. Select the text and press Ctrl+C." });
    }
  }

  function toggleQueue(id: string) {
    setQueued((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (!queued.has(id)) toast({ message: "Snippet queued. It will show up in your next draft." });
  }

  return (
    <>
      <Drawer
        open
        // Esc and the scrim belong to the confirm dialog while it is open.
        onClose={() => {
          if (!confirming) onClose();
        }}
        title={proposal.fileName}
        eyebrow={proposal.solicitationNo ?? "Solicitation not linked yet"}
        footer={
          <div className="flex items-center justify-between gap-2">
            <Button variant="danger" leftIcon={<Trash2 {...ICON} />} onClick={() => setConfirming(true)}>
              Delete file
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        }
      >
        <Block>
          <div className="flex flex-wrap items-center gap-2">
            <OutcomeChip outcome={proposal.outcome} />
            <IndexChip status={proposal.status} />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4">
            <Fact label="Solicitation" className="col-span-2">
              {proposal.solicitation ?? <span className="text-text-3">Not linked yet</span>}
            </Fact>
            <Fact label="Agency">{proposal.agency ?? <span className="text-text-3">Not set</span>}</Fact>
            <Fact label="Agency type">{proposal.agencyType ?? <span className="text-text-3">Not set</span>}</Fact>
            <Fact label="Submitted">
              <span className="type-num">{proposal.submitted ? formatDate(proposal.submitted) : "Not submitted"}</span>
            </Fact>
            <Fact label="Contract value">
              <span className="type-num">{proposal.contractValue ? formatCurrencyFull(proposal.contractValue) : "Not set"}</span>
            </Fact>
            <Fact label="File" className="col-span-2 sm:col-span-1">
              <span className="inline-flex items-center gap-1.5">
                <FileIcon kind={proposal.kind} size={16} />
                <span className="type-num">
                  {KIND_LABEL[proposal.kind]}, {formatBytes(proposal.sizeBytes)}, {proposal.pages} pages
                </span>
              </span>
            </Fact>
            <Fact label="Uploaded" className="col-span-2 sm:col-span-1">
              <span className="type-num">{formatDate(proposal.uploadedOn)}</span> by {proposal.uploadedBy}
            </Fact>
            <Fact label="Used in">
              <span className="type-num">{formatNumber(proposal.usedIn)}</span> {proposal.usedIn === 1 ? "draft" : "drafts"}
            </Fact>
          </dl>
        </Block>

        {processing ? (
          <Block>
            <div className="flex items-start gap-3" role="status">
              <Spinner size={16} className="mt-1 text-text-2" />
              <div>
                <p className="type-label text-text-1">Tender is still reading this file</p>
                <p className="type-body-s mt-0.5 text-text-2">
                  The section outline and reusable snippets show up here when indexing finishes, usually within a minute.
                </p>
              </div>
            </div>
          </Block>
        ) : (
          <>
            <Block>
              <Heading
                id="outline-h"
                title="Section outline"
                caption={`${proposal.outline.length} sections found in ${proposal.pages} pages.`}
              />
              <ol aria-labelledby="outline-h" className="border-t border-border">
                {proposal.outline.map((s, i) => (
                  <li key={s.name} className="flex items-baseline justify-between gap-4 border-b border-border py-2">
                    <span className="flex min-w-0 items-baseline gap-3">
                      <span className="type-num-s w-4 shrink-0 text-text-3">{i + 1}</span>
                      <span className="type-body-s text-text-1">{s.name}</span>
                    </span>
                    <span className="type-num shrink-0 text-text-2">{formatPages(s.from, s.to)}</span>
                  </li>
                ))}
              </ol>
            </Block>

            <Block>
              <Heading
                id="snippets-h"
                title="Reusable snippets"
                caption="Passages Tender found that read well on their own. Use them as a starting point."
              />
              <ul aria-labelledby="snippets-h" className="flex flex-col gap-3">
                {proposal.snippets.map((s) => {
                  const isQueued = queued.has(s.id);
                  return (
                    <li key={s.id} className="rounded-[20px] bg-bg p-4">
                      <p className="type-caption text-text-3">From {s.section}</p>
                      <p className="type-body mt-1 text-text-1">{s.text}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          aria-pressed={isQueued}
                          leftIcon={isQueued ? <Check {...ICON_14} /> : <Plus {...ICON_14} />}
                          onClick={() => toggleQueue(s.id)}
                        >
                          {isQueued ? "Queued for draft" : "Use in draft"}
                        </Button>
                        <Button size="sm" variant="ghost" leftIcon={<Copy {...ICON_14} />} onClick={() => copy(s.text)}>
                          Copy
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Block>
          </>
        )}
      </Drawer>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        role="alertdialog"
        title={`Delete ${proposal.fileName}?`}
        description="Tender will stop drafting from this file and remove its snippets. Drafts that already used it keep their text."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)} data-autofocus>
              Keep file
            </Button>
            <Button
              variant="danger-solid"
              onClick={() => {
                setConfirming(false);
                onDelete(proposal.id);
              }}
            >
              Delete file
            </Button>
          </>
        }
      >
        <p className="type-body-s text-text-3">
          Used in <span className="type-num text-text-2">{formatNumber(proposal.usedIn)}</span>{" "}
          {proposal.usedIn === 1 ? "draft" : "drafts"}. This cannot be undone.
        </p>
      </Dialog>
    </>
  );
}
