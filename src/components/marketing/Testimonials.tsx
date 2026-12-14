import { cn } from "@/lib/cn";
import { Container, MK, MK_TYPE } from "./parts";

// TODO: replace with real customer quotes before launch. These are placeholders,
// attributed by role and firm type only (no names, no real companies).
const QUOTES = [
  {
    q: "I used to start Monday by opening eleven portals. Now I open one table and sort by due date.",
    role: "Proposal manager",
    firm: "Mechanical contractor, 60 people, Oklahoma",
  },
  {
    q: "We pass on more bids now, and earlier. The no-bid reasons are written down, so nobody argues about them on Friday.",
    role: "Director of business development",
    firm: "Civil contractor, Arkansas",
  },
  {
    q: "The amendment comparison caught a due date change that our email alert described as “minor revisions.",
    role: "Proposal manager",
    firm: "Facilities services firm, Washington",
  },
  {
    q: "The score shows its math. When it takes nine points off for past performance, I can open the page and see why.",
    role: "Estimator",
    firm: "40-person civil contractor, Nebraska",
  },
  {
    q: "The compliance matrix used to be a midnight job. Now it exists the day we decide to bid.",
    role: "Capture lead",
    firm: "Roofing contractor, Texas",
  },
  {
    q: "School-district bids used to reach us through a friend of a friend. Now they show up the morning they post.",
    role: "Owner",
    firm: "Painting contractor, 12 people, Louisiana",
  },
];


export function Testimonials() {
  const [feat, ...rest] = [QUOTES[1], QUOTES[0], QUOTES[2]];
  return (
    <section id="customers" aria-labelledby="customers-title" className="scroll-mt-20 bg-transparent py-16 md:py-20">
      <Container>
        <p className={MK_TYPE.eyebrow}>Customers</p>
        <h2 id="customers-title" className={cn(MK_TYPE.h2, "mt-3")}>
          What proposal managers say
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <figure className="ui-card flex flex-col justify-between rounded-r7 p-8 md:p-12 lg:col-span-3">
            <div>
              <span aria-hidden="true" className={cn("block h-10 font-sans text-[80px] font-semibold leading-[80px]", MK.quoteMark)}>
                &ldquo;
              </span>
              <blockquote className="mt-6">
                <p className="font-sans text-[24px] font-medium leading-[36px] tracking-[-0.02em] text-heading md:text-[30px] md:leading-[42px]">
                  {feat.q}
                </p>
              </blockquote>
            </div>
            <figcaption className={cn("mt-10 border-t pt-5", MK.quoteRule)}>
              <span className="block font-sans text-[16px] font-semibold leading-6 text-heading">{feat.role}</span>
              <span className="block type-body-s text-text-3">{feat.firm}</span>
            </figcaption>
          </figure>
          <ul className="grid grid-cols-1 gap-6 lg:col-span-2">
            {rest.map((t) => (
              <li key={t.q} className="ui-card p-7">
                <figure>
                  <blockquote>
                    <p className="font-sans text-[17px] leading-[28px] text-text-1">&ldquo;{t.q}&rdquo;</p>
                  </blockquote>
                  <figcaption className={cn("mt-4 border-t pt-4", MK.quoteRule)}>
                    <span className="block font-sans text-[15px] font-semibold leading-6 text-heading">{t.role}</span>
                    <span className="block type-body-s text-text-3">{t.firm}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 type-body-s text-text-3">
          Placeholder quotes, shown by role and firm type. To be replaced with real customer quotes before launch.
        </p>
      </Container>
    </section>
  );
}
