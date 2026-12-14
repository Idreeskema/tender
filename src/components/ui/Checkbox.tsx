"use client";

import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON } from "./icons";

const box =
  "pointer-events-none flex h-[18px] w-[18px] shrink-0 items-center justify-center border-2 border-border-strong bg-surface text-white " +
  "transition-colors duration-[120ms] " +
  "peer-hover:border-text-3 peer-checked:border-accent-solid peer-checked:bg-accent-solid peer-indeterminate:border-accent-solid peer-indeterminate:bg-accent-solid peer-focus-visible:shadow-glow " +
  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring " +
  "peer-disabled:border-border peer-disabled:bg-surface-2 peer-disabled:text-text-3 " +
  "peer-aria-[invalid=true]:border-danger";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  /** Visible label. Omit only if you pass aria-label (e.g. table row selection). */
  label?: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

/** 16px box, radius 3, 1.5px border, accent fill when checked. 32px hit area. */
export function Checkbox({ label, description, indeterminate, invalid, className, ref, ...rest }: CheckboxProps) {
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  return (
    <label className={cn("inline-flex items-start gap-2", rest.disabled ? "cursor-not-allowed" : "cursor-pointer", className)}>
      <span className="relative mt-[3px] flex h-[18px] w-[18px] shrink-0">
        <input
          {...rest}
          ref={(el) => {
            inner.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          type="checkbox"
          aria-invalid={invalid || undefined}
          className="peer absolute -inset-[7px] z-[1] m-0 h-8 w-8 cursor-[inherit] opacity-0"
        />
        <span className={cn(box, "rounded-r1")}>
          <Check {...ICON} size={12} className="hidden [input:checked:not(:indeterminate)+span>&]:block" aria-hidden="true" />
          <Minus {...ICON} size={12} className="hidden [input:indeterminate+span>&]:block" aria-hidden="true" />
        </span>
      </span>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="type-body text-text-1 block">{label}</span>}
          {description && <span className="type-caption text-text-3 block">{description}</span>}
        </span>
      )}
    </label>
  );
}

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label: ReactNode;
  description?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Radio({ label, description, className, ref, ...rest }: RadioProps) {
  return (
    <label className={cn("inline-flex items-start gap-2", rest.disabled ? "cursor-not-allowed" : "cursor-pointer", className)}>
      <span className="relative mt-[3px] flex h-[18px] w-[18px] shrink-0">
        <input
          {...rest}
          ref={ref}
          type="radio"
          className="peer absolute -inset-[7px] z-[1] m-0 h-8 w-8 cursor-[inherit] opacity-0"
        />
        <span
          className={cn(
            box,
            "rounded-full",
            "peer-checked:bg-surface peer-checked:border-accent-solid",
          )}
        >
          <span className="hidden h-2 w-2 rounded-full bg-accent-solid [input:checked+span>&]:block" />
        </span>
      </span>
      <span className="min-w-0">
        <span className="type-body text-text-1 block">{label}</span>
        {description && <span className="type-caption text-text-3 block">{description}</span>}
      </span>
    </label>
  );
}

export interface RadioGroupProps {
  legend: ReactNode;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }[];
  orientation?: "vertical" | "horizontal";
  className?: string;
}

/** Fieldset with a legend; native radios so arrow-key behaviour is built in. */
export function RadioGroup({ legend, name, value, onChange, options, orientation = "vertical", className }: RadioGroupProps) {
  const uid = useId();
  return (
    <fieldset className={cn("m-0 border-0 p-0", className)}>
      <legend className="type-label text-text-1 mb-2 p-0">{legend}</legend>
      <div className={cn("flex gap-x-6 gap-y-2", orientation === "vertical" ? "flex-col" : "flex-wrap")}>
        {options.map((o) => (
          <Radio
            key={o.value}
            name={name ?? uid}
            value={o.value}
            checked={value === o.value}
            disabled={o.disabled}
            onChange={() => onChange(o.value)}
            label={o.label}
            description={o.description}
          />
        ))}
      </div>
    </fieldset>
  );
}
