import { cn } from "@/lib/cn";

/**
 * Mark: a blue rounded square with a white "T" whose bar is cut by a small notch at the stem
 * (a tab on a form). Original; fills with the accent-solid token unless a text color is set.
 */
export function LogoMark({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0 text-accent-solid", className)}
    >
      <rect width="24" height="24" rx="6" fill="currentColor" />
      <path d="M6.5 7.5h11M12 7.5v9.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="17.25" cy="17" r="1.6" fill="#fff" fillOpacity="0.75" />
    </svg>
  );
}

export interface LogoProps {
  /** "app" is Geist 600 20px (sidebar). "marketing" is 24px. */
  size?: "app" | "marketing";
  /** Show only the mark. */
  markOnly?: boolean;
  className?: string;
}

/** Tender wordmark: Geist 600 "Tender" with a small blue mark. */
export function Logo({ size = "app", markOnly = false, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-heading", className)}>
      <LogoMark size={size === "app" ? 24 : 28} />
      {!markOnly && (
        <span
          className="font-sans font-semibold leading-none tracking-[-0.02em]"
          style={{ fontSize: size === "app" ? 20 : 24 }}
        >
          Tender
        </span>
      )}
      {markOnly && <span className="sr-only-ui">Tender</span>}
    </span>
  );
}
