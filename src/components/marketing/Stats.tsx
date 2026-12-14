import { CountUp } from "./Motion";
import { Container, MK_TYPE } from "./parts";

// TODO: placeholder figures. Replace with live coverage numbers before launch.
const STATS = [
  { node: <CountUp value={11214} />, label: "active solicitations tracked today" },
  { node: <CountUp value={38.6} decimals={1} prefix="$" suffix="B" />, label: "in open estimated value" },
  { node: <CountUp value={15} suffix=" min" />, label: "between checks of every source" },
];

export function Stats() {
  return (
    <section aria-label="Tender coverage today" className="pb-10">
      <Container>
        <dl className="ui-card grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-start gap-1 px-8 py-6">
              <dt className="text-[15px] leading-6 text-text-2">{s.label}</dt>
              <dd className="font-sans text-[36px] font-semibold leading-10 tracking-[-0.03em] tabular-nums text-heading">{s.node}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
