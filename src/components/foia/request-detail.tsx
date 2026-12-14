"use client";

import { useState } from "react";
import { Ban, Check, Clock, Download, FileText, Mail, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { REFERENCE_DATE, formatDate } from "@/lib/format";
import { Button, Dialog, ICON, ICON_14, StatusChip, Textarea, ToastProvider, useToast } from "@/components/ui";
import { Card, FoiaStatusChip, RequesterNotice } from "./bits";
import {
  DOC_DEFS,
  RULES,
  addDays,
  contactFor,
  docLabel,
  dueInfo,
  getAward,
  lastActivity,
  receivedCount,
  type DocState,
  type FoiaRequest,
} from "./data";

/** List row with a rounded hover wash, same recipe as the Overview rows. */
const rowCls = "-mx-3 flex items-center gap-3 rounded-[16px] px-3 py-2.5 transition-colors duration-[120ms] hover:bg-bg";

export function RequestDetail({ request }: { request: FoiaRequest }) {
  return (
    <ToastProvider>
      <Detail initial={request} />
    </ToastProvider>
  );
}

function Detail({ initial }: { initial: FoiaRequest }) {
  const toast = useToast();
  const [r, setR] = useState(initial);
  const [appealOpen, setAppealOpen] = useState(false);
  const award = getAward(r.awardId)!;
  const rule = RULES[award.jurisdiction];
  const contact = contactFor(r.awardId);
  const info = dueInfo(r);
  const act = lastActivity(r);
  const messages = [...r.messages].reverse();

  function download(name: string) {
    toast({ message: `${name} is a sample file. Downloads are turned off in this prototype.` });
  }

  function fileAppeal(grounds: string) {
    const due = addDays(REFERENCE_DATE, 30, "calendar");
    setR((cur) => ({
      ...cur,
      status: "appealed",
      appealed: REFERENCE_DATE,
      due,
      messages: [
        ...cur.messages,
        {
          id: `appeal-${cur.messages.length}`,
          from: "us",
          at: REFERENCE_DATE,
          who: "Rosa Martinez",
          via: "Letter",
          subject: "Appeal filed",
          body: grounds,
        },
      ],
    }));
    setAppealOpen(false);
    toast({ message: `Appeal filed with ${award.agency}. Expect an answer by ${formatDate(due)}.` });
  }

  return (
    <div className="min-w-0 px-4 pb-8 md:px-6 md:pb-10">
      <section aria-labelledby="req-title" className="rounded-r4 border border-border bg-surface p-5 shadow-card md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <p className="type-caption font-mono text-text-3">{r.ref}</p>
            <h2 id="req-title" className="type-title-l mt-0.5 text-heading">{r.title}</h2>
          </div>
          <FoiaStatusChip status={r.status} className="mt-1" />
        </div>
        <p className="type-body-s mt-1.5 text-text-2">
          {award.agency} <span aria-hidden>·</span> <span className="font-mono">{award.solicitation}</span>, {award.title}
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-1.5 rounded-[24px] bg-bg p-1.5 md:gap-2 md:p-2 lg:grid-cols-4">
          <Fact label="Awarded">
            <span className={factValue}>{formatDate(award.awarded)}</span>
            <span className="type-caption block text-text-3">to {award.awardee}</span>
          </Fact>
          <Fact label="Filed">
            <span className={factValue}>{r.submitted ? formatDate(r.submitted) : "Not filed"}</span>
            <span className="type-caption block text-text-3">Drafted {formatDate(r.drafted)}</span>
          </Fact>
          {info.closed ? (
            <Fact label="Closed">
              <span className={factValue}>{r.closed ? formatDate(r.closed) : "Closed"}</span>
              <span className="type-caption block text-text-3">{r.status === "fulfilled" ? "Fulfilled by the agency" : "Denied by the agency"}</span>
            </Fact>
          ) : (
            <Fact label={r.status === "appealed" ? "Appeal answer due" : "Response due"}>
              <span className={factValue}>{r.due ? formatDate(r.due) : "None"}</span>
              <span className={cn("mt-1.5 inline-flex h-6 items-center rounded-full px-2 text-[12px] font-semibold", DUE_PILL[info.tone])}>
                {info.label}
              </span>
            </Fact>
          )}
          <Fact label="Last activity">
            <span className={factValue}>{formatDate(act.at)}</span>
            <span className="type-caption block truncate text-text-3">
              {act.from === "agency" ? "Agency: " : "You: "}
              {act.text}
            </span>
          </Fact>
        </dl>
      </section>

      <RequesterNotice className="mt-4 md:mt-6" />

      {r.status === "denied" && (
        <DeniedCard r={r} rule={rule} onAppeal={() => setAppealOpen(true)} id="card-appeal-m" className="mt-4 md:mt-6 lg:hidden" />
      )}

      <div className="mt-4 grid items-start gap-4 md:mt-6 md:gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-4 md:gap-6">
          <Card id="card-timeline" title="Status" helper="Each step turns solid when the date is on record.">
            <Timeline r={r} />
          </Card>

          <Card
            id="card-docs"
            title="Documents requested"
            helper={`${receivedCount(r)} of ${r.docs.length} received`}
          >
            <ul>
              {DOC_DEFS.map((d) => {
                const entry = r.docs.find((x) => x.key === d.key);
                return (
                  <li key={d.key} className={rowCls}>
                    <DocIcon state={entry?.state} />
                    <div className="min-w-0 flex-1">
                      <p className={cn("type-body-s font-semibold", entry ? "text-text-1" : "text-text-3")}>{d.label}</p>
                      <p className="type-caption text-text-3">{d.hint}</p>
                    </div>
                    <DocChip state={entry?.state} />
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card
            id="card-files"
            title="Documents received"
            helper={r.files.length ? `${r.files.length} ${r.files.length === 1 ? "file" : "files"}` : undefined}
          >
            {r.files.length === 0 ? (
              <p className="type-body-s rounded-[20px] bg-bg px-4 py-5 text-text-2">
                {r.status === "denied" || r.status === "appealed"
                  ? "The agency has not released any records."
                  : r.status === "drafting"
                    ? "Nothing has been requested yet."
                    : "No records yet. Files appear here when the agency sends them."}
              </p>
            ) : (
              <ul>
                {r.files.map((f) => (
                  <li key={f.name} className={rowCls}>
                    <FileText {...ICON} className="shrink-0 text-text-2" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="type-body-s truncate font-semibold text-text-1">{f.name}</p>
                      <p className="type-caption text-text-3">
                        <span className="tabular">{f.size}</span> <span aria-hidden>·</span> {docLabel(f.doc)}{" "}
                        <span aria-hidden>·</span> Received {formatDate(f.at)}
                        {f.note ? <> <span aria-hidden>·</span> {f.note}</> : null}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Download {...ICON_14} aria-hidden />}
                      aria-label={`Download ${f.name}`}
                      onClick={() => download(f.name)}
                    >
                      Download
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {r.files.length > 0 && (
              <p className="type-caption mt-3 rounded-[16px] bg-bg px-4 py-3 text-text-3">
                These are sample files for the prototype. Downloads are turned off.
              </p>
            )}
          </Card>

          <Card id="card-log" title="Correspondence" helper="Newest first">
            <ol className="flex flex-col gap-2">
              {messages.map((msg) => (
                <li key={msg.id} className="rounded-[20px] bg-bg px-4 py-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <StatusChip tone={msg.from === "agency" ? "neutral" : "accent"}>
                      {msg.from === "agency" ? "From agency" : "From you"}
                    </StatusChip>
                    <span className="type-body-s font-semibold text-text-1">{msg.subject}</span>
                  </div>
                  <p className="type-caption mt-1 text-text-3">
                    {msg.who} <span aria-hidden>·</span> {msg.via} <span aria-hidden>·</span>{" "}
                    <span className="tabular">{formatDate(msg.at)}</span>
                  </p>
                  <p className="type-body-s mt-2 text-text-2">{msg.body}</p>
                </li>
              ))}
            </ol>
          </Card>

          <Card id="card-letter" title="Request letter" helper={r.status === "drafting" ? "Draft" : "As filed"}>
            <pre className="type-body-s max-h-72 overflow-auto rounded-[20px] bg-bg px-4 py-4 font-sans whitespace-pre-wrap text-text-2" tabIndex={0}>
              {r.letter}
            </pre>
          </Card>
        </div>

        <aside aria-label="Agency and deadline" className="flex min-w-0 flex-col gap-4 md:gap-6 lg:sticky lg:top-1">
          {r.status === "denied" && <DeniedCard r={r} rule={rule} onAppeal={() => setAppealOpen(true)} id="card-appeal" className="hidden lg:block" />}

          <Card id="card-contact" title="Agency records contact">
            <p className="type-body-s font-semibold text-text-1">{contact.name}</p>
            <p className="type-body-s text-text-2">{contact.title}, {award.agency}</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li className="type-body-s flex items-center gap-2 text-text-1">
                <Mail {...ICON} className="shrink-0 text-text-2" aria-hidden />
                <span className="min-w-0 break-all">{contact.email}</span>
              </li>
              <li className="type-num flex items-center gap-2 text-text-1">
                <Phone {...ICON} className="shrink-0 text-text-2" aria-hidden />
                {contact.phone}
              </li>
            </ul>
            <p className="type-caption mt-3 text-text-3">Filed through: {contact.channel}</p>
          </Card>

          <Card id="card-rule" title="Response deadline rule">
            <p className="type-body-s font-semibold text-text-1">{rule.law}</p>
            <p className="type-caption text-text-3">{rule.cite}</p>
            <p className="type-title-m mt-3 text-heading">{rule.clock}</p>
            <p className="type-body-s mt-2 text-text-2">{rule.detail}</p>
            <p className="type-caption mt-4 rounded-[16px] bg-bg px-4 py-3 text-text-3">
              Summary for planning, not legal advice. Confirm deadlines with counsel before you rely on them.
            </p>
          </Card>
        </aside>
      </div>

      {appealOpen && <AppealDialog r={r} onClose={() => setAppealOpen(false)} onSubmit={fileAppeal} />}
    </div>
  );
}

function DeniedCard({
  r,
  rule,
  onAppeal,
  id,
  className,
}: {
  r: FoiaRequest;
  rule: (typeof RULES)[keyof typeof RULES];
  onAppeal: () => void;
  id: string;
  className?: string;
}) {
  return (
    <Card id={id} title="Request denied" className={className}>
      <p className="type-body-s rounded-[20px] bg-chip-danger-bg px-4 py-3 text-text-1">{r.denialReason}</p>
      <p className="type-body-s mt-3 text-text-2">{rule.appeal}</p>
      <Button variant="primary" className="mt-4 w-full sm:w-auto lg:w-full" onClick={onAppeal}>
        Appeal
      </Button>
    </Card>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-[20px] p-3.5 md:p-4 [&:first-child]:bg-surface [&:first-child]:shadow-raise">
      <dt className="text-[13px] leading-5 text-text-2">{label}</dt>
      <dd className="mt-1.5">{children}</dd>
    </div>
  );
}

const DUE_PILL = {
  neutral: "bg-chip-neutral-bg text-chip-neutral-fg",
  warning: "bg-chip-warning-bg text-chip-warning-fg",
  danger: "bg-chip-danger-bg text-chip-danger-fg",
} as const;

/** Big date line used inside the hero tiles. */
const factValue = "block text-[17px] md:text-[20px] font-semibold leading-7 tracking-[-0.02em] tabular-nums text-heading";

function DocIcon({ state }: { state: DocState | undefined }) {
  if (state === "received") return <Check {...ICON} className="shrink-0 text-success" aria-hidden />;
  if (state === "withheld") return <Ban {...ICON} className="shrink-0 text-danger" aria-hidden />;
  if (state === "pending") return <Clock {...ICON} className="shrink-0 text-text-3" aria-hidden />;
  return <span className="block w-4 shrink-0 text-center text-text-3" aria-hidden>-</span>;
}

function DocChip({ state }: { state: DocState | undefined }) {
  if (state === "received") return <StatusChip tone="success">Received</StatusChip>;
  if (state === "withheld") return <StatusChip tone="danger">Withheld</StatusChip>;
  if (state === "pending") return <StatusChip tone="neutral">Pending</StatusChip>;
  return <span className="type-caption text-text-3">Not requested</span>;
}

/* ------------------------------------------------------------------ timeline */

type Step = { label: string; date?: string; sub?: string; tone?: "danger" };

function buildSteps(r: FoiaRequest): Step[] {
  const closedDenied = r.status === "denied" || r.status === "appealed";
  const steps: Step[] = [
    { label: "Drafted", date: r.drafted },
    { label: "Submitted", date: r.submitted },
    { label: "Acknowledged", date: r.acknowledged },
  ];
  if (closedDenied) steps.push({ label: "Denied", date: r.closed, tone: "danger" });
  else steps.push({ label: "Fulfilled", date: r.status === "fulfilled" ? r.closed : undefined, sub: r.due && r.status !== "fulfilled" ? `Due ${formatDate(r.due)}` : undefined });
  if (r.status === "appealed") steps.push({ label: "Appealed", date: r.appealed, sub: r.due ? `Answer due ${formatDate(r.due)}` : undefined });
  return steps;
}

function Timeline({ r }: { r: FoiaRequest }) {
  const steps = buildSteps(r);
  // The step the request is waiting on. An appeal is waiting on its own answer; a fulfilled request waits on nothing.
  const cur = r.status === "appealed" ? steps.length - 1 : steps.findIndex((s) => !s.date);
  return (
    <ol className="m-0 flex list-none flex-col p-0 md:flex-row" aria-label="Request status">
      {steps.map((s, i) => {
        const done = Boolean(s.date);
        const isCurrent = i === cur;
        const last = i === steps.length - 1;
        const next = steps[i + 1];
        return (
          <li
            key={s.label}
            aria-current={isCurrent ? "step" : undefined}
            className={cn("relative flex gap-3 md:flex-1 md:flex-col md:gap-2.5", !last && "pb-6 md:pb-0")}
          >
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 -bottom-1 left-[11px] w-0.5 md:top-[11px] md:right-2 md:bottom-auto md:left-8 md:h-0.5 md:w-auto",
                  next?.date ? "bg-accent-solid" : "bg-border-strong",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                s.tone === "danger" && done
                  ? "border-danger bg-surface"
                  : done && !isCurrent
                    ? "border-accent-solid bg-accent-solid text-white"
                    : done || isCurrent
                      ? "border-accent-solid bg-surface"
                      : "border-border-strong bg-surface",
              )}
            >
              {done && !isCurrent && s.tone !== "danger" ? (
                <Check size={14} strokeWidth={3} aria-hidden />
              ) : (
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    s.tone === "danger" && done ? "bg-danger" : isCurrent ? "bg-accent-solid" : "bg-border-strong",
                  )}
                />
              )}
            </span>
            <div className="min-w-0 pr-3">
              <p className={cn("type-label", done || isCurrent ? "text-heading" : "text-text-3", s.tone === "danger" && done && "text-danger")}>
                {s.label}
                <span className="sr-only-ui">{done ? " (done)" : isCurrent ? " (waiting)" : " (not yet)"}</span>
              </p>
              <p className="type-num-s text-text-3">{s.date ? formatDate(s.date) : "Not yet"}</p>
              {s.sub && <p className="type-caption text-text-3">{s.sub}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ appeal */

function AppealDialog({ r, onClose, onSubmit }: { r: FoiaRequest; onClose: () => void; onSubmit: (grounds: string) => void }) {
  const award = getAward(r.awardId)!;
  const [text, setText] = useState(
    `Delmar Mechanical appeals the denial of ${r.ref} for ${award.solicitation}, ${award.title}. ${r.denialReason ?? ""} Please reconsider and release the requested records, or identify the specific exemption that applies to each page and release any reasonably segregable portions.`,
  );
  return (
    <Dialog
      open
      onClose={onClose}
      title="Appeal this denial"
      description={`This goes to ${award.agency}. Review the grounds and edit them before you send.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!text.trim()} onClick={() => onSubmit(text.trim())}>Submit appeal</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RequesterNotice />
        <div>
          <label htmlFor="appeal-grounds" className="type-label mb-1.5 block text-text-1">Grounds for appeal</label>
          <Textarea id="appeal-grounds" rows={8} value={text} onChange={(e) => setText(e.target.value)} className="type-body-s" />
        </div>
      </div>
    </Dialog>
  );
}
