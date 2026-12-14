"use client";

import { AlertCircle, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { controlBase, controlHeight } from "@/components/ui/styles";
import { cn } from "@/lib/cn";

type FieldProps = Omit<ComponentProps<"input">, "id" | "name" | "onChange" | "onBlur" | "value"> & {
  id: string;
  name: string;
  label: string;
  required?: boolean;
  value: string;
  error?: string;
  helper?: string;
  onValue: (v: string) => void;
  onBlurField?: () => void;
  labelAside?: ReactNode;
};

export function Field({
  id,
  name,
  label,
  required,
  value,
  error,
  helper,
  onValue,
  onBlurField,
  labelAside,
  type = "text",
  className,
  ...rest
}: FieldProps) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = [error ? `${id}-error` : null, helper ? `${id}-helper` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="type-label text-text-1">
          {label}
          {required ? <span className="font-normal text-text-3"> (required)</span> : null}
        </label>
        {labelAside}
      </div>
      <div className="relative mt-1.5">
        <input
          {...rest}
          id={id}
          name={name}
          type={isPassword && shown ? "text" : type}
          value={value}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(e) => onValue(e.target.value)}
          onBlur={onBlurField}
          className={cn(controlBase, controlHeight.lg, isPassword && "pr-12")}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute right-1 top-1 flex h-[42px] w-10 items-center justify-center rounded-r2 text-text-2 hover:bg-surface-2 hover:text-text-1"
          >
            {shown ? (
              <EyeOff size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
            ) : (
              <Eye size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
            )}
          </button>
        ) : null}
      </div>
      {helper ? (
        <p id={`${id}-helper`} className="type-caption mt-1 text-text-3">
          {helper}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="type-caption mt-1 flex items-start gap-1.5 text-danger">
          <AlertCircle size={14} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="mt-px shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Full-width 50px primary button (shared Button, lg). */
export function PrimaryButton({
  loading,
  children,
  className,
  type = "button",
  ...rest
}: Omit<ComponentProps<"button">, "ref"> & { loading?: boolean }) {
  return (
    <Button {...rest} type={type} variant="primary" size="lg" loading={loading} className={className}>
      {children}
    </Button>
  );
}

export const secondaryButtonClass = buttonClasses({ variant: "secondary", size: "lg" });

export function ErrorSummary({
  errors,
  idPrefix,
  labels,
}: {
  errors: { name: string; message: string }[];
  idPrefix: string;
  labels: Record<string, string>;
}) {
  if (errors.length === 0) return null;
  return (
    <div role="alert" className="rounded-r3 border border-danger-border bg-chip-danger-bg px-4 py-3">
      <p className="type-title-m flex items-center gap-2 text-text-1">
        <AlertTriangle size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden className="text-danger" />
        {errors.length === 1 ? "1 field needs attention" : `${errors.length} fields need attention`}
      </p>
      <ul className="type-body-s mt-1.5 space-y-0.5">
        {errors.map((e) => (
          <li key={e.name}>
            <a href={`#${idPrefix}-${e.name}`} className="prose-link">
              {labels[e.name] ?? e.name}
            </a>
            <span className="text-text-2">: {e.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
