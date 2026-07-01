"use client";
// lib/hooks/useCalendar.ts — public calendar data via React Query.
import { useQuery } from "@tanstack/react-query";

import { getEvents, getUpcoming } from "@/lib/api/calendar";

export function useCalendarEvents(params: { year?: number; month?: number; category?: string }) {
  return useQuery({
    queryKey: ["calendar", params],
    queryFn: () => getEvents(params),
  });
}

export function useUpcomingEvents(limit = 5) {
  return useQuery({
    queryKey: ["calendar-upcoming", limit],
    queryFn: () => getUpcoming(limit),
  });
}
