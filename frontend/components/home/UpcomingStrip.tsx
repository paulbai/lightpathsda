"use client";
// components/home/UpcomingStrip.tsx — next GC events, horizontal snap scroll.
import Link from "next/link";

import { Icon } from "@/components/ui/Icon";
import { useUpcomingEvents } from "@/lib/hooks/useCalendar";
import { CATEGORY_META } from "@/lib/utils/constants";
import { formatEventDate } from "@/lib/utils/date";

export function UpcomingStrip() {
  const { data: events, isLoading } = useUpcomingEvents(4);

  if (!isLoading && (!events || events.length === 0)) return null;

  return (
    <section aria-label="Upcoming church events">
      <div className="mb-2 flex items-center justify-between px-1">
        <h2 className="font-display text-lg text-brand-navy">Coming up</h2>
        <Link
          href="/calendar"
          className="flex items-center gap-0.5 text-xs font-medium text-brand-muted transition hover:text-brand-navy"
        >
          All events
          <Icon name="chevron-right" size={14} />
        </Link>
      </div>

      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-1">
        {isLoading
          ? [0, 1, 2].map((i) => (
              <div key={i} className="glass h-[86px] w-[230px] shrink-0 snap-start rounded-3xl animate-fade-in" />
            ))
          : events!.map((event) => {
              const meta = CATEGORY_META[event.category];
              return (
                <Link
                  key={event.id}
                  href="/calendar"
                  className="glass w-[230px] shrink-0 snap-start rounded-3xl p-4 transition active:translate-y-px"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                    <span className="text-[11px] font-medium text-muted">
                      {formatEventDate(event.event_date_start, event.event_date_end)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 font-display text-[14px] leading-snug text-brand-navy">
                    {event.title}
                  </p>
                </Link>
              );
            })}
      </div>
    </section>
  );
}
