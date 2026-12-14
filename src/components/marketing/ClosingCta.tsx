import Link from "next/link";
import { cn } from "@/lib/cn";
import { Container, MK_TYPE } from "./parts";

const btn = "inline-flex h-12 items-center justify-center rounded-full px-6 hover:no-underline transition-colors duration-[120ms]";

export function ClosingCta() {
  return (
    <section aria-labelledby="closing-title" className="bg-white pb-16 pt-4 md:pb-20">
      <Container>
        <div className="rounded-r7 bg-[linear-gradient(135deg,var(--heading)_0%,var(--accent)_100%)] px-6 py-14 text-center shadow-card md:px-12 md:py-20">
          <h2 id="closing-title" className={cn(MK_TYPE.h2Large, "mx-auto max-w-[900px] !text-white")}>
            <span className="md:block">Your next bid closes in 6 days.</span> <span className="md:block">Start with ten that fit.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[56ch] font-sans text-[18px] leading-7 text-white/90">
            Tell us your NAICS codes, states, and set-asides. Tender shows the ten best open solicitations in a few
            minutes, each with its score and sources.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup" className={cn(btn, MK_TYPE.buttonLg, "bg-white text-accent hover:bg-accent-tint hover:text-accent")}>
              Find bids for my firm
            </Link>
            <Link href="/book-demo" className={cn(btn, MK_TYPE.buttonLg, "border border-white/60 text-white hover:bg-white/10 hover:text-white")}>
              Book a demo
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
