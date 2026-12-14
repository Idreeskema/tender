import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link" | "danger" | "danger-solid";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-button text-white border border-accent-button hover:bg-accent-button-hover hover:border-accent-button-hover active:bg-accent-button-hover disabled:bg-surface-2 disabled:text-text-3 disabled:border-border disabled:hover:bg-surface-2",
  secondary:
    "bg-surface text-text-1 border border-border-strong hover:border-text-3 hover:bg-surface-2 active:bg-surface-2 disabled:bg-surface-2 disabled:text-text-3 disabled:border-border",
  ghost:
    "bg-transparent text-text-2 border border-transparent hover:bg-surface-2 hover:text-text-1 active:bg-surface-2 disabled:text-text-3 disabled:hover:bg-transparent",
  link: "bg-transparent text-accent border border-transparent hover:text-accent-hover hover:underline underline-offset-2 disabled:text-text-3 disabled:no-underline h-auto! px-0!",
  danger:
    "bg-surface text-danger border border-danger-border hover:bg-chip-danger-bg active:bg-chip-danger-bg disabled:bg-surface-2 disabled:text-text-3 disabled:border-border",
  "danger-solid":
    "bg-danger text-white border border-danger hover:opacity-90 active:opacity-100 disabled:bg-surface-2 disabled:text-text-3 disabled:border-border",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-4 gap-2",
  md: "h-10 px-5 gap-2",
  lg: "h-[50px] px-6 gap-2 text-[1rem]",
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: "h-8 w-8 p-0",
  md: "h-10 w-10 p-0",
  lg: "h-[50px] w-[50px] p-0",
};

export function buttonClasses({
  variant = "secondary",
  size = "md",
  iconOnly = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  className?: string;
}) {
  return cn(
    "ui-btn relative inline-flex shrink-0 items-center justify-center rounded-r3 whitespace-nowrap select-none",
    "type-label transition-colors duration-[120ms]",
    "disabled:cursor-not-allowed aria-busy:cursor-progress",
    
    iconOnly ? iconOnlySizes[size] : sizes[size],
    variants[variant],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Replaces the icon with a spinner, disables the button, sets aria-busy. Width does not change. */
  loading?: boolean;
  /** 16px lucide icon (use <Icon {...ICON} />) placed before the label. */
  leftIcon?: ReactNode;
  /** Square icon button. Requires aria-label. Pair with <Tooltip>. */
  iconOnly?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  leftIcon,
  iconOnly = false,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const overlaySpinner = loading && !leftIcon && !iconOnly;
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, iconOnly, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && (leftIcon || iconOnly) ? <Spinner /> : leftIcon}
      {iconOnly && !loading ? children : null}
      {!iconOnly && (
        <span className={cn(overlaySpinner && "opacity-0")}>{children}</span>
      )}
      {overlaySpinner && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner />
        </span>
      )}
    </button>
  );
}

export interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  iconOnly?: boolean;
}

/** Same look as Button, rendered as a next/link anchor. Use for navigation. */
export function ButtonLink({
  href,
  variant = "secondary",
  size = "md",
  leftIcon,
  iconOnly = false,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(buttonClasses({ variant, size, iconOnly, className }), "hover:no-underline", variant === "link" && "hover:underline")}
      {...rest}
    >
      {leftIcon}
      {children}
    </Link>
  );
}
