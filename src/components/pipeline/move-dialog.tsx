"use client";

import { useEffect, useState } from "react";
import { formatCurrencyFull } from "@/lib/format";
import { Button, Dialog, Field, Input, Select, Textarea } from "@/components/ui";
import { NO_BID_REASONS, stageLabel, type Deal, type Stage } from "./data";

export type MoveExtra = { reason?: string; note?: string; award?: number };

const REASON_OPTIONS = NO_BID_REASONS.map((r) => ({ value: r, label: r }));

/** Confirms the two moves that need a detail: a No-bid reason, or the award value for Won. */
export function MoveDialog({
  deal,
  to,
  onCancel,
  onConfirm,
}: {
  deal: Deal;
  to: Stage;
  onCancel: () => void;
  onConfirm: (extra: MoveExtra) => void;
}) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [award, setAward] = useState(String(deal.value));
  const [touched, setTouched] = useState(false);
  const isNoBid = to === "nobid";
  const awardNum = Number(award.replace(/[^0-9.]/g, ""));
  const reasonErr = isNoBid && touched && !reason;
  const awardErr = !isNoBid && touched && !(awardNum > 0);

  // Select has no autofocus hook; move focus to it once the dialog has placed its own focus.
  useEffect(() => {
    if (!isNoBid) return;
    const id = requestAnimationFrame(() => document.getElementById("move-reason")?.focus());
    return () => cancelAnimationFrame(id);
  }, [isNoBid]);

  return (
    <Dialog
      open
      onClose={onCancel}
      title={isNoBid ? "Move to No-bid" : `Mark as ${stageLabel(to)}`}
      description={deal.title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" type="submit" form="move-form">Move to {stageLabel(to)}</Button>
        </>
      }
    >
      <form
        id="move-form"
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (isNoBid ? !reason : !(awardNum > 0)) return;
          onConfirm(isNoBid ? { reason, note } : { award: awardNum });
        }}
      >
        {isNoBid ? (
          <>
            <Field
              label="Reason"
              required
              error={reasonErr ? "Choose a reason so the team can see why this was passed." : undefined}
            >
              <Select id="move-reason" options={REASON_OPTIONS} value={reason} onChange={setReason} placeholder="Select a reason" />
            </Field>
            <Field label="Note" help="Optional. Added to the deal's notes and activity.">
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" />
            </Field>
          </>
        ) : (
          <Field
            label="Award value in dollars"
            required
            help={awardErr ? undefined : `Estimated value was ${formatCurrencyFull(deal.value)}.`}
            error={awardErr ? "Enter the awarded amount as a number greater than zero." : undefined}
          >
            <Input
              data-autofocus
              inputMode="numeric"
              value={award}
              onChange={(e) => setAward(e.target.value)}
              leftIcon={<span className="type-num text-text-3">$</span>}
              className="tabular"
            />
          </Field>
        )}
      </form>
    </Dialog>
  );
}
