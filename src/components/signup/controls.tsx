"use client";

import { useId, type ReactNode } from "react";
import { CircleAlert, Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Checkbox as UiCheckbox, Field, Input, Switch, type InputProps } from "@/components/ui";

export { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";
export { Spinner } from "@/components/ui/Spinner";

const ICON = { size: 14, strokeWidth: 1.75 } as const;

export function ErrorLine({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-1.5 type-caption text-danger">
      <CircleAlert {...ICON} className="mt-0.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

type TextFieldProps = Omit<InputProps, "size" | "leftIcon"> & {
  id: string; label: string; required?: boolean; help?: ReactNode; error?: string; prefixText?: string;
};

/** Label, 44px input, optional left adornment (e.g. "https://"), helper and error. */
export function TextField({ id, label, required, help, error, prefixText, className, ...rest }: TextFieldProps) {
  return (
    <Field label={label} required={required} help={help} error={error}>
      <Input
        id={id} size="lg" {...rest}
        leftIcon={prefixText ? <span className="type-body text-text-2">{prefixText}</span> : undefined}
        className={cn(prefixText && "pl-[4.25rem]!", className)}
      />
    </Field>
  );
}

export function NumberField({ id, label, value, onChange, prefix, help, error, required, min = 0 }: {
  id: string; label: string; value: number; onChange: (n: number) => void; prefix?: string;
  help?: ReactNode; error?: string; required?: boolean; min?: number;
}) {
  return (
    <Field label={label} help={help} error={error} required={required}>
      <Input
        id={id} size="lg" type="text" inputMode="numeric"
        leftIcon={prefix ? <span className="type-body text-text-2">{prefix}</span> : undefined}
        value={Number.isFinite(value) ? value.toLocaleString("en-US") : ""}
        onChange={(e) => { const d = e.target.value.replace(/[^\d]/g, ""); onChange(d ? Math.max(min, Number(d)) : 0); }}
        className="tabular-nums"
      />
    </Field>
  );
}

/** Pill toggle for option sets. */
export function ToggleChip({ pressed, onClick, children, title }: { pressed: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button
      type="button" aria-pressed={pressed} onClick={onClick} title={title}
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 type-label transition-colors duration-[150ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        pressed ? "border-accent bg-accent-tint text-accent" : "border-border-strong bg-surface text-text-1 hover:bg-surface-2",
      )}
    >
      {pressed ? <Check {...ICON} aria-hidden /> : null}
      {children}
    </button>
  );
}

export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full bg-accent-tint pl-3 type-caption font-medium text-accent">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label}`} className="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus-ring">
        <X size={12} strokeWidth={2} aria-hidden />
      </button>
    </span>
  );
}

export function Toggle({ checked, onChange, label, helper }: { checked: boolean; onChange: (v: boolean) => void; label: string; helper?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="type-label text-text-1">{label}</label>
        {helper ? <p className="mt-1 type-caption text-text-3">{helper}</p> : null}
      </div>
      <Switch id={id} checked={checked} onChange={onChange} aria-label={label} className="mt-0.5 shrink-0" />
    </div>
  );
}

export function Checkbox({ id, checked, onChange, children, error }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <div>
      <UiCheckbox id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} label={children} invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
      {error ? <ErrorLine id={`${id}-err`}>{error}</ErrorLine> : null}
    </div>
  );
}

/** Titled block inside a step card. */
export function SectionRule({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-t border-border pt-6 mt-6 first:mt-0 first:border-t-0 first:pt-0">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h3 className="type-title-m text-text-1">{title}</h3>
        {aside}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
