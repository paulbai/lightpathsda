"use client";
// components/calendar/ReminderToggle.tsx — opt-in reminder bell (PRD §5.7.6).
//
// Persists a 7-days-before reminder to the backend (device-scoped). Web Push
// *delivery* (VAPID + the daily cron) is Phase 3; this stores the intent.
// Optimistic UI: flips immediately, reverts on failure. No device check is
// forced on the calendar itself.
import { useState } from "react";

import { Icon } from "@/components/ui/Icon";
import { clearReminder, setReminder } from "@/lib/api/notifications";

export function ReminderToggle({
  eventId,
  eventTitle,
}: {
  eventId: string;
  eventTitle: string;
}) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    const next = !on;
    setOn(next);
    setBusy(true);
    try {
      if (next) await setReminder(eventId);
      else await clearReminder(eventId);
    } catch {
      setOn(!next); // revert on failure
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={on}
      aria-label={on ? `Reminder set for ${eventTitle}` : `Set a reminder for ${eventTitle}`}
      className={`flex h-9 w-9 items-center justify-center rounded-full transition disabled:opacity-60 ${
        on ? "bg-brand-gold/25 text-brand-amber shadow-soft" : "text-brand-muted hover:bg-brand-navy/5"
      }`}
    >
      <Icon name="bell" size={18} />
    </button>
  );
}
