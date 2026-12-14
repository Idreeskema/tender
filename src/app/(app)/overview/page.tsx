import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Briefing } from "@/components/overview/briefing";
import { Card } from "@/components/overview/bits";
import { dueWeeks } from "@/components/overview/data";
import { DueWeekChart } from "@/components/overview/due-week-chart";
import { NewMatches } from "@/components/overview/matches";
import { PillLink, SoftHeader } from "@/components/overview/soft";
import { PipelineOverview } from "@/components/overview/pipeline-overview";
import { KpiRow } from "@/components/overview/kpis";
import { StageDonut } from "@/components/overview/stage-donut";
import { CoverageCard } from "@/components/overview/status-panels";

export const metadata: Metadata = { title: "Overview" };

/**
 * Reading order: the briefing, the KPI row, the primary due-week chart (2/3) beside new matches (1/3), then the pipeline
 * by stage (2/3) beside the stage donut (1/3), then data freshness. The layout answers to the width of the content column (container
 * queries), not the window, because the sidebar takes a variable share of it. Below the two-column width the
 * matches come before the pipeline, as a morning read wants them.
 */
export default function OverviewPage() {
  const total = dueWeeks.reduce((a, d) => a + d.count, 0);
  const peak = dueWeeks.reduce((a, d) => (d.count > a.count ? d : a));
  const low = dueWeeks.reduce((a, d) => (d.count < a.count ? d : a));
  const average = Math.round(total / dueWeeks.length);

  return (
    <div className="@container max-w-[1600px] px-4 pb-8 md:px-6 md:pb-10">
      <div className="grid gap-6 @4xl:grid-cols-12">
        <Briefing className="order-0 @4xl:order-none @4xl:col-span-12" />

        <KpiRow className="order-0 @4xl:order-none @4xl:col-span-12" />

        <Card aria-labelledby="week-h" className="order-3 p-6 md:p-8 @4xl:order-none @4xl:col-span-8">
          <SoftHeader id="week-h" title="Bids closing by week" meta="Next 8 weeks" action={<PillLink href="/opportunities?sort=due&dir=asc">By due date</PillLink>} />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] tabular-nums text-heading">{total}</span>
            <span className="ui-delta">
              <ArrowUpRight size={12} strokeWidth={2} absoluteStrokeWidth aria-hidden />
              {peak.count} peak
            </span>
            <span className="type-body-s text-text-2">bids close in the next 8 weeks</span>
          </div>
          <p className="type-body-s mb-6 mt-2 max-w-[70ch] text-text-2">
            The week of {peak.week} is your heaviest: {peak.count} bids close, {peak.count - average} more than a typical week. Use the lighter week of{" "}
            {low.week} ({low.count} bids) to decide which ones you will pursue.
          </p>
          <DueWeekChart />
        </Card>

        <NewMatches className="order-1 @4xl:order-none @4xl:col-span-4" />

        <PipelineOverview className="order-3 @4xl:order-none @4xl:col-span-8" />
        <StageDonut className="order-3 @4xl:order-none @4xl:col-span-4" />

        <CoverageCard className="order-4 @4xl:order-none @4xl:col-span-12" />
      </div>
    </div>
  );
}
