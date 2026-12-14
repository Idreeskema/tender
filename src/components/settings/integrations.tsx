"use client";

import { useState, type ReactNode } from "react";
import { CalendarClock, Hash, Mail } from "lucide-react";
import { Button, ICON_20, StatusChip, Switch } from "@/components/ui";
import { Section } from "./section";

function Row({
  icon,
  name,
  status,
  desc,
  detail,
  control,
}: {
  icon: ReactNode;
  name: string;
  status?: ReactNode;
  desc: ReactNode;
  detail?: ReactNode;
  control: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 rounded-[20px] px-3 py-4 transition-colors duration-[120ms] hover:bg-bg md:px-4">
      <div className="flex min-w-0 flex-1 basis-64 gap-3">
        <span className="mt-0.5 ui-tile ui-tile-slate" aria-hidden>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="type-label flex flex-wrap items-center gap-2 text-heading">
            {name}
            {status}
          </p>
          <p className="type-body-s mt-0.5 max-w-[56ch] text-text-2">{desc}</p>
          {detail ? <p className="type-caption mt-1 text-text-3">{detail}</p> : null}
        </div>
      </div>
      <div className="shrink-0 pl-[52px] sm:pl-0">{control}</div>
    </li>
  );
}

export function Integrations() {
  const [slack, setSlack] = useState(true);
  const [cal, setCal] = useState(false);
  const [email, setEmail] = useState(true);

  return (
    <Section
      id="int-h"
      title="Connected apps"
      helper="Tender asks only for permission to post messages and create events. It never reads your messages or calendar."
      flush
    >
      <ul className="px-3 md:px-4">
        <Row
          icon={<Hash {...ICON_20} />}
          name="Slack"
          status={slack ? <StatusChip tone="success">Connected</StatusChip> : <StatusChip tone="neutral">Not connected</StatusChip>}
          desc={slack ? "Posting to #bids in the Delmar workspace. Instant alert rules and amendment notices." : "Send instant alerts and amendment notices to a channel."}
          detail={slack ? "Connected by Rosa Martinez, Oct 8, 2026" : undefined}
          control={
            <Button variant={slack ? "secondary" : "primary"} size="sm" onClick={() => setSlack(!slack)}>
              {slack ? "Disconnect" : "Connect"}
            </Button>
          }
        />
        <Row
          icon={<CalendarClock {...ICON_20} />}
          name="Calendar"
          status={cal ? <StatusChip tone="success">Connected</StatusChip> : <StatusChip tone="neutral">Not connected</StatusChip>}
          desc="Add proposal due dates, site visits, and question deadlines to Google or Outlook calendars."
          control={
            <Button variant={cal ? "secondary" : "primary"} size="sm" onClick={() => setCal(!cal)}>
              {cal ? "Disconnect" : "Connect"}
            </Button>
          }
        />
        <Row
          icon={<Mail {...ICON_20} />}
          name="Email"
          desc={
            <>
              Alerts and digests go to <span className="text-text-1">rmartinez@delmarmechanical.example</span>. Turn off to pause all email without deleting rules.
            </>
          }
          control={<Switch aria-label="Email delivery" checked={email} onChange={setEmail} />}
        />
      </ul>
    </Section>
  );
}
