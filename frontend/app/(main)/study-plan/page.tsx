"use client";
// app/(main)/study-plan/page.tsx — Personal Study Plan tracks (PRD §5.6).
// Public catalogue of the 8 tracks. Daily sessions + progress arrive with the
// Phase-3 session content; the catalogue itself is fully functional now.
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { getTracks } from "@/lib/api/study-plan";

export default function StudyPlanPage() {
  const { data: tracks, isLoading, isError } = useQuery({
    queryKey: ["study-tracks"],
    queryFn: getTracks,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Study Plans"
        subtitle="Choose a topic to master — sequenced readings, week by week"
      />

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass h-36 animate-fade-in rounded-3xl" />
          ))}
        </div>
      )}

      {isError && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education-ink">
          Couldn&apos;t load the tracks. Please make sure the server is running.
        </p>
      )}

      {tracks && (
        <div className="grid gap-3 sm:grid-cols-2">
          {tracks.map((track) => (
            <GlassCard key={track.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg leading-snug text-brand-navy">
                  {track.title}
                </h2>
                <span className="shrink-0 rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-xs font-semibold text-brand-amber">
                  {track.duration_weeks} wks
                </span>
              </div>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-brand-slate">
                {track.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {track.primary_sources.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-brand-navy/10 px-2 py-0.5 text-[11px] text-brand-navy"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 rounded-2xl bg-brand-navy/5 px-4 py-3 text-center text-xs text-muted">
        <Icon name="info" size={14} />
        Daily reading sessions and progress tracking arrive in Phase 3.
      </p>
    </div>
  );
}
