"use client";

import { useCallback, useState } from "react";

export type Validators<T extends Record<string, string>> = {
  [K in keyof T]?: (value: string, all: T) => string | undefined;
};

export type FormErrors<T> = Partial<Record<keyof T, string>>;

/**
 * Minimal client-side form state: validate on blur, validate all on submit,
 * focus the first invalid field. Field element ids are `${idPrefix}-${name}`.
 */
export function useSimpleForm<T extends Record<string, string>>(
  idPrefix: string,
  initial: T,
  validators: Validators<T>,
) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FormErrors<T>>({});
  const [submitted, setSubmitted] = useState(false);

  const validateField = useCallback(
    (name: keyof T, all: T) => validators[name]?.(all[name], all),
    [validators],
  );

  const setValue = useCallback(
    (name: keyof T, value: string) => {
      setValues((v) => {
        const next = { ...v, [name]: value };
        // Once a field has an error, re-check as the user fixes it.
        setErrors((e) => {
          if (!e[name]) return e;
          return { ...e, [name]: validateField(name, next) };
        });
        return next;
      });
    },
    [validateField],
  );

  const blur = useCallback(
    (name: keyof T) => {
      setErrors((e) => ({ ...e, [name]: validateField(name, values) }));
    },
    [validateField, values],
  );

  /** Returns true when valid. Otherwise sets errors and focuses the first invalid field. */
  const validateAll = useCallback((): boolean => {
    const next: FormErrors<T> = {};
    let first: keyof T | null = null;
    for (const name of Object.keys(values) as (keyof T)[]) {
      const msg = validateField(name, values);
      if (msg) {
        next[name] = msg;
        if (first === null) first = name;
      }
    }
    setErrors(next);
    setSubmitted(true);
    if (first !== null) {
      requestAnimationFrame(() => {
        document.getElementById(`${idPrefix}-${String(first)}`)?.focus();
      });
      return false;
    }
    return true;
  }, [idPrefix, validateField, values]);

  const errorList = (Object.keys(errors) as (keyof T)[])
    .filter((k) => errors[k])
    .map((k) => ({ name: String(k), message: errors[k] as string }));

  return { values, errors, errorList, submitted, setValue, blur, validateAll, setErrors };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(v: string): string | undefined {
  const t = v.trim();
  if (!t) return "Enter your work email address.";
  if (!EMAIL_RE.test(t)) return "This doesn't look like an email address. Use the form name@company.com.";
  return undefined;
}

export const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
