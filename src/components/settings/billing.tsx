import { Download } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ICON_14, StatusChip } from "@/components/ui";
import { Section, tableWrap, thCls, trCls } from "./section";

const invoices = [
  { id: "INV-2026-1204", date: "Dec 4, 2026", amount: "$249.00", status: "Paid" },
  { id: "INV-2026-1104", date: "Nov 4, 2026", amount: "$249.00", status: "Paid" },
  { id: "INV-2026-1004", date: "Oct 4, 2026", amount: "$249.00", status: "Paid" },
  { id: "INV-2026-0904", date: "Sep 4, 2026", amount: "$249.00", status: "Paid" },
  { id: "INV-2026-0804", date: "Aug 4, 2026", amount: "$310.00", status: "Paid" },
];

function Meter({ label, used, cap, unit }: { label: string; used: number; cap: number; unit: string }) {
  const pct = Math.round((used / cap) * 100);
  const id = `meter-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-baseline justify-between gap-3">
        <span className="type-label text-text-1" id={id}>
          {label}
        </span>
        <span className="type-num text-text-1">
          {used.toLocaleString("en-US")} <span className="text-text-3">of {cap.toLocaleString("en-US")} {unit}</span>
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={used}
        aria-valuetext={`${used} of ${cap} ${unit}, ${pct} percent`}
        className="relative mt-2.5 h-2.5 overflow-hidden rounded-full bg-meter-track"
      >
        <span className={cn("absolute inset-y-0 left-0 block rounded-full", pct >= 90 ? "bg-warning" : "bg-accent-solid")} style={{ width: `${pct}%` }} />
      </div>
      <p className="type-caption mt-1 text-text-3">{pct}% used</p>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <dt className="type-body-s text-text-2">{label}</dt>
      <dd className="type-body-s text-right text-text-1">{children}</dd>
    </div>
  );
}

export function Billing() {
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
        <Section
          id="bill-plan"
          title="Plan"
          helper="Cancel at any time; access continues to the end of the paid period."
          footer={
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm">Change plan</Button>
              <Button variant="secondary" size="sm">Update card</Button>
            </div>
          }
        >
          <div className="mb-4 flex items-baseline gap-2">
            <span className="text-[40px] leading-[1.05] font-medium tracking-[-0.04em] tabular-nums text-heading">$249</span>
            <span className="type-body-s text-text-2">per month, Capture plan</span>
          </div>
          <dl className="divide-y divide-border">
            <Fact label="Seats">
              <span className="type-num">5</span> of <span className="type-num">5</span> used
            </Fact>
            <Fact label="Billing">
              Monthly, card ending <span className="type-num">4417</span>
            </Fact>
            <Fact label="Next invoice">
              <span className="type-num">Jan 4, 2027</span>, <span className="type-num">$249.00</span>
            </Fact>
          </dl>
        </Section>

        <Section id="bill-usage" title="Usage this period" helper="Dec 4 to Jan 3. Credits reset Jan 4, 2027.">
          <div className="divide-y divide-border">
            <Meter label="AI credits" used={1420} cap={2000} unit="credits" />
            <Meter label="Proposal workspaces" used={2} cap={3} unit="active" />
            <Meter label="Saved searches" used={6} cap={25} unit="searches" />
          </div>
          <p className="type-caption mt-4 text-text-3">
            One credit is spent each time Tender reads a solicitation in full for your firm (summary, requirements, score). At this pace you will use about <span className="type-num-s">1,950</span> before the reset.
          </p>
        </Section>
      </div>

      <Section
        id="bill-inv"
        title="Invoices"
        helper="Last 5. Aug 4 included $61.00 for 2 extra seats, removed Aug 19."
        flush
      >
        <div className={tableWrap} role="region" aria-label="Invoices table" tabIndex={0}>
          <table className="w-full min-w-[520px] text-left">
            <caption className="sr-only-ui">Invoices</caption>
            <thead>
              <tr>
                <th scope="col" className={thCls}>Invoice</th>
                <th scope="col" className={thCls}>Date</th>
                <th scope="col" className={cn(thCls, "text-right")}>Amount</th>
                <th scope="col" className={thCls}>Status</th>
                <th scope="col" className={cn(thCls, "text-right")}><span className="sr-only-ui">Download</span></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id} className={cn(trCls, "h-12")}>
                  <th scope="row" className="type-num-s pl-3 text-left font-mono font-normal text-text-1">{i.id}</th>
                  <td className="type-num px-3 text-text-2">{i.date}</td>
                  <td className="type-num px-3 text-right font-semibold text-heading">{i.amount}</td>
                  <td className="px-3"><StatusChip tone="success">{i.status}</StatusChip></td>
                  <td className="pr-2 text-right">
                    <Button variant="ghost" size="sm" className="text-accent!" leftIcon={<Download {...ICON_14} aria-hidden />} aria-label={`Download PDF for ${i.id}`}>
                      PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}

