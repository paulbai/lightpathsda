"use client";
// components/calendar/CalendarMonth.tsx — monthly view with prev/next nav.
import { useState } from "react";

import { EventCard } from "@/components/calendar/EventCard";
import { Icon } from "@/components/ui/Icon";
import { useCalendarEvents } from "@/lib/hooks/useCalendar";
import { monthName } from "@/lib/utils/date";
import type { CalendarCategory } from "@/types/domain";

const YEAR = 2026; // current seeded GC calendar (PRD §5.7.4)

export function CalendarMonth({ category }: { category: CalendarCategory | null }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getFullYear() === YEAR ? now.getMonth() + 1 : 1);

  const { data: events, isLoading } = useCalendarEvents({
    year: YEAR,
    month,
    category: category ?? undefined,
  });

  const step = (delta: number) => setMonth((m) => Math.min(12, Math.max(1, m + delta)));

  return (
    <section>
      <header className="mb-3 flex items-center justify-between">
        <button
          onClick={() => step(-1)}
          disabled={month === 1}
          aria-label="Previous month"
          className="btn-soft flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
        >
          <Icon name="chevron-left" size={18} />
        </button>
        <h2 className="font-display text-lg text-brand-navy">
          {monthName(month - 1)} {YEAR}
        </h2>
        <button
          onClick={() => step(1)}
          disabled={month === 12}
          aria-label="Next month"
          className="btn-soft flex h-9 w-9 items-center justify-center rounded-full disabled:opacity-40"
        >
          <Icon name="chevron-right" size={18} />
        </button>
      </header>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="glass h-[76px] animate-fade-in rounded-3xl" />
          ))}
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      ) : (
        <p className="glass rounded-3xl px-4 py-8 text-center text-sm text-muted">
          No events this month{category ? " for this category" : ""}.
        </p>
      )}
    </section>
  );
}
