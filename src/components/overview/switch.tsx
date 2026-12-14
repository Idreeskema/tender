"use client";

import { Switch as UiSwitch } from "@/components/ui";

/** Labelled-by-aria switch (no visible label). Wraps the shared 40x22 Switch. */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return <UiSwitch checked={checked} onChange={onChange} aria-label={label} />;
}
