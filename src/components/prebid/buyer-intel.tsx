import { Fact, SectionHead } from "@/components/overview/bits";

type Award = { title: string; winner: string; amount: string; date: string };
type Intel = {
  agency: string;
  awards5y: number;
  smallLocalPct: number;
  typicalAward: string;
  retentionPct: number;
  medianDays: number;
  recent: [Award, Award];
};

// MOCK DATA ONLY. Illustrative numbers for the prototype, not real procurement
// records. Keyed by pre-bid project id; agencies match data.ts.
const intel: Record<string, Intel> = {
  pb1: {
    agency: "Arlington ISD",
    awards5y: 142,
    smallLocalPct: 38,
    typicalAward: "$1.2M",
    retentionPct: 64,
    medianDays: 71,
    recent: [
      { title: "Campus HVAC replacement, Phase 2", winner: "Lone Star Mechanical", amount: "$3.4M", date: "Sep 12, 2026" },
      { title: "Roofing repairs, 6 elementary campuses", winner: "Metroplex Roofing Co.", amount: "$1.1M", date: "Jun 3, 2026" },
    ],
  },
  pb2: {
    agency: "City of Norman",
    awards5y: 96,
    smallLocalPct: 52,
    typicalAward: "$640K",
    retentionPct: 58,
    medianDays: 54,
    recent: [
      { title: "Water main rehabilitation, Zone 4", winner: "Sooner Utility Builders", amount: "$2.2M", date: "Oct 8, 2026" },
      { title: "Sidewalk and ADA ramp program", winner: "Red Dirt Concrete", amount: "$780K", date: "Jul 21, 2026" },
    ],
  },
  pb3: {
    agency: "Louisiana Department of Education",
    awards5y: 61,
    smallLocalPct: 24,
    typicalAward: "$2.8M",
    retentionPct: 71,
    medianDays: 98,
    recent: [
      { title: "Statewide student data platform", winner: "Bayou Data Systems", amount: "$4.9M", date: "Aug 15, 2026" },
      { title: "Assessment scoring services", winner: "Pelican Learning Group", amount: "$2.3M", date: "Feb 27, 2026" },
    ],
  },
  pb4: {
    agency: "Bernalillo County",
    awards5y: 118,
    smallLocalPct: 46,
    typicalAward: "$910K",
    retentionPct: 61,
    medianDays: 63,
    recent: [
      { title: "Detention center roof and envelope", winner: "Rio Grande Builders", amount: "$2.6M", date: "Nov 2, 2026" },
      { title: "Road resurfacing, South Valley", winner: "Enchanted Paving", amount: "$1.4M", date: "Aug 4, 2026" },
    ],
  },
  pb5: {
    agency: "University of North Texas System",
    awards5y: 187,
    smallLocalPct: 31,
    typicalAward: "$1.9M",
    retentionPct: 67,
    medianDays: 84,
    recent: [
      { title: "Residence hall renovation", winner: "Denton Construction Group", amount: "$5.1M", date: "Sep 30, 2026" },
      { title: "Campus network refresh", winner: "Prairie Networks", amount: "$1.7M", date: "Apr 16, 2026" },
    ],
  },
  pb6: {
    agency: "Tulsa Public Schools",
    awards5y: 129,
    smallLocalPct: 43,
    typicalAward: "$1.0M",
    retentionPct: 59,
    medianDays: 66,
    recent: [
      { title: "Bus fleet maintenance facility", winner: "Green Country Builders", amount: "$3.0M", date: "Oct 19, 2026" },
      { title: "Student device lease program", winner: "Arkansas River Tech", amount: "$1.3M", date: "May 12, 2026" },
    ],
  },
};

export function BuyerIntel({ projectId }: { projectId: string }) {
  const d = intel[projectId];
  if (!d) return null;
  const id = `buyer-${projectId}`;
  return (
    <section aria-labelledby={id}>
      <SectionHead id={id} title="Buyer intelligence" meta={d.agency} />
      <dl>
        <Fact label="Awards, last 5 years"><span className="type-num font-semibold">{d.awards5y}</span></Fact>
        <Fact label="Share to small or local firms"><span className="type-num">{d.smallLocalPct}%</span></Fact>
        <Fact label="Typical award size"><span className="type-num">{d.typicalAward}</span></Fact>
        <Fact label="Incumbent retention"><span className="type-num">{d.retentionPct}%</span></Fact>
        <Fact label="Median advertise to award"><span className="type-num">{d.medianDays} days</span></Fact>
      </dl>
      <h3 className="type-body-s mt-4 font-medium text-heading">Recent awards</h3>
      <ul>
        {d.recent.map((a) => (
          <li key={a.title} className="border-b border-border py-3 last:border-b-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="type-body-s font-medium text-heading">{a.title}</p>
              <span className="type-num-s font-semibold text-text-1">{a.amount}</span>
            </div>
            <p className="type-caption text-text-2">
              {a.winner}, <span className="tabular">{a.date}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
