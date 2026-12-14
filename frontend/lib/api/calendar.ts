// lib/api/calendar.ts — PUBLIC calendar reads. No device_id is sent or needed.
import { publicFetch, unwrap } from "@/lib/api/client";
import type { CalendarEvent } from "@/types/domain";

export async function getEvents(params: {
  year?: number;
  month?: number;
  category?: string;
} = {}): Promise<CalendarEvent[]> {
  const qs = new URLSearchParams();
  if (params.year) qs.set("year", String(params.year));
  if (params.month) qs.set("month", String(params.month));
  if (params.category) qs.set("category", params.category);
  const res = await publicFetch(`/api/v1/calendar/events?${qs.toString()}`);
  return unwrap<CalendarEvent[]>(res);
}

export async function getUpcoming(limit = 5): Promise<CalendarEvent[]> {
  const res = await publicFetch(`/api/v1/calendar/events/upcoming?limit=${limit}`);
  return unwrap<CalendarEvent[]>(res);
}
