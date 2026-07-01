"use client";
// app/(main)/calendar/page.tsx — GC Calendar of Events. FULLY PUBLIC.
//
// No device check, no redirect, no login prompt — accessible with or without a
// name entered (PRD §5.7.6, Technical Architecture key invariant #6). The data
// hooks call the public /calendar endpoints, which require no X-Device-ID.
import { useState } from "react";

import { CalendarMonth } from "@/components/calendar/CalendarMonth";
import { CategoryFilter } from "@/components/calendar/CategoryFilter";
import type { CalendarCategory } from "@/types/domain";

export default function CalendarPage() {
  const [category, setCategory] = useState<CalendarCategory | null>(null);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl text-brand-navy">Calendar of Events</h1>
        <p className="text-sm text-muted">
          Official General Conference special days &amp; offerings — 2026
        </p>
      </header>

      <CategoryFilter selected={category} onSelect={setCategory} />
      <CalendarMonth category={category} />
    </div>
  );
}
