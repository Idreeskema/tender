"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import type { Deal } from "@/components/pipeline/data";
import { Button, ICON, TabPanel, Textarea } from "@/components/ui";
import { SoftTabs } from "@/components/pipeline/soft-tabs";
import { cn } from "@/lib/cn";
import { buildSolicitation, flattenOutline, pageRange, solicitationFile, type OutlineNode } from "./data";
import { OutlineTree } from "./outline-tree";
import { SolicitationDocument, type Highlight } from "./solicitation-document";
import type { WizardState } from "./state";

type Tab = "solicitation" | "notes" | "assistant";
type Message = { q: string; a: string };

export function OutlineStep({
  state,
  deal,
  initialReq,
  onOutline,
  onNotes,
}: {
  state: WizardState;
  deal: Deal;
  /** Requirement to open on arrival, for "Open in document" links from the draft. */
  initialReq: string | null;
  onOutline: (next: OutlineNode[]) => void;
  onNotes: (text: string) => void;
}) {
  const sol = useMemo(() => buildSolicitation(deal), [deal]);
  const file = solicitationFile(deal);
  const [tab, setTab] = useState<Tab>("solicitation");
  const [pane, setPane] = useState<"outline" | "viewer">(initialReq ? "viewer" : "outline");
  const [highlight, setHighlight] = useState<Highlight>(initialReq ? { reqId: initialReq, tick: 1 } : null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draftQ, setDraftQ] = useState("");

  function showPage(reqId: string) {
    setTab("solicitation");
    setPane("viewer");
    setHighlight((h) => ({ reqId, tick: (h?.tick ?? 0) + 1 }));
  }

  const linked = useMemo(() => new Set(flattenOutline(state.outline).map((n) => n.reqId)), [state.outline]);

  function answer(q: string): string {
    const k = q.toLowerCase();
    if (k.includes("scored") || k.includes("evaluat")) {
      const ev = sol.reqs.filter((r) => r.kind === "Evaluation");
      return `Section M evaluates ${ev.length} items: ${ev.map((r) => `${r.ref} on page ${r.page}`).join(", ")}. Technical factors outweigh price, so give approach and past performance the most room.`;
    }
    if (k.includes("attach") || k.includes("form") || k.includes("certif")) {
      const items = sol.reqs.filter((r) => r.kind === "Certification" || r.ref === "L.2");
      return `You need to submit: ${items.map((r) => `${r.ref} (page ${r.page})`).join(", ")}. Each is a pass or fail item.`;
    }
    if (k.includes("missing") || k.includes("not in") || k.includes("covered") || k.includes("yet")) {
      const miss = sol.reqs.filter((r) => !linked.has(r.id));
      return miss.length === 0
        ? "Every requirement Tender found has an entry in your outline."
        : `${miss.length} requirements have no entry now: ${miss.map((r) => r.ref).join(", ")}. Add a section or restore the one you deleted.`;
    }
    return "This copy of the assistant answers questions about the solicitation and your outline. Try one of the suggestions.";
  }

  function ask(q: string) {
    const text = q.trim();
    if (!text) return;
    setMessages((m) => [...m, { q: text, a: answer(text) }]);
    setDraftQ("");
  }

  function onAsk(e: FormEvent) {
    e.preventDefault();
    ask(draftQ);
  }

  const lRange = pageRange(sol.reqs, "L");

  return (
    <div className="flex h-full min-h-0 flex-col px-4 py-4 md:px-6">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="wizard-heading" tabIndex={-1} className="type-title-l text-heading outline-none">
            Create the shell
          </h2>
          <p className="type-body-s mt-0.5 text-text-3">
            Each entry answers a requirement in the solicitation. Rename, reorder, or remove entries before Tender drafts.
          </p>
        </div>
      </div>

      {/* Mobile: one pane at a time. */}
      <div role="group" aria-label="Pane" className="mb-3 grid grid-cols-2 gap-1 rounded-full border border-border-strong bg-surface p-0.5 md:hidden">
        {(["outline", "viewer"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pane === p}
            onClick={() => setPane(p)}
            className={cn(
              "type-label h-8 rounded-full transition-colors duration-[120ms]",
              pane === p ? "bg-accent-button text-white" : "text-text-2 hover:bg-bg",
            )}
          >
            {p === "outline" ? "Outline" : "Document"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-2">
        <section
          aria-label="Outline"
          className={cn(
            "min-h-0 flex-col overflow-hidden rounded-r4 border border-border bg-surface shadow-card",
            pane === "outline" ? "flex" : "hidden md:flex",
          )}
        >
          <div className="shrink-0 px-5 pt-5 pb-2">
            <h3 className="type-title-m text-heading">Outline</h3>
            <p className="type-caption text-text-3">
              Answers <span className="type-num-s text-text-2">{sol.reqs.filter((r) => linked.has(r.id)).length}</span> of{" "}
              <span className="type-num-s text-text-2">{sol.reqs.length}</span> requirements. Alt + arrow keys reorder from the title field.
            </p>
          </div>
          <OutlineTree
            outline={state.outline}
            reqById={sol.reqById}
            onChange={onOutline}
            onPage={showPage}
            activeReq={highlight?.reqId ?? null}
          />
        </section>

        <section
          aria-label="Document viewer"
          className={cn(
            "min-h-0 flex-col overflow-hidden rounded-r4 border border-border bg-surface shadow-card",
            pane === "viewer" ? "flex" : "hidden md:flex",
          )}
        >
          <div className="shrink-0 px-4 pt-4">
          <SoftTabs
            aria-label="Viewer"
            idBase="vw"
            value={tab}
            onChange={(id) => setTab(id as Tab)}
            tabs={[
              { id: "solicitation", label: "Solicitation" },
              { id: "notes", label: "Notes" },
              { id: "assistant", label: "Assistant" },
            ]}
          />
          </div>
          <TabPanel id="solicitation" value={tab} idBase="vw" className="mx-3 mt-3 mb-3 min-h-0 flex-1 overflow-y-auto rounded-[20px] bg-bg p-3 outline-offset-[-2px] sm:p-4">
            <p className="type-body-s mb-3 rounded-[16px] bg-surface px-3.5 py-2.5 text-text-2">
              This solicitation tells offerors how to structure the proposal in Section L{lRange && <>, pages <span className="type-num">{lRange}</span></>}. Select a page chip to see the passage.
            </p>
            <SolicitationDocument deal={deal} reqs={sol.reqs} total={file.pages} highlight={highlight} />
          </TabPanel>
          <TabPanel id="notes" value={tab} idBase="vw" className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4">
            <label htmlFor="outline-notes" className="type-label text-text-1">
              Notes on the solicitation
            </label>
            <Textarea
              id="outline-notes"
              rows={10}
              value={state.notes}
              onChange={(e) => onNotes(e.target.value)}
              placeholder="Questions for the contracting officer, things the buyer cares about, reminders for the team."
              className="min-h-48 flex-1"
            />
            <p className="type-caption text-text-3">Notes stay with this proposal and are not sent to the buyer.</p>
          </TabPanel>
          <TabPanel id="assistant" value={tab} idBase="vw" className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {messages.length === 0 && (
                <p className="type-body-s text-text-2">Ask about this solicitation. Answers come from the pages in the Solicitation tab.</p>
              )}
              <ul className="flex flex-col gap-4">
                {messages.map((m, i) => (
                  <li key={i}>
                    <p className="type-label text-heading">{m.q}</p>
                    <p className="type-body-s mt-1 text-text-2">{m.a}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Which sections are scored?", "What forms must I attach?", "Which requirements are not in my outline yet?"].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => ask(q)}
                    className="type-caption rounded-full border border-border-strong bg-surface px-3.5 py-1.5 text-text-1 hover:bg-bg"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <form onSubmit={onAsk} className="flex shrink-0 gap-2 p-3">
              <label htmlFor="assistant-q" className="sr-only-ui">
                Ask the assistant
              </label>
              <input
                id="assistant-q"
                value={draftQ}
                onChange={(e) => setDraftQ(e.target.value)}
                placeholder="Ask a question"
                className="h-10 min-w-0 flex-1 rounded-full border border-border-strong bg-surface px-4 type-body text-text-1 hover:border-text-3 focus:border-focus-ring focus:shadow-glow focus:outline-none"
              />
              <Button type="submit" variant="secondary" iconOnly aria-label="Send question" disabled={!draftQ.trim()}>
                <Send {...ICON} />
              </Button>
            </form>
          </TabPanel>
        </section>
      </div>
    </div>
  );
}
