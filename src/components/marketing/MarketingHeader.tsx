"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useOutsideClick } from "@/components/ui/use-layer";
import { cn } from "@/lib/cn";
import { Wordmark } from "./Wordmark";
import { SOLUTIONS } from "./modules";
import { MK, MK_TYPE } from "./parts";

const NAV = [
  { href: "/#customers", label: "Customers" },
  { href: "/pricing", label: "Pricing" },
];

const linkCls =
  "font-sans text-[16px] leading-6 font-normal text-text-2 hover:text-heading hover:no-underline transition-colors duration-[120ms] aria-[current=page]:text-heading aria-[current=page]:font-semibold";

const btnBase = "h-11 items-center justify-center rounded-full px-4 whitespace-nowrap hover:no-underline transition-colors duration-[120ms]";

function SolutionsMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useOutsideClick(wrap, () => setOpen(false), open);

  return (
    <div
      ref={wrap}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          btn.current?.focus();
        }
      }}
    >
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls="solutions-menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(linkCls, "inline-flex items-center gap-1", open && "text-heading")}
      >
        Solutions
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          absoluteStrokeWidth
          aria-hidden="true"
          className={cn("transition-transform duration-150", open && "rotate-180")}
        />
      </button>
      {open && (
        <div
          id="solutions-menu"
          className="absolute left-1/2 top-full z-popover mt-3 w-[360px] -translate-x-1/2 rounded-r6 bg-surface p-2 shadow-l1 animate-popover-in"
        >
          <ul>
            {SOLUTIONS.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/solutions/${m.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 rounded-r3 px-3 py-2.5 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-focus-ring hover:no-underline"
                >
                  <span className="ui-tile ui-tile-blue !h-9 !w-9 !rounded-r2"><m.icon size={18} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" /></span>
                  <span>
                    <span className="block type-label text-heading">{m.name}</span>
                    <span className="block type-caption text-text-3">{m.short}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function MarketingHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-bar bg-transparent pt-3 backdrop-blur-sm">
      <div className="mx-auto grid h-[64px] max-w-[1248px] grid-cols-[minmax(0,1fr)_auto] items-center px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <Wordmark className="justify-self-start" />

        <nav aria-label="Primary" className="ui-pill items-center !gap-9 !px-8 !py-2.5 max-md:!hidden">
          <SolutionsMenu />
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkCls} aria-current={pathname === n.href ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <Link
            href="/signup"
            className={cn(MK_TYPE.buttonMd, "hidden px-3 font-semibold text-accent hover:underline md:inline-flex")}
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className={cn(btnBase, MK.outlineButton, MK_TYPE.buttonMd, "hidden md:inline-flex")}
            aria-current={pathname === "/login" ? "page" : undefined}
          >
            Log in
          </Link>
          <Link href="/book-demo" className={cn(btnBase, "inline-flex", MK.inkButton, MK_TYPE.buttonMd, "hover:text-white")}>
            Book demo
          </Link>
          <button
            ref={btnRef}
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-text-2 hover:bg-surface hover:text-heading md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? (
              <X size={22} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
            ) : (
              <Menu size={22} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Primary mobile" className="mx-6 mt-2 rounded-r6 border border-border bg-surface shadow-card md:hidden">
          <ul className="mx-auto max-w-[1248px] px-6 py-2">
            {[{ href: "/#product", label: "Solutions" }, ...NAV, { href: "/signup", label: "Sign up free" }, { href: "/login", label: "Log in" }].map((n) => (
              <li key={n.href} className="border-b border-border last:border-b-0">
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center type-body font-semibold text-heading hover:no-underline"
                  aria-current={pathname === n.href ? "page" : undefined}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
