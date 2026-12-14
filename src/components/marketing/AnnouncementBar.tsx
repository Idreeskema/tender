import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Quiet notice strip above the header: tinted band, plain text, text link. */
export function AnnouncementBar() {
  return (
    <div className="border-b border-border bg-white/50">
      <p className="mx-auto flex min-h-9 max-w-[1248px] flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-6 py-1.5 text-center text-[13px] leading-5 text-text-2">
        <span>Texas, Oklahoma, Louisiana, and New Mexico district portals are now covered.</span>
        <Link
          href="/pricing#coverage"
          className="inline-flex items-center gap-1 font-semibold text-accent underline-offset-[3px] hover:underline"
        >
          See coverage
          <ArrowRight size={13} strokeWidth={1.75} absoluteStrokeWidth aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
