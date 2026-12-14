"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X } from "lucide-react";
import { formatCurrencyFull, formatDate, formatRelativeDays } from "@/lib/format";
import {
  Button,
  ButtonLink,
  ICON,
  ICON_14,
  ScoreMeter,
  StatusChip,
  TabPanel,
  Textarea,
  useIsClient,
  useModalLayer,
} from "@/components/ui";
import { Avatar, STAGE_TONE } from "./bits";
import { stageLabel, type Deal, type Stage } from "./data";
import { MoveMenu } from "./deal-card";
import { SoftTabs } from "./soft-tabs";

type Tab = "notes" | "comments" | "activity";

/**
 * Right drawer for one deal. Same frame as the shared Drawer (r5 left edge, L2 shadow, scrim,
 * focus trap) but the header lets a long deal title wrap instead of truncating.
 */
export function DealPanel({
  deal,
  onClose,
  onMove,
  onNote,
  onComment,
}: {
  deal: Deal;
  onClose: () => void;
  onMove: (to: Stage) => void;
  onNote: (text: string) => void;
  onComment: (text: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const isClient = useIsClient();
  useModalLayer(true, onClose, ref, true);
  const [tab, setTab] = useState<Tab>("notes");
  const [note, setNote] = useState(deal.note);
  const [savedNote, setSavedNote] = useState(false);
  const [comment, setComment] = useState("");
  const dirty = note !== deal.note;

  if (!isClient) return null;

  return createPortal(
    <div>
      <div className="animate-fade-in fixed inset-0 z-drawer bg-scrim" onClick={onClose} aria-hidden />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deal-title"
        tabIndex={-1}
        className="animate-drawer-in fixed inset-y-0 right-0 z-drawer flex w-full max-w-[560px] flex-col bg-surface shadow-l2 outline-none sm:rounded-l-r5"
      >
        <header className="flex shrink-0 items-start gap-3 px-5 pt-5 pb-3">
          <div className="min-w-0 flex-1">
            <p className="type-num-s font-mono text-text-3">{deal.solicitation}</p>
            <h2 id="deal-title" className="type-title-l mt-1 text-heading">{deal.title}</h2>
            <p className="type-body-s mt-0.5 text-text-2">{deal.agency}</p>
          </div>
          <Button variant="ghost" size="sm" iconOnly aria-label="Close panel" onClick={onClose} data-autofocus className="-mt-1 -mr-2">
            <X {...ICON} />
          </Button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-4 px-5 py-4">
            <div className="flex items-center justify-between gap-3 rounded-[16px] bg-bg py-2 pr-2 pl-4">
              <span className="flex items-center gap-2">
                <span className="type-body-s text-text-2">Stage</span>
                <StatusChip tone={STAGE_TONE[deal.stage]}>{stageLabel(deal.stage)}</StatusChip>
              </span>
              <span className="flex items-center gap-1">
                <span className="type-caption text-text-3">Move</span>
                <MoveMenu deal={deal} onMove={onMove} />
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2">
              <Fact label="Due">
                <span className="type-num block text-text-1">{formatDate(deal.due)}</span>
                <span className="type-caption block text-text-3">{formatRelativeDays(deal.due)}</span>
              </Fact>
              <Fact label="Estimated value">
                <span className="type-num font-semibold text-heading">{formatCurrencyFull(deal.value)}</span>
              </Fact>
              <Fact label="Winnability">
                <ScoreMeter score={deal.score} />
              </Fact>
              <Fact label="Owner">
                <span className="type-body-s flex items-center gap-2"><Avatar name={deal.owner} size={22} />{deal.owner}</span>
              </Fact>
              <Fact label="NAICS">
                <span className="type-num font-mono">{deal.naics}</span>
              </Fact>
              <Fact label="Set-aside">
                <span className="type-body-s">{deal.setAside}</span>
              </Fact>
            </dl>

            {deal.proposalId && (
              <ButtonLink href={`/proposals/${deal.proposalId}`} variant="secondary" size="sm" leftIcon={<ExternalLink {...ICON_14} aria-hidden />}>
                Open proposal workspace
              </ButtonLink>
            )}
          </div>

          <div className="px-5">
          <SoftTabs
            aria-label="Deal details"
            idBase="deal"
            value={tab}
            onChange={(id) => setTab(id as Tab)}
            tabs={[
              { id: "notes", label: "Notes" },
              { id: "comments", label: "Comments", count: deal.comments.length },
              { id: "activity", label: "Activity", count: deal.activity.length },
            ]}
          />
          </div>

          <TabPanel id="notes" value={tab} idBase="deal" className="px-5 py-4 focus-visible:outline-offset-[-2px]">
            <label htmlFor="deal-note" className="type-label mb-1.5 block text-text-1">Capture notes</label>
            <Textarea
              id="deal-note"
              rows={7}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setSavedNote(false);
              }}
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="type-caption text-text-3" aria-live="polite">
                {dirty ? "Unsaved changes" : savedNote ? "Changes saved" : "Notes are shared with your team"}
              </span>
              <Button
                variant="primary"
                size="sm"
                disabled={!dirty}
                onClick={() => {
                  onNote(note);
                  setSavedNote(true);
                }}
              >
                Save changes
              </Button>
            </div>
          </TabPanel>

          <TabPanel id="comments" value={tab} idBase="deal" className="px-5 py-4 focus-visible:outline-offset-[-2px]">
            {deal.comments.length === 0 ? (
              <p className="type-body-s text-text-2">No comments yet. Leave one for the capture team below.</p>
            ) : (
              <ul className="space-y-3">
                {deal.comments.map((c, i) => (
                  <li key={i} className="flex gap-3">
                    <Avatar name={c.who} size={28} />
                    <div className="min-w-0 flex-1 rounded-[16px] bg-bg px-3.5 py-2.5">
                      <p className="type-caption text-text-3">
                        <span className="font-semibold text-text-1">{c.who}</span> · <span className="type-num-s">{c.at}</span>
                      </p>
                      <p className="type-body-s mt-0.5 text-text-1">{c.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!comment.trim()) return;
                onComment(comment.trim());
                setComment("");
              }}
            >
              <label htmlFor="deal-comment" className="type-label mb-1.5 block text-text-1">Add a comment</label>
              <Textarea id="deal-comment" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="min-h-20" />
              <div className="mt-2 flex justify-end">
                <Button type="submit" variant="secondary" size="sm" disabled={!comment.trim()}>Post comment</Button>
              </div>
            </form>
          </TabPanel>

          <TabPanel id="activity" value={tab} idBase="deal" className="px-5 py-4 focus-visible:outline-offset-[-2px]">
            <ol className="relative space-y-3 before:absolute before:top-1.5 before:bottom-1.5 before:left-[3px] before:w-px before:bg-border">
              {deal.activity.map((a, i) => (
                <li key={i} className="relative flex gap-3 pl-5">
                  <span aria-hidden className="absolute top-1.5 left-0 h-[7px] w-[7px] rounded-full border border-border-strong bg-surface" />
                  <div className="min-w-0">
                    <p className="type-body-s text-text-1">
                      <span className="font-semibold">{a.who}</span> <span className="text-text-2">{a.text}</span>
                    </p>
                    <p className="type-num-s text-text-3">{a.at}</p>
                  </div>
                </li>
              ))}
            </ol>
          </TabPanel>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-[16px] bg-bg px-3.5 py-3">
      <dt className="type-caption text-text-3">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}
