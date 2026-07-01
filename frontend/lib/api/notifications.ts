// lib/api/notifications.ts — calendar event reminders (device-scoped).
import { apiFetch } from "@/lib/api/client";

export async function setReminder(calendarEventId: string): Promise<void> {
  const res = await apiFetch("/api/v1/notifications/reminder", {
    method: "POST",
    body: JSON.stringify({ calendar_event_id: calendarEventId }),
  });
  if (!res.ok) throw new Error(`reminder failed (${res.status})`);
}

export async function clearReminder(calendarEventId: string): Promise<void> {
  await apiFetch(`/api/v1/notifications/reminder/${calendarEventId}`, {
    method: "DELETE",
  });
}
