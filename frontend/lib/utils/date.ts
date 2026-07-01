// lib/utils/date.ts — date helpers (Sabbath-aware utilities for the platform).

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Parse a YYYY-MM-DD string as a LOCAL date (no timezone shift). */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function monthName(monthIndex0: number): string {
  return MONTHS_LONG[monthIndex0] ?? "";
}

/** "Jan 7–17", "Nov 28 – Dec 5", or "Jan 3" for a single day. */
export function formatEventDate(start: string, end?: string | null): string {
  const s = parseDate(start);
  const startStr = `${MONTHS_SHORT[s.getMonth()]} ${s.getDate()}`;
  if (!end || end === start) return startStr;
  const e = parseDate(end);
  if (e.getMonth() === s.getMonth()) return `${startStr}–${e.getDate()}`;
  return `${startStr} – ${MONTHS_SHORT[e.getMonth()]} ${e.getDate()}`;
}

/** True if the given date falls on the Sabbath (Saturday). */
export function isSabbath(date: Date): boolean {
  return date.getDay() === 6;
}
