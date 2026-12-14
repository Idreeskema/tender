"use client";

import { useState, type ReactNode } from "react";
import { Bell, Download, Inbox, ListFilter, Search, Settings2 } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import {
  BulkBar,
  Button,
  ButtonLink,
  Checkbox,
  ChipMultiSelect,
  Citation,
  Dialog,
  Divider,
  Drawer,
  DueDate,
  EmptyState,
  ErrorPanel,
  Field,
  ICON,
  ICON_20,
  Input,
  Kbd,
  Radio,
  RadioGroup,
  ScoreMeter,
  ScoreReasons,
  Select,
  SetAsideTag,
  Skeleton,
  SkeletonRows,
  Stepper,
  StatusChip,
  Switch,
  Table,
  TableFooter,
  TabPanel,
  Tabs,
  TBody,
  TD,
  TH,
  THead,
  TitleCell,
  Textarea,
  Tooltip,
  TR,
  useToast,
  withCount,
  type SortDirection,
  type StatusName,
} from "@/components/ui";
import { formatCurrencyCompact, formatCurrencyFull } from "@/lib/format";
import {
  AGENCY_TYPE_OPTIONS,
  OPPORTUNITIES,
  US_STATES,
  getOpportunity,
} from "@/lib/mock-data";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-8">
      <h2 className="type-title-m mb-4 text-text-1">{title}</h2>
      {children}
    </section>
  );
}

const STATUSES: StatusName[] = [
  "Watching", "Bidding", "Open", "No-bid", "Submitted", "Won", "Lost",
  "Due in 7 days", "Overdue", "Amendment issued", "Met", "Partial", "Gap", "Unreviewed",
];

export function KitchenSink() {
  const toast = useToast();
  const [text, setText] = useState("");
  const [sel, setSel] = useState("30");
  const [chips, setChips] = useState<string[]>(["236220", "237990"]);
  const [states, setStates] = useState<string[]>(["TX", "OK", "LA", "NM"]);
  const [check, setCheck] = useState(true);
  const [radio, setRadio] = useState("daily");
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState("overview");
  const [step, setStep] = useState(1);
  const [drawer, setDrawer] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [rows, setRows] = useState<string[]>([OPPORTUNITIES[1].id]);
  const [loading, setLoading] = useState(false);

  const levee = getOpportunity("w912dq-27-r-0041")!;
  const sorted = [...OPPORTUNITIES].sort((a, b) => (sortDir === "asc" ? a.dueDate.localeCompare(b.dueDate) : b.dueDate.localeCompare(a.dueDate)));

  return (
    <div className="mx-auto w-full max-w-[1100px] px-6 pb-24 pt-10">
      <header className="flex items-center justify-between pb-8">
        <Logo size="marketing" />
        <p className="type-caption text-text-3">Foundation kitchen sink (temporary)</p>
      </header>
      <h1 className="type-display-l mb-2 text-text-1">Federal, state, and school-district bids, read for you</h1>
      <p className="type-body-l max-w-[56ch] text-text-2">
        Tender reads every solicitation, pulls out what it requires, and tells you which ones fit your firm.
        Every claim carries a source <Citation source={levee.sources[1]} href="#" />.
      </p>

      <Section title="Type scale and tokens">
        <div className="grid gap-3">
          <p className="type-display-xl">display-xl Geist 44/52</p>
          <p className="type-display-m">display-m Opportunity title</p>
          <p className="type-title-l">title-l App page title</p>
          <p className="type-body">body: Geist 15/24 default UI text</p>
          <p className="type-body-s">body-s: table cells 14/20</p>
          <p className="type-caption text-text-3">caption: meta and helper 12/16</p>
          <p className="type-num-l">num-l $4.2M</p>
          <p className="type-num">num W912DQ-27-R-0041 NAICS 237990 Dec 12, 2026 0O</p>
          <div className="flex flex-wrap gap-2">
            {["bg", "surface", "surface-2", "border", "border-strong", "text-1", "text-2", "text-3", "accent", "accent-tint", "success", "warning", "danger", "info"].map((c) => (
              <span key={c} className="type-caption flex items-center gap-2 border border-border bg-surface px-2 py-1">
                <span className="h-3 w-3 border border-border" style={{ background: `var(--${c})` }} />
                {c}
              </span>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Find bids for my firm</Button>
          <Button variant="secondary" leftIcon={<Download {...ICON} />}>Export CSV</Button>
          <Button variant="ghost" leftIcon={<ListFilter {...ICON} />}>Filters (3)</Button>
          <Button variant="link">View all requirements</Button>
          <Button variant="danger">No-bid</Button>
          <Button variant="danger-solid">Delete proposal</Button>
          <Button variant="primary" disabled>Disabled</Button>
          <Button
            variant="primary"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1600);
            }}
          >
            Save changes
          </Button>
          <Button variant="secondary" size="sm">Small</Button>
          <Button variant="secondary" size="lg">Large</Button>
          <Tooltip content="Alerts">
            <Button variant="ghost" iconOnly aria-label="Alerts"><Bell {...ICON} /></Button>
          </Tooltip>
          <Button variant="ghost" iconOnly aria-label="Settings"><Settings2 {...ICON} /></Button>
          <ButtonLink href="#" variant="secondary">Link as button</ButtonLink>
        </div>
      </Section>

      <Section title="Forms">
        <div className="grid max-w-[560px] gap-5">
          <Field label="Work email" required help="We never post to SAM.gov on your behalf.">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="name@company.com" />
          </Field>
          <Field label="Search" help="Press / to focus.">
            <Input leftIcon={<Search {...ICON} />} rightSlot={<Kbd>/</Kbd>} placeholder="Search solicitations, agencies, NAICS" />
          </Field>
          <Field label="Company name" error="Enter your company's legal name, as it appears in SAM.gov.">
            <Input defaultValue="" />
          </Field>
          <Field label="UEI (read-only)">
            <Input readOnly value="K7QNR4M2TD91" className="font-mono" />
          </Field>
          <Field label="Disabled field">
            <Input disabled value="Disabled" />
          </Field>
          <Field label="Due date">
            <Select options={[{ value: "7", label: "Next 7 days" }, { value: "30", label: "Next 30 days" }, { value: "60", label: "Next 60 days" }, { value: "any", label: "Any time" }]} value={sel} onChange={setSel} />
          </Field>
          <Field label="Agency type">
            <Select options={AGENCY_TYPE_OPTIONS} value="" onChange={() => {}} placeholder="Any agency type" />
          </Field>
          <Field label={withCount("NAICS codes", chips.length)} help="Up to 15 codes.">
            <ChipMultiSelect
              value={chips}
              onChange={setChips}
              max={15}
              placeholder="Search NAICS code or title"
              options={[
                { value: "236220", label: "Commercial building construction", hint: "236220" },
                { value: "237990", label: "Other heavy and civil engineering", hint: "237990" },
                { value: "238220", label: "Plumbing, heating, and A/C", hint: "238220" },
                { value: "541512", label: "Computer systems design", hint: "541512" },
                { value: "561720", label: "Janitorial services", hint: "561720" },
              ]}
            />
          </Field>
          <Field label="Capability statement">
            <Textarea placeholder="Paste your capability statement (optional)" />
          </Field>
          <Checkbox label="Include federal work performed outside the US" checked={check} onChange={(e) => setCheck(e.target.checked)} />
          <Checkbox label="Indeterminate" indeterminate />
          <RadioGroup
            legend="Digest frequency"
            value={radio}
            onChange={setRadio}
            options={[{ value: "instant", label: "Instant" }, { value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }]}
            orientation="horizontal"
          />
          <Radio name="solo" label="Standalone radio" defaultChecked />
          <Switch checked={on} onChange={setOn} label={on ? "Daily alert on" : "Daily alert off"} />
        </div>
        <div className="mt-8 max-w-[760px]">
          <p className="type-label mb-2 text-text-1">{withCount("States", states.length)}</p>
          <ChipMultiSelect
            variant="grid"
            chipText="value"
            aria-label="States"
            value={states}
            onChange={setStates}
            options={US_STATES.map((s) => ({ value: s.code, label: s.name, group: s.region }))}
          />
        </div>
      </Section>

      <Section title="Status chips, score meter, citations">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => <StatusChip key={s} status={s} />)}
          <StatusChip tone="info" dot>Q&amp;A open</StatusChip>
          <SetAsideTag>SB</SetAsideTag>
          <SetAsideTag>8(a)</SetAsideTag>
          <SetAsideTag>SDVOSB</SetAsideTag>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          {[91, 62, 31, 12].map((s) => <ScoreMeter key={s} score={s} />)}
        </div>
        <div className="mt-6 grid max-w-[640px] gap-6 md:grid-cols-2">
          <ScoreMeter variant="detail" score={levee.score} />
          <ScoreReasons reasons={levee.reasons} sources={levee.sources} />
        </div>
      </Section>

      <Section title="Stepper">
        <Stepper current={step} onStepClick={setStep} aria-label="Sign-up progress" />
        <div className="mt-4 flex gap-2">
          <Button size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button>
          <Button size="sm" variant="primary" onClick={() => setStep((s) => Math.min(4, s + 1))}>Continue</Button>
        </div>
      </Section>

      <Section title="Tabs">
        <Tabs
          aria-label="Opportunity sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "requirements", label: "Requirements", count: 14 },
            { id: "documents", label: "Documents", count: 9 },
            { id: "qa", label: "Q&A", count: 6 },
          ]}
        />
        <TabPanel id="overview" value={tab} className="py-4 type-body text-text-2">Overview panel.</TabPanel>
        <TabPanel id="requirements" value={tab} className="py-4 type-body text-text-2">Requirements panel.</TabPanel>
        <TabPanel id="documents" value={tab} className="py-4 type-body text-text-2">Documents panel.</TabPanel>
        <TabPanel id="qa" value={tab} className="py-4 type-body text-text-2">Q&amp;A panel.</TabPanel>
      </Section>

      <Section title="Table">
        <div className="border border-border">
          {rows.length > 0 && (
            <BulkBar count={rows.length}>
              <Button size="sm" variant="secondary">Watch</Button>
              <Button size="sm" variant="ghost" onClick={() => setRows([])}>Clear</Button>
            </BulkBar>
          )}
          <Table label="Opportunities" maxHeight="420px" minWidth="860px">
            <THead>
              <TR>
                <TH width="w-10"><Checkbox aria-label="Select all" checked={rows.length === sorted.length} indeterminate={rows.length > 0 && rows.length < sorted.length} onChange={(e) => setRows(e.target.checked ? sorted.map((o) => o.id) : [])} /></TH>
                <TH align="right" width="w-28">Score</TH>
                <TH>Title and agency</TH>
                <TH width="w-36" sort={sortDir} onSort={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}>Due</TH>
                <TH align="right" width="w-24">Value</TH>
                <TH width="w-24">Set-aside</TH>
                <TH width="w-28">Status</TH>
              </TR>
            </THead>
            <TBody>
              {sorted.map((o) => (
                <TR key={o.id} selected={rows.includes(o.id)} interactive>
                  <TD><Checkbox aria-label={`Select ${o.title}`} checked={rows.includes(o.id)} onChange={() => setRows((r) => (r.includes(o.id) ? r.filter((x) => x !== o.id) : [...r, o.id]))} /></TD>
                  <TD align="right"><ScoreMeter score={o.score} /></TD>
                  <TD truncate><TitleCell title={o.title} subtitle={`${o.agencyShort}, ${o.solicitationId}`} /></TD>
                  <TD><DueDate date={o.dueDate} /></TD>
                  <TD align="right" mono>{formatCurrencyCompact(o.value)}</TD>
                  <TD>{o.setAsideCode && o.setAsideCode !== "Local" ? <SetAsideTag>{o.setAsideCode}</SetAsideTag> : <span className="text-text-3">None</span>}</TD>
                  <TD><StatusChip status={o.status} /></TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <TableFooter summary={`1 to ${sorted.length} of 1,284`} keyHint />
        </div>
      </Section>

      <Section title="Layers">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setDrawer(true)}>Open drawer</Button>
          <Button onClick={() => setDialog(true)}>Open dialog</Button>
          <Button onClick={() => toast({ message: "Moved to No-bid.", actionLabel: "Undo" })}>Show toast</Button>
        </div>
        <Drawer
          open={drawer}
          onClose={() => setDrawer(false)}
          eyebrow={levee.solicitationId}
          title={levee.title}
          actions={<Button size="sm">Watch</Button>}
          footer={<div className="flex gap-2"><Button variant="primary">Move to Bid</Button><Button variant="danger">No-bid</Button></div>}
        >
          <div className="grid gap-4 p-4">
            <ScoreMeter variant="detail" score={levee.score} />
            <p className="type-body-l text-text-1">
              {levee.summary.map((s, i) => (
                <span key={i}>
                  {s.text}{" "}
                  {s.cites?.map((n) => <Citation key={n} source={levee.sources.find((x) => x.n === n)!} />)}{" "}
                </span>
              ))}
            </p>
            <p className="type-num text-text-2">{formatCurrencyFull(levee.value)}</p>
          </div>
        </Drawer>
        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          role="alertdialog"
          title="Delete this proposal?"
          description="Its draft and 14 comments will be removed. This can't be undone."
          footer={<><Button onClick={() => setDialog(false)}>Cancel</Button><Button variant="danger-solid" onClick={() => setDialog(false)}>Delete proposal</Button></>}
        />
      </Section>

      <Section title="States">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-border bg-surface">
            <EmptyState
              icon={<Inbox {...ICON_20} />}
              title="No opportunities match these filters"
              description="Widen the NAICS list or remove the set-aside filter."
              action={<Button variant="primary">Clear filters</Button>}
            />
          </div>
          <ErrorPanel title="Couldn't load SAM.gov results" action={<Button size="sm">Retry</Button>}>
            The request timed out. Your filters are saved.
          </ErrorPanel>
        </div>
        <div className="mt-6 border border-border">
          <SkeletonRows rows={3} delayMs={0} />
        </div>
        <div className="mt-6 flex items-center gap-4">
          <Skeleton className="w-40" />
          <Divider orientation="vertical" className="h-4" />
          <LogoMark size={16} />
          <Kbd>Esc</Kbd>
          <Kbd>Enter</Kbd>
        </div>
      </Section>
    </div>
  );
}
