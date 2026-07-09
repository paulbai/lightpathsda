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

/**
 * Sabbath window: Friday 18:00 → Saturday 18:00 (per product decision;
 * fixed 6PM boundaries rather than computed sunset for the MVP).
 */
export interface SabbathInfo {
  isSabbath: boolean;
  /** When the current state flips: Sabbath end (Sat 18:00) or next start (Fri 18:00). */
  nextChange: Date;
}

export function sabbathInfo(now: Date): SabbathInfo {
  const day = now.getDay(); // 0 Sun … 5 Fri, 6 Sat
  const hour = now.getHours();
  const inSabbath = (day === 5 && hour >= 18) || (day === 6 && hour < 18);

  if (inSabbath) {
    const end = new Date(now);
    end.setHours(18, 0, 0, 0);
    if (day === 5) end.setDate(end.getDate() + 1); // Friday evening → Saturday 18:00
    return { isSabbath: true, nextChange: end };
  }

  const start = new Date(now);
  start.setHours(18, 0, 0, 0);
  const daysUntilFriday = (5 - day + 7) % 7;
  start.setDate(start.getDate() + daysUntilFriday);
  if (start <= now) start.setDate(start.getDate() + 7); // Sat evening → next Friday
  return { isSabbath: false, nextChange: start };
}

/** True if the given moment falls within the Sabbath (Fri 18:00 – Sat 18:00). */
export function isSabbath(date: Date): boolean {
  return sabbathInfo(date).isSabbath;
}

/** "3h 12m", "45m", or "2d 4h" until a future moment. */
export function formatUntil(target: Date, now: Date): string {
  const mins = Math.max(1, Math.round((target.getTime() - now.getTime()) / 60_000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
