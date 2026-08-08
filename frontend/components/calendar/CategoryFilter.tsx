"use client";
// components/calendar/CategoryFilter.tsx — filter by colour-coded category (§5.7.3).
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/utils/constants";
import type { CalendarCategory } from "@/types/domain";

export function CategoryFilter({
  selected,
  onSelect,
}: {
  selected: CalendarCategory | null;
  onSelect: (c: CalendarCategory | null) => void;
}) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      <button
        onClick={() => onSelect(null)}
        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
          selected === null
            ? "bg-brand-navy text-brand-cream shadow-glass"
            : "glass text-brand-slate"
        }`}
      >
        All
      </button>
      {CATEGORY_ORDER.map((cat) => {
        const meta = CATEGORY_META[cat];
        const active = selected === cat;
        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              active ? "text-brand-cream shadow-glass" : "glass text-brand-slate"
            }`}
            style={active ? { backgroundColor: meta.hex } : undefined}
          >
            <span
              className={`h-2 w-2 rounded-full ${active ? "bg-brand-cream/90" : meta.dot}`}
              aria-hidden="true"
            />
            {meta.label.split(" ")[0]}
          </button>
        );
      })}
    </div>
  );
}
