"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, Clock, FileText, FolderOpen, Plus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDate, formatDateShort } from "@/lib/format";
import {
  Button,
  ICON,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  TableFooter,
  ToastProvider,
  useToast,
} from "@/components/ui";
import { PillTabs, SoftCard, footerSoft, tableInset, thSoft, trSoft } from "@/components/library/soft";
import { FoiaStatusChip, dueTextClass } from "./bits";
import {
  REQUESTS,
  STATUSES,
  createRequest,
  dueInfo,
  getAward,
  lastActivity,
  receivedCount,
  type FoiaRequest,
  type FoiaStatus,
} from "./data";
import { NewRequestDialog, type NewRequestPayload } from "./new-request-dialog";
import { EmptyFiltered, EmptyRequests } from "./states";

type Filter = "all" | FoiaStatus;

/** "Nov 20" within 2026, "Jan 8, 2027" otherwise. Keeps table cells narrow. */
function shortDate(iso: string): string {
  return iso.startsWith("2026") ? formatDateShort(iso) : formatDate(iso);
}

export function FoiaView({ initial = REQUESTS }: { initial?: FoiaRequest[] }) {
  return (
    <ToastProvider>
      <FoiaList initial={initial} />
    </ToastProvider>
  );
}

function FoiaList({ initial }: { initial: FoiaRequest[] }) {
  const toast = useToast();
  const [requests, setRequests] = useState<FoiaRequest[]>(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [dialog, setDialog] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);

  const stats = useMemo(() => {
    const open = requests.filter((r) => r.status !== "fulfilled" && r.status !== "denied");
    const awaiting = requests.filter((r) => r.status === "submitted" || r.status === "acknowledged");
    const overdue = requests.filter((r) => (dueInfo(r).days ?? 0) < 0 && !dueInfo(r).closed && r.due);
    const docs = requests.reduce((a, r) => a + r.files.length, 0);
    const withDocs = requests.filter((r) => r.files.length > 0).length;
    const soonest = awaiting
      .filter((r) => r.due && (dueInfo(r).days ?? -1) >= 0)
      .sort((a, b) => a.due!.localeCompare(b.due!))[0];
    return {
      open: open.length,
      drafting: requests.filter((r) => r.status === "drafting").length,
      appealed: requests.filter((r) => r.status === "appealed").length,
      awaiting: awaiting.length,
      soonest,
      overdue: overdue.length,
      docs,
      withDocs,
    };
  }, [requests]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: requests.length };
    for (const s of STATUSES) c[s.id] = requests.filter((r) => r.status === s.id).length;
    return c;
  }, [requests]);

  const rows = filter === "all" ? requests : requests.filter((r) => r.status === filter);
  const tabs = [{ id: "all", label: "All" }, ...STATUSES.map((s) => ({ id: s.id, label: s.label }))].map((t) => ({
    ...t,
    count: counts[t.id],
  }));

  function create(p: NewRequestPayload) {
    const award = getAward(p.awardId)!;
    const r = createRequest(requests, award, p.docs, p.letter, p.file);
    setRequests((cur) => [r, ...cur]);
    setFilter("all");
    setFresh(r.id);
    setDialog(false);
    toast({
      message: p.file
        ? `${r.ref} submitted to ${award.agency}. The response clock is running.`
        : `${r.ref} saved as a draft. Submit it when the letter is ready.`,
    });
  }

  const activeLabel = filter === "all" ? "All" : STATUSES.find((s) => s.id === filter)!.label;

  return (
    <div className="flex min-h-full min-w-0 flex-col px-4 pb-8 md:px-6 md:pb-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 md:mb-5">
        <p className="type-body-s min-w-0 flex-1 basis-72 text-text-3">
          Ask agencies for the winning proposal, scoresheets and evaluator notes after an award.
        </p>
        <Button variant="primary" leftIcon={<Plus {...ICON} aria-hidden />} onClick={() => setDialog(true)}>
          New request
        </Button>
      </div>

      <div className="grid gap-4 md:gap-6">
        <SoftCard id="foia-glance" title="Requests at a glance" meta="Open, waiting on an agency, received and overdue.">
          <dl className="grid grid-cols-2 gap-1.5 rounded-[24px] bg-bg p-1.5 md:gap-2 md:p-2 lg:grid-cols-4">
            <Stat
              primary
              icon={FolderOpen}
              label="Open requests"
              value={stats.open}
              pill={{ tone: "neutral", text: `${stats.drafting} drafting` }}
              caption={`${stats.appealed} on appeal`}
            />
            <Stat
              icon={Clock}
              label="Awaiting agency response"
              value={stats.awaiting}
              pill={
                stats.soonest
                  ? { tone: "info", text: `Next due ${shortDate(stats.soonest.due!)}` }
                  : { tone: "neutral", text: "None waiting" }
              }
              caption={stats.soonest ? "Soonest response clock" : "Nothing waiting on an agency"}
            />
            <Stat
              icon={FileText}
              label="Documents received"
              value={stats.docs}
              pill={{ tone: stats.docs ? "success" : "neutral", text: `From ${stats.withDocs} ${stats.withDocs === 1 ? "request" : "requests"}` }}
              caption="Files from agencies"
            />
            <Stat
              icon={AlertTriangle}
              label="Overdue"
              value={stats.overdue}
              danger={stats.overdue > 0}
              pill={stats.overdue ? { tone: "danger", text: "Follow up" } : { tone: "success", text: "On time" }}
              caption={stats.overdue ? "Past the response clock" : "None past their clock"}
            />
          </dl>
        </SoftCard>

        <SoftCard
          id="foia-list"
          title="Requests"
          meta={`${rows.length} of ${requests.length} ${requests.length === 1 ? "request" : "requests"} shown`}
          flush
        >
          <PillTabs
            wrap
            label="Filter by status"
            idBase="foia"
            tabs={tabs}
            value={filter}
            onChange={(id) => setFilter(id as Filter)}
            className="mb-3 px-3 md:px-4"
          />
          <div role="tabpanel" id={`foia-panel-${filter}`} aria-labelledby={`foia-tab-${filter}`}>
            {requests.length === 0 ? (
              <EmptyRequests onNew={() => setDialog(true)} />
            ) : rows.length === 0 ? (
              <EmptyFiltered label={activeLabel} onClear={() => setFilter("all")} />
            ) : (
              <>
                <div className="hidden md:block">
                  <RequestTable rows={rows} fresh={fresh} />
                </div>
                <ul className="space-y-2 px-3 pb-3 md:hidden">
                  {rows.map((r) => (
                    <li key={r.id} className="rounded-[20px] bg-bg">
                      <RequestCard r={r} />
                    </li>
                  ))}
                </ul>
                <TableFooter
                  className={footerSoft}
                  summary={`${rows.length} of ${requests.length} ${requests.length === 1 ? "request" : "requests"}`}
                />
              </>
            )}
          </div>
        </SoftCard>
      </div>

      <NewRequestDialog open={dialog} onClose={() => setDialog(false)} onCreate={create} existing={requests} />
    </div>
  );
}

const PILL_TONE = {
  neutral: "bg-chip-neutral-bg text-chip-neutral-fg",
  info: "bg-chip-info-bg text-chip-info-fg",
  success: "bg-chip-success-bg text-chip-success-fg",
  danger: "bg-chip-danger-bg text-chip-danger-fg",
} as const;

/** Stat block in the Overview's language: label, huge numeral, a small tinted pill and a caption. */
function Stat({
  icon: Icon,
  label,
  value,
  pill,
  caption,
  primary,
  danger,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  pill: { tone: keyof typeof PILL_TONE; text: string };
  caption: string;
  primary?: boolean;
  danger?: boolean;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col rounded-[20px] p-3.5 md:p-5", primary && "bg-surface shadow-raise")}>
      <dt className="flex items-start gap-2 text-[13px] leading-5 text-text-2 md:text-[14px]">
        <Icon size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="mt-0.5 shrink-0 text-text-2" />
        <span className="min-w-0">{label}</span>
      </dt>
      <dd
        className={cn(
          "mt-2 block text-[34px] font-medium leading-[1.05] tracking-[-0.04em] tabular-nums md:mt-3 md:text-[48px]",
          danger ? "text-danger" : "text-heading",
        )}
      >
        {value}
      </dd>
      <dd className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className={cn("inline-flex h-6 items-center rounded-full px-2 text-[12px] font-semibold", PILL_TONE[pill.tone])}>{pill.text}</span>
      </dd>
      <dd className="type-caption mt-2 text-text-3">{caption}</dd>
    </div>
  );
}

function DocsCell({ r }: { r: FoiaRequest }) {
  const got = receivedCount(r);
  const held = r.docs.filter((d) => d.state === "withheld").length;
  return (
    <span className="flex flex-col leading-tight">
      <span className="type-num text-text-1">{r.docs.length} requested</span>
      <span className="type-caption text-text-3">
        {r.status === "drafting"
          ? "Not filed"
          : [got > 0 || held === 0 ? `${got} received` : "", held > 0 ? `${held} withheld` : ""].filter(Boolean).join(", ")}
      </span>
    </span>
  );
}

function DueCell({ r }: { r: FoiaRequest }) {
  const info = dueInfo(r);
  return (
    <span className="flex flex-col leading-tight">
      <span className="type-num whitespace-nowrap text-text-1">{r.due ? shortDate(r.due) : "None"}</span>
      <span className={cn("type-caption whitespace-nowrap", dueTextClass(info.tone), info.tone === "danger" && "font-semibold")}>
        {info.label}
      </span>
    </span>
  );
}

function RequestTable({ rows, fresh }: { rows: FoiaRequest[]; fresh: string | null }) {
  const router = useRouter();
  return (
    <Table label="FOIA requests" minWidth="720px" className={tableInset}>
      <THead>
        <tr>
          <TH width="w-[240px]" className={thSoft}>Request</TH>
          <TH width="w-[150px]" className={cn(thSoft, "hidden xl:table-cell")}>Agency</TH>
          <TH width="w-[130px]" className={cn(thSoft, "hidden xl:table-cell")}>Awarded solicitation</TH>
          <TH width="w-[150px]" className={thSoft}>Documents</TH>
          <TH width="w-[120px]" className={thSoft}>Status</TH>
          <TH width="w-[76px]" className={cn(thSoft, "hidden xl:table-cell")}>Filed</TH>
          <TH width="w-[100px]" className={thSoft}>Due</TH>
          <TH width="w-[190px]" className={cn(thSoft, "hidden min-[1400px]:table-cell")}>Last activity</TH>
        </tr>
      </THead>
      <TBody>
        {rows.map((r) => {
          const award = getAward(r.awardId)!;
          const act = lastActivity(r);
          return (
            <TR
              key={r.id}
              interactive
              highlight={fresh === r.id}
              className={cn("h-14!", trSoft)}
              onClick={(e) => {
                if (!(e.target as HTMLElement).closest("a")) router.push(`/foia/${r.id}`);
              }}
            >
              <TD className="max-w-0 py-2">
                <Link href={`/foia/${r.id}`} className="line-clamp-2 type-body-s font-semibold text-text-1 hover:no-underline">
                  {r.title}
                </Link>
                <span className="type-caption mt-0.5 block truncate text-text-3 xl:hidden">
                  <span className="font-mono">{award.solicitation}</span> <span aria-hidden>·</span> {award.agency}
                </span>
              </TD>
              <TD className="hidden max-w-0 py-2 xl:table-cell">
                <span className="line-clamp-2">{award.agency}</span>
              </TD>
              <TD className="hidden py-2 xl:table-cell">
                <span className="flex flex-col leading-tight">
                  <span className="font-mono type-num whitespace-nowrap">{award.solicitation}</span>
                  <span className="type-caption whitespace-nowrap text-text-3">Awarded {shortDate(award.awarded)}</span>
                </span>
              </TD>
              <TD className="py-2"><DocsCell r={r} /></TD>
              <TD className="py-2"><FoiaStatusChip status={r.status} /></TD>
              <TD mono muted={!r.submitted} className="hidden py-2 whitespace-nowrap xl:table-cell">
                {r.submitted ? shortDate(r.submitted) : "Not filed"}
              </TD>
              <TD className="py-2"><DueCell r={r} /></TD>
              <TD className="hidden max-w-0 py-2 min-[1400px]:table-cell">
                <span className="line-clamp-2 type-body-s text-text-1">
                  <span className="text-text-3">{act.from === "agency" ? "Agency: " : "You: "}</span>
                  {act.text}
                  <span className="type-caption whitespace-nowrap text-text-3"> · {shortDate(act.at)}</span>
                </span>
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}

function RequestCard({ r }: { r: FoiaRequest }) {
  const award = getAward(r.awardId)!;
  const act = lastActivity(r);
  const info = dueInfo(r);
  return (
    <div className="px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/foia/${r.id}`} className="type-body-s min-w-0 font-semibold text-text-1 hover:no-underline">
          {r.title}
        </Link>
        <FoiaStatusChip status={r.status} />
      </div>
      <p className="type-caption mt-1 text-text-3">
        {award.agency} <span aria-hidden>·</span> <span className="font-mono">{award.solicitation}</span>
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        <div>
          <dt className="type-caption text-text-3">Documents</dt>
          <dd className="type-num text-text-1">
            {receivedCount(r)} of {r.docs.length} received
          </dd>
        </div>
        <div>
          <dt className="type-caption text-text-3">Due</dt>
          <dd className="type-num text-text-1">
            {r.due ? formatDate(r.due) : "None"}
            <span className={cn("type-caption block", dueTextClass(info.tone), info.tone === "danger" && "font-semibold")}>
              {info.label}
            </span>
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="type-caption text-text-3">Last activity, {formatDate(act.at)}</dt>
          <dd className="type-body-s text-text-1">
            <span className="text-text-3">{act.from === "agency" ? "Agency: " : "You: "}</span>
            {act.text}
          </dd>
        </div>
      </dl>
    </div>
  );
}
