"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, ChevronLeft, CircleAlert, Download, FilePlus2, FileText, X } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Input";
import { ScoreMeter as UiScoreMeter } from "@/components/ui/ScoreMeter";
import { Select } from "@/components/ui/Select";
import { TabPanel } from "@/components/ui/Tabs";
import { ICON, ICON_14 } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  daysUntil,
  formatCurrencyCompact,
  formatCurrencyFull,
  formatDate,
  formatDateTime,
  formatRelativeDays,
  formatSigned,
} from "@/lib/format";
import { COMPANY_PROFILE, scoreBand, type Opportunity, type RequirementStatus } from "@/lib/mock-data";
import { PROPOSALS } from "@/components/proposal/data";
import { Checkbox, Cite, SetAsideTag, StatusChip, SummaryProse } from "./atoms";
import { buyerStats, documentsFor, reqKind, timelineFor, type ReqKind } from "./detail-data";
import { inReview, tierOf } from "./filters";
import { addPursuit, patchOverride, removePursuit, useInbox } from "./inbox-store";
import { Toaster, useToasts } from "./toast";
import { Card, cardLink } from "@/components/overview/bits";
import { PillTabs, SoftCard, selectPill, softHover, softTable, softTh } from "./soft-ui";

const TABS = ["overview", "requirements", "documents", "buyer", "timeline"] as const;
type TabId = (typeof TABS)[number];

const DISMISS_REASONS = [
  { value: "wrong-naics", label: "Outside our NAICS codes" },
  { value: "past-perf", label: "We lack the past performance required" },
  { value: "bonding", label: "Bonding or insurance is out of reach" },
  { value: "capacity", label: "No capacity before the due date" },
  { value: "geography", label: "Too far from our service area" },
  { value: "other", label: "Another reason" },
];

const STATUS_OPTIONS: { value: RequirementStatus; label: string }[] = [
  { value: "Unreviewed", label: "Unreviewed" },
  { value: "Met", label: "Met" },
  { value: "Partial", label: "Partial" },
  { value: "Gap", label: "Gap" },
];

type Row = Opportunity["requirements"][number] & { checked: boolean };

const thCls = cn(softTh, "px-3");

export function OpportunityDetail({ o }: { o: Opportunity }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const rawTab = sp.get("tab");
  const tab: TabId = (TABS as readonly string[]).includes(rawTab ?? "") ? (rawTab as TabId) : "overview";
  const srcParam = Number(sp.get("src")) || null;

  const { items, push, dismiss } = useToasts();
  const inbox = useInbox();
  const ov = inbox.overrides;
  const status: string = ov[o.id]?.status ?? o.status;
  const setStatus = (v: string) => patchOverride(o.id, { status: v === o.status ? undefined : (v as Opportunity["status"] | "Dismissed") });
  const inPipeline = ["Watching", "Bidding", "Submitted"].includes(status) || inbox.pursuits.includes(o.id);
  const archived = status === "Dismissed";
  const lead = archived ? "archived" : inReview(o, ov) ? "review" : tierOf(o, ov) === "cool" ? "" : tierOf(o, ov);
  const [dialog, setDialog] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [reasonErr, setReasonErr] = useState(false);
  const [reqs, setReqs] = useState<Row[]>(() => o.requirements.map((r) => ({ ...r, checked: r.status === "Met" })));
  const [kind, setKind] = useState<"All" | ReqKind>("All");
  const [selectedSrc, setSelectedSrc] = useState<number | null>(srcParam);

  const setTab = (id: string) => {
    const next = new URLSearchParams(sp.toString());
    if (id === "overview") next.delete("tab");
    else next.set("tab", id);
    if (id !== "documents") next.delete("src");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const openSource = (n: number) => {
    setSelectedSrc(n);
    const next = new URLSearchParams(sp.toString());
    next.set("tab", "documents");
    next.set("src", String(n));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const proposal = PROPOSALS.find((p) => p.solicitation === o.solicitationId);
  const days = daysUntil(o.dueDate);
  const soon = days >= 0 && days <= 7;
  const unmet = reqs.filter((r) => r.status === "Gap" || r.status === "Partial").length;
  const docs = documentsFor(o);
  const buyer = buyerStats(o);
  const timeline = timelineFor(o);
  const positives = o.reasons.filter((r) => r.points > 0).sort((a, b) => b.points - a.points);
  const negatives = o.reasons.filter((r) => r.points < 0).sort((a, b) => a.points - b.points);

  const createPursuit = () => {
    const prev = status;
    addPursuit(o.id);
    setStatus("Watching");
    push(
      `Created a pursuit for ${o.solicitationId}. It is under Watching in your pipeline`,
      () => {
        removePursuit(o.id);
        setStatus(prev);
      },
      { label: "View pipeline", href: "/pipeline" },
    );
  };
  const setLead = (v: string) => {
    const prev = ov[o.id];
    const restore = () => patchOverride(o.id, { status: prev?.status, tier: prev?.tier, review: prev?.review });
    if (v === "archived") {
      setStatus("Dismissed");
      push(`Archived ${o.solicitationId}`, restore);
      return;
    }
    patchOverride(o.id, {
      status: archived ? undefined : prev?.status,
      ...(v === "review" ? { review: true } : { tier: v as "hot" | "warm", review: false }),
    });
    push(`Moved ${o.solicitationId} to ${v === "review" ? "In review" : v === "hot" ? "Hot leads" : "Warm leads"}`, restore);
  };
  const confirmDismiss = () => {
    if (!reason) {
      setReasonErr(true);
      return;
    }
    const prev = status;
    setDialog(false);
    patchOverride(o.id, { status: "Dismissed", reason });

    push(`Dismissed ${o.solicitationId}`, () => setStatus(prev));
    setReason("");
    setNote("");
  };

  const shownReqs = reqs.filter((r) => kind === "All" || reqKind(r) === kind);
  const kindCount = (k: ReqKind) => reqs.filter((r) => reqKind(r) === k).length;

  const facts = [
    { k: "Agency", v: <span className="text-text-1">{o.agency}</span>, sub: o.buyerLevel },
    {
      k: "Due",
      v: <span className="type-num text-text-1">{formatDateTime(o.dueDate, o.dueTime)}</span>,
      sub: <span className={soon ? "text-warning" : undefined}>{formatRelativeDays(o.dueDate)}</span>,
    },
    { k: "Estimated value", v: <span>{formatCurrencyFull(o.value)}</span>, sub: formatCurrencyCompact(o.value) },
    { k: "NAICS", v: <span className="type-num text-text-1">{o.naics}</span>, sub: o.naicsTitle },
    { k: "Place of performance", v: <span className="text-text-1">{o.place}</span>, sub: o.setAside },
  ];

  return (
    <div className="max-w-[1600px] px-4 pb-16 md:px-6">
      <Link href="/opportunities" className="type-body-s mb-3 inline-flex items-center gap-1 font-normal text-text-2 hover:text-text-1 md:hidden">
        <ChevronLeft {...ICON_14} /> Opportunities
      </Link>

      <Card as="section" aria-labelledby="opp-title" className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="min-w-0 flex-1 basis-80">
            <p className="type-body-s font-mono text-text-2">{o.solicitationId}</p>
            <h2 id="opp-title" className="type-display-m mt-1 max-w-[44ch] text-heading">{o.title}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusChip>{archived ? "Archived" : status}</StatusChip>
              <SetAsideTag code={o.setAsideCode} />
              {o.amendments > 0 && <StatusChip tone="info">{`Amendment ${o.amendments} issued`}</StatusChip>}
              {soon && <StatusChip tone="warning">{`Due in ${days} days`}</StatusChip>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className={cn("w-[168px]", selectPill)}>
              <Select
                aria-label="Inbox status"
                value={lead}
                onChange={setLead}
                placeholder="Inbox: not tiered"
                options={[
                  { value: "hot", label: "Hot lead" },
                  { value: "warm", label: "Warm lead" },
                  { value: "review", label: "In review" },
                  { value: "archived", label: "Archived" },
                ]}
              />
            </div>
            <Button variant="danger" onClick={() => setDialog(true)} disabled={archived} leftIcon={<X {...ICON} />}>
              Dismiss
            </Button>
            <ButtonLink href={proposal ? `/proposals/${proposal.id}` : "/proposals"} variant="secondary" leftIcon={<FileText {...ICON} />}>
              Start proposal
            </ButtonLink>
            {inPipeline ? (
              <ButtonLink href="/pipeline" variant="secondary" leftIcon={<Check {...ICON} />}>
                In pipeline
              </ButtonLink>
            ) : (
              <Button variant="primary" onClick={createPursuit} disabled={archived}>
                Create pursuit
              </Button>
            )}
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-1.5 rounded-[24px] bg-bg p-1.5 md:gap-2 md:p-2 xl:grid-cols-5">
          {facts.map((f, i) => (
            <div
              key={f.k}
              className={cn("min-w-0 rounded-[20px] px-4 py-3.5 md:px-5 md:py-4", i === 2 && "col-span-2 bg-surface shadow-raise xl:col-span-1")}
            >
              <dt className="type-caption text-text-3">{f.k}</dt>
              <dd className={cn("mt-1 break-words", i === 2 ? "text-[24px] font-medium leading-8 tracking-[-0.03em] tabular-nums text-heading md:text-[26px] md:leading-9" : "type-body-s")}>{f.v}</dd>
              <dd className="type-caption mt-0.5 text-text-3">{f.sub}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <PillTabs
        label="Opportunity sections"
        idBase="opp-detail"
        className="mt-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "requirements", label: "Requirements", count: reqs.length },
          { id: "documents", label: "Documents", count: docs.length },
          { id: "buyer", label: "Buyer" },
          { id: "timeline", label: "Timeline" },
        ]}
      />

      <TabPanel id="overview" value={tab} idBase="opp-detail" className="pt-5">
        <div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4 md:space-y-6">
            <SoftCard id="sum-h" title="Summary" meta={`From ${o.sources.length} sections of the solicitation`}>
              <div>
                <SummaryProse o={o} onOpen={openSource} className="type-body-l max-w-[68ch] text-text-1" />
                <p className="type-caption mt-3 max-w-[68ch] text-text-3">
                  Check {o.sources.map((s) => `[${s.n}]`).join(" ")} before you rely on it.{" "}
                  <button
                    type="button"
                    className="type-caption text-accent hover:text-accent-hover hover:underline"
                    onClick={() => push("Report received. We will recheck this summary against the source sections")}
                  >
                    Report an error
                  </button>
                </p>
              </div>
              <ul className="mt-4">
                {o.sources.map((s) => (
                  <li key={s.n} className="type-body-s flex items-baseline gap-3 border-b border-border py-2.5 last:border-b-0">
                    <span className="type-num-s w-6 shrink-0 font-semibold text-accent">[{s.n}]</span>
                    <span className="min-w-0 flex-1 text-text-2">
                      {s.section}, page <span className="tabular">{s.page}</span>. <span className="text-text-3">{s.document}</span>
                    </span>
                    <button type="button" onClick={() => openSource(s.n)} className="type-caption shrink-0 font-semibold text-accent hover:text-accent-hover hover:underline">
                      Open excerpt
                    </button>
                  </li>
                ))}
              </ul>
            </SoftCard>

            <SoftCard
              id="req-h"
              title="Requirements checklist"
              meta={`${unmet} need attention before you commit`}
              action={
                <button type="button" className={cardLink} onClick={() => setTab("requirements")}>
                  View all <span className="tabular">{reqs.length}</span>
                </button>
              }
            >
              <RequirementsTable rows={reqs.slice(0, 5)} o={o} setReqs={setReqs} onOpen={openSource} />
            </SoftCard>
          </div>

          <aside aria-label="Score and dates" className="min-w-0 space-y-4 md:space-y-6">
            <SoftCard id="win-h" title="Winnability" meta={`${scoreBand(o.score)} fit for ${COMPANY_PROFILE.name}`}>
              <div>
                <UiScoreMeter score={o.score} variant="detail" />
                <h3 className="type-label mt-4 text-heading">Top positive factors</h3>
                <ul className="mt-1">
                  {positives.slice(0, 3).map((r, i) => (
                    <ReasonRow key={i} r={r} o={o} onOpen={openSource} />
                  ))}
                </ul>
                {negatives.length > 0 && (
                  <>
                    <h3 className="type-label mt-4 text-heading">Top negative factors</h3>
                    <ul className="mt-1">
                      {negatives.slice(0, 3).map((r, i) => (
                        <ReasonRow key={i} r={r} o={o} onOpen={openSource} />
                      ))}
                    </ul>
                  </>
                )}
                <details className="mt-4 rounded-[16px] bg-surface-2 px-4 py-3">
                  <summary className="type-caption cursor-pointer font-semibold text-accent">How this is calculated</summary>
                  <p className="type-caption mt-1.5 text-text-2">
                    Each factor adds or subtracts points from a baseline of <span className="tabular">50</span>, and the total is capped at 0 to 100. Factors compare
                    this solicitation with your company profile: NAICS codes, states, contract size, certifications, and past performance. Update the profile in
                    Settings to change the result.
                  </p>
                </details>
              </div>
            </SoftCard>

            <SoftCard id="kd-h" title="Key dates">
              <ul>
                {timeline
                  .filter((t) => !t.label.startsWith("Amendment") && t.label !== "Solicitation posted")
                  .map((t) => (
                    <li key={t.label} className="type-body-s flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-b-0">
                      <span className="text-text-1">{t.label}</span>
                      <span className="shrink-0 text-right">
                        <span className="type-num text-text-1">{t.formatted}</span>{" "}
                        <span className={cn("type-caption", t.days >= 0 && t.days <= 7 ? "text-warning" : "text-text-3")}>{formatRelativeDays(t.date)}</span>
                      </span>
                    </li>
                  ))}
              </ul>
            </SoftCard>

            {o.amendments > 0 && (
              <SoftCard id="am-h" title="Amendments" meta={`${o.amendments} issued`}>
                <ul>
                  {Array.from({ length: o.amendments }, (_, i) => (
                    <li key={i} className="type-body-s flex items-center gap-2 border-b border-border py-2.5 last:border-b-0">
                      <FilePlus2 {...ICON_14} className="text-info" />
                      <span className="flex-1 text-text-1">
                        Amendment <span className="tabular">{i + 1}</span>
                      </span>
                      <button type="button" onClick={() => setTab("documents")} className="type-caption font-semibold text-accent hover:text-accent-hover hover:underline">
                        View file
                      </button>
                    </li>
                  ))}
                </ul>
              </SoftCard>
            )}

            <SoftCard
              id="bs-h"
              title="Buyer"
              action={
                <button type="button" onClick={() => setTab("buyer")} className={cardLink}>
                  More
                </button>
              }
            >
              <div>
                <p className="type-body-s text-text-1">
                  {o.agencyShort} made <span className="tabular font-semibold">{buyer.awards36}</span> awards in 36 months;{" "}
                  <span className="tabular font-semibold">{buyer.smallBizShare}%</span> went to small businesses. Median days to award:{" "}
                  <span className="tabular font-semibold">{buyer.medianDaysToAward}</span>.
                </p>
                <div className="mt-3 rounded-[16px] bg-surface-2 px-4 py-3">
                  <p className="type-caption text-text-3">Contracting officer</p>
                  <p className="type-body-s mt-0.5 text-text-1">
                    {o.contact.name}, <span className="text-text-2">{o.contact.role}</span>
                  </p>
                </div>
              </div>
            </SoftCard>
          </aside>
        </div>
      </TabPanel>

      <TabPanel id="requirements" value={tab} idBase="opp-detail" className="pt-5">
        <SoftCard
          id="reqs-h"
          title={`${reqs.length} requirements extracted`}
          meta="Assign an owner and set a status for each row. Tick the box once the response is drafted."
          action={
            <Button variant="secondary" size="sm" leftIcon={<Download {...ICON_14} />} onClick={() => push("Requirements exported as CSV")}>
              Export checklist
            </Button>
          }
        >
          <div role="group" aria-label="Requirement kind" className="mb-4 flex flex-wrap gap-1.5">
            {(["All", "Mandatory", "Evaluation", "Format"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={cn(
                  "type-caption inline-flex h-8 items-center rounded-full border px-3.5 transition-colors duration-[120ms]",
                  kind === k ? "border-accent-button bg-accent-button font-semibold text-white" : "border-border-strong bg-surface text-text-1 hover:bg-surface-2",
                )}
              >
                {k}
                <span className={cn("type-num-s ml-1.5", kind === k ? "text-white/75" : "text-text-3")}>{k === "All" ? reqs.length : kindCount(k)}</span>
              </button>
            ))}
          </div>
          {shownReqs.length === 0 ? (
            <p className="type-body py-6 text-text-2">No {kind.toLowerCase()} requirements were found in this solicitation.</p>
          ) : (
            <RequirementsTable rows={shownReqs} o={o} setReqs={setReqs} onOpen={openSource} full />
          )}
        </SoftCard>
      </TabPanel>

      <TabPanel id="documents" value={tab} idBase="opp-detail" className="pt-5">
        <div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
          <SoftCard id="doc-h" title={`${docs.length} files`} meta="Collected Dec 6, 7:42 AM ET">
            <div className="overflow-x-auto">
              <table aria-label="Solicitation documents" className={cn(softTable, softHover)}>
                <thead>
                  <tr>
                    <th scope="col" className={cn(thCls, "pl-4")}>File</th>
                    <th scope="col" className={cn(thCls, "hidden sm:table-cell")}>Type</th>
                    <th scope="col" className={cn(thCls, "text-right")}>Pages</th>
                    <th scope="col" className={cn(thCls, "hidden pr-4 md:table-cell")}>Added</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d) => (
                    <tr key={d.name}>
                      <td className="type-body-s h-11 border-b border-border pl-4 pr-3 text-text-1">
                        <span className="flex items-center gap-2">
                          <FileText {...ICON_14} className="shrink-0 text-text-3" />
                          <span className="truncate">{d.name}</span>
                        </span>
                      </td>
                      <td className="type-body-s hidden border-b border-border px-3 text-text-2 sm:table-cell">{d.kind}</td>
                      <td className="type-num border-b border-border px-3 text-right text-text-1">{d.pages ?? "n/a"}</td>
                      <td className="type-num hidden border-b border-border pl-3 pr-4 text-text-2 md:table-cell">{formatDate(d.added)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SoftCard>
          <SoftCard id="ex-h" title="Source excerpts" meta="Each marker in the summary opens the passage it came from.">
            <ul className="-mx-2 space-y-1">
              {o.sources.map((s) => {
                const on = selectedSrc === s.n;
                return (
                  <li key={s.n} className={cn("rounded-[18px] px-3 py-3 transition-colors duration-[120ms]", on && "bg-accent-tint")}>
                    <button
                      type="button"
                      onClick={() => setSelectedSrc(s.n)}
                      aria-expanded={on}
                      className="type-label flex w-full items-baseline gap-2 text-left text-heading"
                    >
                      <span className="type-num-s font-semibold text-accent">[{s.n}]</span>
                      <span>{s.section}</span>
                      <span className="type-caption ml-auto shrink-0 text-text-3">
                        page <span className="tabular">{s.page}</span>
                      </span>
                    </button>
                    <p className={cn("type-body-s mt-2 rounded-[14px] px-3 py-2", on ? "bg-surface text-text-1" : "bg-surface-2 text-text-2")}>{s.quote}</p>
                    <p className="type-caption mt-1.5 text-text-3">{s.document}</p>
                  </li>
                );
              })}
            </ul>
          </SoftCard>
        </div>
      </TabPanel>

      <TabPanel id="buyer" value={tab} idBase="opp-detail" className="pt-5">
        <div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <SoftCard id="by-h" title={o.agency} meta={`${o.buyerLevel}. Figures cover the last 36 months of award notices.`}>
            <dl className="grid grid-cols-2 gap-1.5 rounded-[24px] bg-bg p-1.5 md:grid-cols-4 md:gap-2 md:p-2">
              {[
                ["Awards, 36 months", String(buyer.awards36)],
                ["To small business", `${buyer.smallBizShare}%`],
                ["Median award", formatCurrencyCompact(buyer.medianAward)],
                ["Median days to award", String(buyer.medianDaysToAward)],
              ].map(([k, v], i) => (
                <div key={k} className={cn("rounded-[20px] px-4 py-3.5 md:px-5 md:py-4", i === 2 && "bg-surface shadow-raise")}>
                  <dt className="type-caption text-text-3">{k}</dt>
                  <dd className="mt-1 text-[24px] font-medium leading-8 tracking-[-0.03em] tabular-nums text-heading md:text-[28px] md:leading-9">{v}</dd>
                </div>
              ))}
            </dl>
            <ul className="type-body mt-5 max-w-[68ch] list-disc space-y-2 pl-5 text-text-1 marker:text-text-3">
              <li>
                Recent solicitations here drew an average of <span className="tabular font-semibold">{buyer.avgBidders}</span> bids.
              </li>
              <li>{buyer.incumbent ? "An incumbent is named in the background section. Plan for a price-to-win conversation." : "No incumbent is named in the solicitation."}</li>
            </ul>
          </SoftCard>
          <SoftCard as="aside" id="ct-h" title="Contact">
            <div>
              <p className="type-body font-semibold text-text-1">{o.contact.name}</p>
              <p className="type-caption text-text-3">
                {o.contact.role}, {o.agencyShort}
              </p>
              <p className="type-caption mt-3 rounded-[16px] bg-surface-2 px-4 py-3 text-text-3">Send questions to the contact above before the Questions due date.</p>
            </div>
          </SoftCard>
        </div>
      </TabPanel>

      <TabPanel id="timeline" value={tab} idBase="opp-detail" className="pt-5">
        <SoftCard id="tl-h" title="Timeline" meta={`${timeline.length} events`} className="max-w-3xl">
          <ol>
            {timeline.map((t, i) => (
              <li key={`${t.label}-${i}`} className="flex items-baseline gap-4 border-b border-border py-2.5 last:border-b-0">
                <span className="type-num w-[104px] shrink-0 text-text-1">{t.formatted}</span>
                <span className="type-body-s flex-1 text-text-1">{t.label}</span>
                <span className={cn("type-caption shrink-0", t.days >= 0 && t.days <= 7 ? "text-warning" : "text-text-3")}>{formatRelativeDays(t.date)}</span>
              </li>
            ))}
          </ol>
        </SoftCard>
      </TabPanel>

      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title={`Dismiss ${o.solicitationId}?`}
        description="It leaves your feed and stops alerts. Your reason helps tune future scores. Restore it from Archived in your inbox."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(false)}>
              Cancel
            </Button>
            <Button variant="danger-solid" onClick={confirmDismiss}>
              Dismiss opportunity
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Reason" required error={reasonErr ? "Choose a reason so we can tune your scores." : undefined}>
            <Select
              value={reason}
              onChange={(v) => {
                setReason(v);
                setReasonErr(false);
              }}
              options={DISMISS_REASONS}
              placeholder="Choose a reason"
            />
          </Field>
          <Field label="Note" help="Optional. Visible to your team.">
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Dialog>
      <Toaster items={items} dismiss={dismiss} />
    </div>
  );
}

function ReasonRow({ r, o, onOpen }: { r: Opportunity["reasons"][number]; o: Opportunity; onOpen: (n: number) => void }) {
  return (
    <li className="type-body-s flex items-start gap-2 border-t border-border py-2 first:border-t-0">
      <span className={cn("type-num w-8 shrink-0 text-right font-semibold", r.points > 0 ? "text-success" : "text-warning")}>{formatSigned(r.points)}</span>
      {r.points > 0 ? (
        <Check {...ICON_14} className="mt-[3px] shrink-0 text-success" aria-label="Raises score" />
      ) : (
        <CircleAlert {...ICON_14} className="mt-[3px] shrink-0 text-warning" aria-label="Lowers score" />
      )}
      <span className="min-w-0 flex-1 text-text-1">
        {r.text}
        {r.sourceN && <Cite n={r.sourceN} sources={o.sources} onOpen={onOpen} />}
      </span>
    </li>
  );
}

function RequirementsTable({
  rows,
  o,
  setReqs,
  onOpen,
  full,
}: {
  rows: Row[];
  o: Opportunity;
  setReqs: React.Dispatch<React.SetStateAction<Row[]>>;
  onOpen: (n: number) => void;
  full?: boolean;
}) {
  const patch = (id: string, p: Partial<Row>) => setReqs((l) => l.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const th = thCls;
  return (
    <div className="overflow-x-auto">
      <table aria-label="Requirements checklist" className={cn(softTable, softHover, "min-w-[680px]")}>
        <thead>
          <tr>
            <th scope="col" className={cn(th, "w-12 pl-4 pr-0")}>
              <span className="sr-only-ui">Done</span>
            </th>
            <th scope="col" className={cn(th, "w-14")}>Clause</th>
            <th scope="col" className={th}>Requirement</th>
            {full && <th scope="col" className={cn(th, "hidden w-24 md:table-cell")}>Kind</th>}
            <th scope="col" className={cn(th, "w-14")}>Source</th>
            <th scope="col" className={cn(th, "w-[116px]")}>Status</th>
            <th scope="col" className={cn(th, "w-[148px] pr-4")}>Owner</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="border-b border-border py-2.5 pl-4 align-top">
                <Checkbox checked={r.checked} onChange={(c) => patch(r.id, { checked: c })} label={`Mark ${r.ref} done`} />
              </td>
              <td className="type-num-s border-b border-border px-3 py-2.5 align-top text-text-2"><span className="font-mono">{r.ref}</span></td>
              <td className="type-body-s border-b border-border px-3 py-2.5 align-top text-text-1">
                <span className={r.checked ? "text-text-2" : undefined}>{r.text}</span>
                <span className="type-caption block text-text-3">{r.mandatory ? "Required" : "Scored"}</span>
              </td>
              {full && <td className="type-caption hidden border-b border-border px-3 py-2.5 align-top text-text-2 md:table-cell">{reqKind(r)}</td>}
              <td className="border-b border-border px-3 py-2.5 align-top">
                <Cite n={r.sourceN} sources={o.sources} onOpen={onOpen} />
              </td>
              <td className="border-b border-border px-3 py-2 align-top">
                {full ? (
                  <Select size="sm" className={selectPill} aria-label={`Status for ${r.ref}`} value={r.status} onChange={(v) => patch(r.id, { status: v as RequirementStatus })} options={STATUS_OPTIONS} />
                ) : (
                  <StatusChip>{r.status}</StatusChip>
                )}
              </td>
              <td className="border-b border-border py-2 pl-3 pr-4 align-top">
                <Select
                  size="sm"
                  className={selectPill}
                  aria-label={`Owner for ${r.ref}`}
                  value={r.owner ?? ""}
                  onChange={(v) => patch(r.id, { owner: v || null })}
                  placeholder="Unassigned"
                  options={[{ value: "", label: "Unassigned" }, ...COMPANY_PROFILE.team.map((m) => ({ value: m.initials, label: `${m.initials}  ${m.name}` }))]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
