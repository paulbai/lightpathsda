// components/calendar/EventCard.tsx — one calendar event row.
import { ReminderToggle } from "@/components/calendar/ReminderToggle";
import { Icon } from "@/components/ui/Icon";
import { CATEGORY_META } from "@/lib/utils/constants";
import { formatEventDate, parseDate } from "@/lib/utils/date";
import type { CalendarEvent } from "@/types/domain";

const MONTHS_SHORT = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

export function EventCard({ event }: { event: CalendarEvent }) {
  const meta = CATEGORY_META[event.category];
  const start = parseDate(event.event_date_start);

  return (
    <div className="glass flex items-center gap-3 rounded-3xl p-3">
      {/* Date pill */}
      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-navy/10 shadow-soft">
        {/* Body ink, not muted — the /10 date pill is too dark for --muted. */}
        <span className="text-[10px] font-semibold tracking-wide text-brand-slate">
          {MONTHS_SHORT[start.getMonth()]}
        </span>
        <span className="font-display text-xl leading-none text-brand-navy">
          {start.getDate()}
        </span>
      </div>

      {/* Body */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} aria-hidden="true" />
          <span className="text-xs text-muted">{formatEventDate(event.event_date_start, event.event_date_end)}</span>
          {event.is_offering && (
            <span className="rounded-full bg-brand-gold/20 px-2 py-0.5 text-[10px] font-semibold text-brand-amber">
              Offering
            </span>
          )}
        </div>
        <p className="mt-0.5 line-clamp-2 font-display text-[15px] leading-tight text-brand-navy">
          {event.title}
        </p>
        {event.offering_destination ? (
          <p className="truncate text-xs text-muted">{event.offering_destination}</p>
        ) : (
          <span className={`text-[11px] ${meta.text}`}>{meta.label}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1">
        <ReminderToggle eventId={event.id} eventTitle={event.title} />
        {event.external_url && (
          <a
            href={event.external_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open on adventist.org"
            className="flex h-9 w-9 items-center justify-center rounded-full text-brand-muted transition hover:bg-brand-navy/5"
          >
            <Icon name="info" size={18} />
          </a>
        )}
      </div>
    </div>
  );
}
