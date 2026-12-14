import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/marketing/Wordmark";

/**
 * Centered auth layout on the gray page: logo, then the page's heading and white card.
 * `wide` is for two-pane cards (book a demo).
 */
export function AuthShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg bg-[image:var(--bg-gradient)]">
      <main id="main" className="flex flex-1 flex-col items-center px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
        <Wordmark className="mb-8 sm:mb-10" />
        <div className={cn("w-full", wide ? "max-w-[920px]" : "max-w-[480px]")}>{children}</div>
      </main>
      <footer className="px-6 pb-8">
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 type-body-s">
          {[
            { href: "/pricing", label: "Pricing" },
            { href: "/terms", label: "Terms" },
            { href: "/privacy", label: "Privacy" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="font-normal text-text-3 hover:text-text-1">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}

/** Heading centered above a white r4 card, with optional content under the card. */
export function AuthCard({
  title,
  description,
  children,
  after,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  after?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={className}>
      <h1 className="text-center type-display-m text-heading">{title}</h1>
      {description ? <p className="mx-auto mt-2 max-w-[44ch] text-center type-body text-text-2">{description}</p> : null}
      <div className={cn("mt-6 rounded-r7 border border-border bg-surface shadow-raise", bodyClassName ?? "p-6 sm:p-8")}>
        {children}
      </div>
      {after ? <div className="mt-6 text-center type-body-s text-text-2">{after}</div> : null}
    </div>
  );
}
