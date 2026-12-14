/**
 * Formatting helpers. All date math is UTC and date-only so server and client agree.
 * REFERENCE_NOW is the fixed "today" for the mock data set (Dec 6, 2026, 8:03 AM ET).
 */

export const REFERENCE_DATE = "2026-12-06";
export const REFERENCE_NOW = "2026-12-06T08:03:00-05:00";
export const REFERENCE_NOW_LABEL = "Dec 6, 2026, 8:03 AM ET";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Parse "YYYY-MM-DD" (or the date part of an ISO string) to a UTC midnight timestamp. */
function toUtcDay(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function trim(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

/** "$4.2M", "$865K", "$740K", "$18.9M", "$950". */
export function formatCurrencyCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}$${trim(abs / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${sign}$${trim(abs / 1_000_000)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}K`;
  return `${sign}$${abs}`;
}

/** "$1,250,000" for detail pages. */
export function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

/** "1,284" */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** "Jan 22, 2027" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "Dec 19" */
export function formatDateShort(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

/** "Jan 22, 2027, 4:00 PM CT" given a date and a time label such as "4:00 PM CT". */
export function formatDateTime(iso: string, timeLabel: string): string {
  return `${formatDate(iso)}, ${timeLabel}`;
}

/** Whole days from `now` to `iso` (negative when past). */
export function daysUntil(iso: string, now: string = REFERENCE_DATE): number {
  return Math.round((toUtcDay(iso) - toUtcDay(now)) / 86_400_000);
}

/** "in 6 days", "tomorrow", "today", "3 days ago". */
export function formatRelativeDays(iso: string, now: string = REFERENCE_DATE): string {
  const n = daysUntil(iso, now);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  if (n > 0) return `in ${n} days`;
  return `${Math.abs(n)} days ago`;
}

/** "Due Jan 22, 2027, 4:00 PM CT (in 47 days)" */
export function formatDeadline(iso: string, timeLabel: string, now: string = REFERENCE_DATE): string {
  return `Due ${formatDateTime(iso, timeLabel)} (${formatRelativeDays(iso, now)})`;
}

/** True when due within `days` days (inclusive) and not past. */
export function isDueWithin(iso: string, days = 7, now: string = REFERENCE_DATE): boolean {
  const n = daysUntil(iso, now);
  return n >= 0 && n <= days;
}

export function isOverdue(iso: string, now: string = REFERENCE_DATE): boolean {
  return daysUntil(iso, now) < 0;
}

/** Signed contribution: "+14", "-9" (ASCII hyphen-minus). */
export function formatSigned(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

/** Initials from a full name: "Rosa Martinez" -> "RM". */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}
