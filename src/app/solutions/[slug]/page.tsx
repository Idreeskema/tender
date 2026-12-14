import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { Journey } from "@/components/marketing/Journey";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { MarketingHeader } from "@/components/marketing/MarketingHeader";
import { getSolution, SOLUTIONS } from "@/components/marketing/modules";
import { Container, MiniChip, MK, MK_TYPE } from "@/components/marketing/parts";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getSolution(slug);
  return s ? { title: s.name, description: s.lead } : {};
}

export default async function SolutionPage({ params }: Props) {
  const { slug } = await params;
  const s = getSolution(slug);
  if (!s) notFound();

  return (
    <>
      <MarketingHeader />
      <main id="main" tabIndex={-1}>
        <section className="bg-transparent py-16 md:py-24">
          <Container>
            <div className="flex flex-wrap gap-2">
              {s.stages.map((st) => (
                <MiniChip key={st} tone="accent">{st}</MiniChip>
              ))}
            </div>
            <h1 className={cn(MK_TYPE.h1, "mt-5 max-w-[16ch] lg:max-w-[18ch]")}>{s.title}</h1>
            <p className={cn(MK_TYPE.lead, "mt-6 max-w-[62ch] text-text-2")}>{s.lead}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/book-demo"
                className={cn("inline-flex h-12 items-center justify-center rounded-full px-6 hover:no-underline hover:text-white", MK.inkButton, MK_TYPE.buttonLg)}
              >
                Book a demo
              </Link>
              <Link
                href={s.appHref}
                className={cn("inline-flex h-12 items-center justify-center gap-1.5 rounded-full px-6 hover:no-underline", MK.outlineButton, MK_TYPE.buttonLg)}
              >
                {s.explore}
                <ArrowRight size={18} strokeWidth={1.75} absoluteStrokeWidth aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>

        {s.sections.map((sec, i) => (
          <section
            key={sec.id}
            id={sec.id}
            aria-labelledby={`${sec.id}-title`}
            className={cn("scroll-mt-20 py-16 md:py-20", i % 2 === 0 ? "bg-white/50" : "bg-transparent")}
          >
            <Container>
              <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div>
                  <p className={MK_TYPE.eyebrow}>{sec.name}</p>
                  <h2 id={`${sec.id}-title`} className={cn(MK_TYPE.h2, "mt-3")}>{sec.title}</h2>
                  <p className={cn(MK_TYPE.lead, "mt-5 text-text-2")}>{sec.body}</p>
                </div>
                <ul className={cn("ui-card space-y-4 self-start p-7", "")}>
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3">
                      <Check size={18} strokeWidth={1.75} absoluteStrokeWidth aria-hidden="true" className="mt-1 shrink-0 text-accent" />
                      <span className={cn(MK_TYPE.cardBody, "text-text")}>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Container>
          </section>
        ))}

        <Journey />
        <ClosingCta />
      </main>
      <MarketingFooter />
    </>
  );
}
