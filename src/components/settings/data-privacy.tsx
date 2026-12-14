"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, Field, ICON, ICON_14, Input, StatusChip } from "@/components/ui";
import { Section, tableWrap, thCls, trCls } from "./section";

const sources = [
  { name: "SAM.gov opportunities", scope: "Federal", cadence: "Every 15 minutes", last: "Dec 6, 7:42 AM", ok: true },
  { name: "Texas SmartBuy and ESBD", scope: "TX state", cadence: "Hourly", last: "Dec 6, 7:42 AM", ok: true },
  { name: "Oklahoma OMES and district boards", scope: "OK state, 61 sources", cadence: "Hourly", last: "Dec 6, 7:42 AM", ok: true },
  { name: "Louisiana LaPAC", scope: "LA state", cadence: "Hourly", last: "Dec 6, 5:10 AM", ok: false },
  { name: "New Mexico procurement portal", scope: "NM state", cadence: "Every 4 hours", last: "Dec 6, 7:41 AM", ok: true },
  { name: "Council minutes and capital plans", scope: "Pre-bid, 214 documents this month", cadence: "Daily", last: "Dec 6, 3:00 AM", ok: true },
];

const PRIVACY = [
  "Your capability statement and past performance are used only to score and summarize for your workspace.",
  "They are not used to train models and are never shown to other firms.",
  "Tender never posts to SAM.gov or contacts an agency on your behalf.",
  "Decision-maker details come from public documents; each shows its source.",
];

export function DataPrivacy() {
  const [exported, setExported] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleted, setDeleted] = useState(false);
  const WS = "Delmar Mechanical";
  const close = () => {
    setConfirm(false);
    setTyped("");
    requestAnimationFrame(() => document.getElementById("dp-del-open")?.focus());
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <Section id="dp-export" icon={<Download {...ICON} />} tone="blue" title="Export" helper="Take your data with you. No call required.">
        <p className="type-body-s max-w-[64ch] text-text-2">
          Pipeline, notes, proposals, alert rules, and the scores behind them, as CSV and DOCX in one ZIP. Large exports are emailed when ready.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => setExported(true)} leftIcon={<Download {...ICON} aria-hidden />}>
            Export workspace data
          </Button>
          <span className="type-caption text-text-3" aria-live="polite">
            {exported ? "Export queued. We will email rmartinez@delmarmechanical.example within 10 minutes." : "No export yet."}
          </span>
        </div>
      </Section>

      <Section id="dp-fresh" title="Source freshness" helper="When each source was last read successfully." flush>
        <div className={tableWrap} role="region" aria-label="Source freshness table" tabIndex={0}>
          <table className="w-full min-w-[600px] text-left">
            <caption className="sr-only-ui">Source freshness</caption>
            <thead>
              <tr>
                <th scope="col" className={thCls}>Source</th>
                <th scope="col" className={thCls}>Checked</th>
                <th scope="col" className={thCls}>Last good read</th>
                <th scope="col" className={cn(thCls, "text-right")}>Status</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.name} className={trCls}>
                  <th scope="row" className="py-2.5 pr-3 pl-3 text-left font-normal">
                    <span className="type-body-s block text-text-1">{s.name}</span>
                    <span className="type-caption text-text-3">{s.scope}</span>
                  </th>
                  <td className="type-body-s px-3 text-text-2">{s.cadence}</td>
                  <td className="type-num px-3 text-text-1">{s.last}</td>
                  <td className="pr-3 pl-3 text-right">
                    {s.ok ? (
                      <StatusChip tone="success" icon={<CheckCircle2 {...ICON_14} />}>Current</StatusChip>
                    ) : (
                      <StatusChip tone="warning" icon={<AlertTriangle {...ICON_14} />}>Delayed</StatusChip>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="dp-priv" icon={<ShieldCheck {...ICON} />} tone="green" title="Privacy" helper="What Tender stores and who can see it.">
        <ul className="space-y-2.5">
          {PRIVACY.map((t) => (
            <li key={t} className="type-body-s flex items-start gap-2.5 text-text-1">
              <Check {...ICON} className="mt-0.5 shrink-0 text-success" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="dp-del" icon={<AlertTriangle {...ICON} />} tone="rose" title="Delete workspace" helper="Owner only. This removes every pursuit, proposal and alert rule.">
        {deleted ? (
          <p className="type-body-s rounded-[16px] bg-chip-warning-bg px-4 py-3 text-chip-warning-fg" role="status">
            Deletion requested for {WS}. You will get an email at rmartinez@delmarmechanical.example with a link to cancel within 7 days.
          </p>
        ) : !confirm ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="type-body-s max-w-[56ch] text-text-2">Deletes the workspace, 14 pursuits, 2 proposals, and all alert rules. Billing stops immediately.</p>
            <Button id="dp-del-open" variant="danger" onClick={() => setConfirm(true)}>
              Delete workspace
            </Button>
          </div>
        ) : (
          <div
            className="rounded-[20px] bg-chip-danger-bg p-5"
            role="group"
            aria-label="Confirm workspace deletion"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
          >
            <p className="type-body-s text-text-1">
              Delete {WS}? Its 14 pursuits, 2 proposal drafts with 14 comments, and 4 alert rules will be removed. This can&apos;t be undone.
            </p>
            <Field label={`Type ${WS} to confirm`} className="mt-3 max-w-[320px]">
              <Input autoFocus autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} />
            </Field>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="danger-solid"
                disabled={typed.trim() !== WS}
                onClick={() => {
                  setDeleted(true);
                  setConfirm(false);
                }}
              >
                Delete workspace permanently
              </Button>
              <Button variant="secondary" onClick={close}>
                Keep workspace
              </Button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
