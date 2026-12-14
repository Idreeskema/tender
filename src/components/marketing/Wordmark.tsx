import Link from "next/link";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

/** Home link around the shared Tender logo. Signature kept stable: signup imports it. */
export function Wordmark({
  className = "",
  size = "marketing",
}: {
  className?: string;
  size?: "app" | "marketing";
}) {
  return (
    <Link href="/" aria-label="Tender, home" className={cn("inline-flex items-center hover:no-underline", className)}>
      <Logo size={size} />
    </Link>
  );
}

/**
 * Logo for the deep navy footer. The shared Logo fixes its text to the heading color,
 * so this composes LogoMark with a white name. Candidate for an `inverse` prop on Logo.
 */
export function WordmarkOnNavy({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Tender, home"
      className={cn("inline-flex items-center gap-2 text-heading hover:text-heading hover:no-underline", className)}
    >
      <LogoMark size={28} />
      <span aria-hidden="true" className="font-sans text-[24px] font-semibold leading-none tracking-[-0.02em]">
        Tender
      </span>
    </Link>
  );
}
