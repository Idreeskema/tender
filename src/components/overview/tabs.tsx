"use client";

import { Tabs as UiTabs } from "@/components/ui";

export interface TabDef {
  id: string;
  label: string;
  count?: number;
}

/**
 * Underline tabs with roving tabindex. Wraps the shared Tabs; panels are rendered by the caller with
 * role=tabpanel, id `${idPrefix}-panel-${id}` and aria-labelledby `${idPrefix}-tab-${id}`.
 */
export function Tabs({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
  className,
}: {
  tabs: TabDef[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  idPrefix: string;
  className?: string;
}) {
  return <UiTabs tabs={tabs} value={value} onChange={onChange} aria-label={label} idBase={idPrefix} className={className} />;
}
