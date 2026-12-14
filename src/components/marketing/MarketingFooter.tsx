import Link from "next/link";
import { cn } from "@/lib/cn";
import { SOLUTIONS } from "./modules";
import { MK } from "./parts";
import { Wordmark } from "./Wordmark";

const COLUMNS = [
  {
    title: "Solutions",
    links: SOLUTIONS.map((m) => ({ href: `/solutions/${m.slug}`, label: m.name })),
  },
  {
    title: "Quick links",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/#customers", label: "Customers" },
      { href: "/book-demo", label: "Book a demo" },
      { href: "/login", label: "Log in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

/** Deep navy footer. Directly follows the closing CTA on the landing page. */
export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-white text-heading">
      <div className="mx-auto max-w-[1248px] px-6 pb-10 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Wordmark />
            <p className={cn("mt-5 max-w-[30ch] font-sans text-[15px] leading-6", MK.onNavyMuted)}>
              Government and education bids, read for you and ranked by whether your firm can win them.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-[1.4fr_1fr_1fr] lg:col-span-6">
            {COLUMNS.map((c) => (
              <div key={c.title}>
                <h2 className="font-sans text-[18px] font-semibold leading-6 text-heading">{c.title}</h2>
                <ul className="mt-5 space-y-4">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className={cn("font-sans text-[16px] font-semibold leading-6 hover:text-heading", MK.onNavyMuted)}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="lg:col-span-3">
            <p className={cn("font-sans text-[16px] font-semibold leading-6", MK.onNavyMuted)}>
              Serving contractors in all 50 states
            </p>
            <div className={cn("mt-5 rounded-[12px] p-6", MK.navyRaised)}>
              <p className="font-sans text-[16px] font-semibold leading-6 text-heading">Questions? Email us at</p>
              <a
                href="mailto:hello@tender.example"
                className={cn("mt-1 inline-block break-all font-sans text-[20px] font-semibold leading-7 hover:text-heading", MK.onNavyLink)}
              >
                hello@tender.example
              </a>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "mt-16 flex flex-col gap-2 border-t pt-8 sm:flex-row sm:items-center sm:justify-between",
            MK.onNavyRule,
          )}
        >
          <p className="font-sans text-[16px] font-semibold leading-6 text-heading">&copy; 2026 Tender</p>
          <p className={cn("type-body-s", MK.onNavyMuted)}>
            Not affiliated with SAM.gov or any government agency. Data as of Dec 6, 2026, 7:42 AM ET.
          </p>
        </div>
      </div>
    </footer>
  );
}
