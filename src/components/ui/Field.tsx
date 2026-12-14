"use client";

import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_14 } from "./icons";

export interface FieldProps {
  label: ReactNode;
  /** Appends "(required)" to the label and sets `required` on the control. */
  required?: boolean;
  /** Persistent helper text under the control (caption, text-3). */
  help?: ReactNode;
  /** Error message: states cause and fix. Sets aria-invalid and role="alert". */
  error?: ReactNode;
  /** Exactly one control (Input, Textarea, Select, ...). Receives id, aria-describedby, invalid, required. */
  children: ReactElement<Record<string, unknown>>;
  className?: string;
  /** Hide the label visually but keep it for screen readers. */
  hideLabel?: boolean;
}

/** Label above, helper below, error with icon. Wires ids and aria automatically. */
export function Field({ label, required, help, error, children, className, hideLabel }: FieldProps) {
  const uid = useId();
  const id = (children.props.id as string | undefined) ?? `f-${uid}`;
  const helpId = help ? `${id}-help` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [helpId, errId, children.props["aria-describedby"] as string | undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        invalid: Boolean(error) || children.props.invalid,
        required: required || children.props.required,
      })
    : children;

  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={id}
        className={cn("type-label text-text-1 mb-[6px]", hideLabel && "sr-only-ui")}
      >
        {label}
        {required && <span className="font-normal text-text-2"> (required)</span>}
      </label>
      {control}
      {help && (
        <p id={helpId} className="type-caption text-text-3 mt-1">
          {help}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className="type-caption text-danger mt-1 flex items-start gap-1">
          <CircleAlert {...ICON_14} className="mt-[1px] shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
