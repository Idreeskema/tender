"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BellOff, Hash, Mail, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Switch } from "@/components/overview/switch";
import { Button } from "@/components/ui";
import { Card, Chip, Field, Score, SetAside, iconProps, iconSm, inputCls } from "@/components/overview/bits";
import { SoftHeader } from "@/components/overview/soft";
import { PillTabs, SoftCard, Toolbar, softHover, softTable, softTh, tintPill } from "@/components/opportunities/soft-ui";
import {
  SET_ASIDE_CHOICES,
  STATE_CHOICES,
  digestSections,
  initialMuted,
  initialRules,
  type Cadence,
  type Channel,
  type Rule,
} from "./data";

function criteria(r: Rule): string {
  const parts = [`Score ${r.threshold}+`];
  if (r.states.length) parts.push(r.states.join(", "));
  if (r.keywords.length) parts.push(`keywords: ${r.keywords.join(", ")}`);
  if (r.setAsides.length) parts.push(r.setAsides.join(", "));
  return parts.join("; ");
}

function ToggleChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "type-num-s inline-flex h-8 min-w-11 items-center justify-center rounded-full border px-3 transition-colors duration-[120ms]",
        on ? "border-accent-button bg-accent-button font-semibold text-white" : "border-border-strong bg-surface text-text-1 hover:bg-surface-2",
      )}
    >
      {children}
    </button>
  );
}

function RuleBuilder({ onSave, onCancel }: { onSave: (r: Rule) => void; onCancel: () => void }) {
  const uid = useId();
  const [name, setName] = useState("");
  const [threshold, setThreshold] = useState(75);
  const [states, setStates] = useState<string[]>(["TX", "OK"]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [kw, setKw] = useState("");
  const [setAsides, setSetAsides] = useState<string[]>([]);
  const [channel, setChannel] = useState<Channel>("Email");
  const [cadence, setCadence] = useState<Cadence>("Daily digest");
  const [digestTime, setDigestTime] = useState("7:00 AM");
  const [err, setErr] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const toggle = (list: string[], v: string, set: (n: string[]) => void) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  // Estimate only: scales with threshold and breadth of the rule.
  const est = Math.max(
    0,
    Math.round(((100 - threshold) / 30) * (states.length || 12) * 1.8 * (setAsides.length ? 0.6 : 1) * (keywords.length ? 0.5 : 1)),
  );

  function addKw() {
    const v = kw.trim().toLowerCase();
    if (v && !keywords.includes(v)) setKeywords([...keywords, v]);
    setKw("");
  }
  function onKwKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addKw();
    }
  }
  function save() {
    if (!name.trim()) {
      nameRef.current?.focus();
      setErr("Name this rule so you can find it in the list, for example \"Texas schools under $5M\".");
      return;
    }
    onSave({
      id: `r${Date.now()}`,
      name: name.trim(),
      threshold,
      states,
      keywords,
      setAsides,
      channel,
      cadence,
      last: "Not run yet",
      weekly: est,
      on: true,
    });
  }

  return (
    <Card aria-labelledby={`${uid}-h`} className="mb-5 p-5 md:mb-6 md:p-6">
      <SoftHeader id={`${uid}-h`} title="New alert rule" meta="Matches are checked every 15 minutes against every source in your states." />
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">

        <Field label="Rule name (required)" htmlFor={`${uid}-name`}>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            className={cn(inputCls, "rounded-full!")}
            value={name}
            onChange={(e) => { setName(e.target.value); setErr(""); }}
            aria-invalid={!!err}
            aria-describedby={err ? `${uid}-name-err` : undefined}
          />
          {err ? <p id={`${uid}-name-err`} role="alert" className="type-caption mt-1 text-danger">{err}</p> : null}
        </Field>

        <div>
          <label htmlFor={`${uid}-score`} className="type-label mb-1.5 flex items-baseline justify-between text-text-1">
            <span>Minimum winnability score</span>
            <span className="type-num font-semibold text-accent">{threshold}</span>
          </label>
          <input
            id={`${uid}-score`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="h-9 w-full accent-[var(--accent-solid)]"
            aria-describedby={`${uid}-score-help`}
          />
          <p id={`${uid}-score-help`} className="type-caption text-text-3">
            Only solicitations scoring {threshold} or higher trigger this rule. 75 and above is Strong.
          </p>
        </div>

        <fieldset className="min-w-0">
          <legend className="type-label mb-1.5 text-text-1">States ({states.length})</legend>
          <div className="flex flex-wrap gap-1.5">
            {STATE_CHOICES.map((s) => (
              <ToggleChip key={s} on={states.includes(s)} onClick={() => toggle(states, s, setStates)}>{s}</ToggleChip>
            ))}
          </div>
          <p className="type-caption mt-1 text-text-3">Leave all off to match every state in your profile.</p>
        </fieldset>

        <div>
          <label htmlFor={`${uid}-kw`} className="type-label mb-1.5 block text-text-1">Keywords</label>
          <div className="flex gap-2">
            <input id={`${uid}-kw`} className={cn(inputCls, "rounded-full!")} value={kw} onChange={(e) => setKw(e.target.value)} onKeyDown={onKwKey} placeholder="roof, boiler, switchgear" />
            <Button variant="secondary" leftIcon={<Plus {...iconProps} aria-hidden />} onClick={addKw}>
              Add
            </Button>
          </div>
          {keywords.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {keywords.map((k) => (
                <li key={k} className={tintPill}>
                  {k}
                  <button type="button" aria-label={`Remove keyword ${k}`} onClick={() => setKeywords(keywords.filter((x) => x !== k))} className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-surface/60">
                    <X size={12} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="type-caption mt-1 text-text-3">Matched against title and the full solicitation text.</p>
          )}
        </div>

        <fieldset>
          <legend className="type-label mb-1.5 text-text-1">Set-asides</legend>
          <div className="flex flex-wrap gap-1.5">
            {SET_ASIDE_CHOICES.map((s) => (
              <ToggleChip key={s} on={setAsides.includes(s)} onClick={() => toggle(setAsides, s, setSetAsides)}>{s}</ToggleChip>
            ))}
          </div>
          <p className="type-caption mt-1 text-text-3">Limit to solicitations reserved for these programs.</p>
        </fieldset>

        <fieldset>
          <legend className="type-label mb-1.5 text-text-1">Channel</legend>
          <div className="flex gap-4">
            {(["Email", "Slack"] as Channel[]).map((c) => (
              <label key={c} className="type-body inline-flex items-center gap-2">
                <input type="radio" name={`${uid}-ch`} checked={channel === c} onChange={() => setChannel(c)} className="h-4 w-4 accent-[var(--accent-solid)]" />
                {c === "Email" ? <Mail {...iconProps} aria-hidden className="text-text-2" /> : <Hash {...iconProps} aria-hidden className="text-text-2" />}
                {c}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="type-label mb-1.5 text-text-1">Delivery</legend>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {(["Instant", "Daily digest"] as Cadence[]).map((c) => (
              <label key={c} className="type-body inline-flex items-center gap-2">
                <input type="radio" name={`${uid}-cad`} checked={cadence === c} onChange={() => setCadence(c)} className="h-4 w-4 accent-[var(--accent-solid)]" />
                {c}
              </label>
            ))}
            {cadence === "Daily digest" ? (
              <span className="inline-flex items-center gap-2">
                <label htmlFor={`${uid}-time`} className="type-body-s text-text-2">at</label>
                <select id={`${uid}-time`} value={digestTime} onChange={(e) => setDigestTime(e.target.value)} className={cn(inputCls, "h-8! w-auto! rounded-full! pl-3 pr-8")}>
                  {["6:00 AM", "7:00 AM", "8:00 AM", "12:00 PM", "4:00 PM"].map((t) => <option key={t}>{t}</option>)}
                </select>
                <span className="type-caption text-text-3">ET</span>
              </span>
            ) : (
              <span className="type-caption text-text-3">Sent within 15 minutes of detection.</span>
            )}
          </div>
        </fieldset>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-surface-2 px-5 py-3">
        <p className="type-body-s text-text-2" aria-live="polite">
          Estimate: about <span className="tabular font-semibold text-text-1">{est}</span> alerts per week, based on the last 30 days.
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={save}>Save rule</Button>
        </div>
      </div>
    </Card>
  );
}

const th = softTh;
const td = "border-b border-border";

function RulesTable({ rules, setRules }: { rules: Rule[]; setRules: (r: Rule[]) => void }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label="Alert rules table" tabIndex={0}>
      <table className={cn(softTable, softHover, "md:min-w-[860px]")}>
        <caption className="sr-only-ui">Alert rules</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(th, "pl-4 pr-3")}>Name</th>
            <th scope="col" className={cn(th, "hidden pr-3 md:table-cell")}>Criteria</th>
            <th scope="col" className={cn(th, "hidden pr-3 md:table-cell")}>Channel</th>
            <th scope="col" className={cn(th, "hidden pr-3 md:table-cell")}>Delivery</th>
            <th scope="col" className={cn(th, "hidden pr-4 text-right md:table-cell")}>Per week</th>
            <th scope="col" className={cn(th, "hidden pr-3 md:table-cell")}>Last sent</th>
            <th scope="col" className={cn(th, "pr-4 text-right")}>On</th>
          </tr>
        </thead>
        <tbody>
          {rules.map((r) => (
            <tr key={r.id} className={cn(!r.on && "text-text-3")}>
              <th scope="row" className={cn(td, "type-body-s py-3 pl-4 pr-3 text-left font-medium", r.on ? "text-heading" : "text-text-3")}>
                {r.name}
                <span className="type-caption mt-0.5 block text-text-3 md:hidden">
                  {criteria(r)}. {r.channel}, {r.cadence.toLowerCase()}, about {r.weekly} a week.
                </span>
              </th>
              <td className={cn(td, "type-body-s hidden max-w-[320px] py-3 pr-3 text-text-2 md:table-cell")}>{criteria(r)}</td>
              <td className={cn(td, "type-body-s hidden whitespace-nowrap pr-3 md:table-cell")}>
                <span className="inline-flex items-center gap-1.5">
                  {r.channel === "Email" ? <Mail {...iconSm} aria-hidden className="text-text-3" /> : <Hash {...iconSm} aria-hidden className="text-text-3" />}
                  {r.channel}
                </span>
              </td>
              <td className={cn(td, "type-body-s hidden whitespace-nowrap pr-3 md:table-cell")}>{r.cadence}</td>
              <td className={cn(td, "type-num hidden pr-4 text-right md:table-cell")}>{r.weekly}</td>
              <td className={cn(td, "type-num hidden whitespace-nowrap pr-3 text-text-2 md:table-cell")}>{r.last}</td>
              <td className={cn(td, "pr-4 text-right")}>
                <Switch label={`${r.name}`} checked={r.on} onChange={(v) => setRules(rules.map((x) => (x.id === r.id ? { ...x, on: v } : x)))} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DigestPreview() {
  return (
    <div className="grid gap-4 md:gap-6 xl:grid-cols-[minmax(0,680px)_minmax(0,1fr)]">
      <Card as="article" aria-label="Digest email preview" className="overflow-hidden">
        <header className="m-2 rounded-[20px] bg-surface-2 px-5 py-4 md:m-3">
          <p className="type-caption text-text-3">To rmartinez@delmarmechanical.example</p>
          <p className="type-label mt-0.5 text-heading">Tender digest: 3 new matches and 1 amendment</p>
          <p className="type-caption mt-0.5 text-text-3">Sunday, Dec 6, 2026, 7:00 AM ET. Sent by rule: Texas schools under $5M</p>
        </header>
        <div className="space-y-6 px-5 pb-5 pt-4 md:px-6 md:pb-6">
          {digestSections.map((s) => (
            <section key={s.title}>
              <h3 className="type-title-m pb-2 text-heading">{s.title}</h3>
              <ul>
                {s.rows.map((r) => (
                  <li key={r.title} className="grid grid-cols-[1fr_auto] items-start gap-x-4 border-b border-border py-3 last:border-b-0">
                    <div className="min-w-0">
                      <p className="type-body-s font-medium text-heading">{r.title}</p>
                      <p className="type-caption mt-0.5 text-text-3">{r.meta}</p>
                      <p className="type-caption mt-1 text-text-2">{r.why}</p>
                    </div>
                    <Score value={r.score} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section>
            <h3 className="type-title-m pb-2 text-heading">Amendment</h3>
            <p className="type-body-s text-text-1">
              <span className="font-mono">W912DQ-27-R-0041</span>, Amendment 2. Proposals due moved from <span className="tabular">Jan 15</span> to{" "}
              <span className="tabular">Jan 22, 2027</span>. Bid bond raised from 10% to 20%.
            </p>
          </section>
          <p className="type-caption rounded-[16px] bg-surface-2 px-4 py-3 text-text-3">
            Scores come from your company profile. Open any item to see the source passages behind its score.
          </p>
        </div>
      </Card>
      <SoftCard as="aside" id="digest-about" title="What goes in a digest" className="h-fit">
        <div className="type-body-s space-y-3 text-text-2">
          <p>One email per day at the time you choose. It lists new matches above each rule threshold, amendments to solicitations you follow, and deadlines in the next 7 days. Nothing is sent on days with no changes.</p>
          <p>Instant rules send a single short message per solicitation and are never added to the digest.</p>
        </div>
      </SoftCard>
    </div>
  );
}

export function AlertsView() {
  const [tab, setTab] = useState("rules");
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [muted, setMuted] = useState(initialMuted);
  const [building, setBuilding] = useState(false);

  return (
    <div className="max-w-[1600px] px-4 pb-8 md:px-6 md:pb-10">
      <Toolbar
        caption={`${rules.filter((r) => r.on).length} of ${rules.length} rules on. Delivery to rmartinez@delmarmechanical.example and #bids in Slack.`}
      >
        {!building ? (
          <Button variant="primary" leftIcon={<Plus {...iconProps} aria-hidden />} onClick={() => { setBuilding(true); setTab("rules"); }}>
            New alert rule
          </Button>
        ) : null}
      </Toolbar>
      <PillTabs
        idBase="alerts"
        label="Alerts sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "rules", label: "Rules", count: rules.length },
          { id: "digest", label: "Digest preview" },
          { id: "muted", label: "Muted", count: muted.length },
        ]}
      />

      {tab === "rules" ? (
        <div role="tabpanel" id="alerts-panel-rules" aria-labelledby="alerts-tab-rules" className="pt-5">
          {building ? (
            <RuleBuilder
              onCancel={() => setBuilding(false)}
              onSave={(r) => { setRules([r, ...rules]); setBuilding(false); }}
            />
          ) : null}
          <SoftCard id="rules-h" title="Alert rules" meta="Per week is an estimate from the last 30 days. Last sent times are Eastern.">
            {rules.length ? (
              <RulesTable rules={rules} setRules={setRules} />
            ) : (
              <div className="rounded-[20px] bg-surface-2 px-5 py-8">
                <h3 className="type-title-m text-heading">No alert rules yet</h3>
                <p className="type-body-s mt-1 text-text-2">Create a rule to get new matches by email or Slack.</p>
              </div>
            )}
          </SoftCard>
        </div>
      ) : null}

      {tab === "digest" ? (
        <div role="tabpanel" id="alerts-panel-digest" aria-labelledby="alerts-tab-digest" className="pt-5">
          <DigestPreview />
        </div>
      ) : null}

      {tab === "muted" ? (
        <div role="tabpanel" id="alerts-panel-muted" aria-labelledby="alerts-tab-muted" className="pt-5">
          <SoftCard id="muted-h" title="Muted items" meta="Muted items still appear in Opportunities. They are only left out of alerts and digests.">
            {muted.length ? (
              <div className="overflow-x-auto" role="region" aria-label="Muted items table" tabIndex={0}>
                <table className={cn(softTable, softHover, "min-w-[760px]")}>
                  <caption className="sr-only-ui">Muted items</caption>
                  <thead>
                    <tr>
                      <th scope="col" className={cn(th, "pl-4 pr-3")}>Muted</th>
                      <th scope="col" className={cn(th, "pr-3")}>Type</th>
                      <th scope="col" className={cn(th, "pr-3")}>Reason</th>
                      <th scope="col" className={cn(th, "pr-3")}>Duration</th>
                      <th scope="col" className={cn(th, "pr-3")}>Muted by</th>
                      <th scope="col" className={cn(th, "pr-4 text-right")}><span className="sr-only-ui">Action</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {muted.map((m) => (
                      <tr key={m.id}>
                        <th scope="row" className={cn(td, "type-body-s py-3 pl-4 pr-3 text-left font-medium text-heading")}>{m.label}</th>
                        <td className={cn(td, "pr-3")}>{m.kind === "Keyword" ? <SetAside>{m.kind}</SetAside> : <Chip>{m.kind}</Chip>}</td>
                        <td className={cn(td, "type-body-s pr-3 text-text-2")}>{m.detail}</td>
                        <td className={cn(td, "type-body-s pr-3 text-text-2")}>{m.until}</td>
                        <td className={cn(td, "type-body-s pr-3 text-text-2")}>{m.by}</td>
                        <td className={cn(td, "pr-4 text-right")}>
                          <Button variant="ghost" size="sm" onClick={() => setMuted(muted.filter((x) => x.id !== m.id))}>Unmute</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[20px] bg-surface-2 px-5 py-8">
                <BellOff {...iconProps} size={20} className="text-text-2" aria-hidden />
                <h3 className="type-title-m mt-2 text-heading">Nothing is muted</h3>
                <p className="type-body-s mt-1 text-text-2">Mute a solicitation, agency, or keyword from any alert to stop seeing it here.</p>
              </div>
            )}
          </SoftCard>
        </div>
      ) : null}
    </div>
  );
}
