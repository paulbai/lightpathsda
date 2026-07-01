"use client";
// app/(main)/onboarding/page.tsx — New Believer Onboarding Path.
//
// Lists the 9-stage journey (PRD §5.3.2) from the public /onboarding/stages
// endpoint. The interactive in-stage guidance (free questions, comprehension
// checks, progress) is Phase 2; this is the roadmap view.
import { useQuery } from "@tanstack/react-query";

import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { getStages } from "@/lib/api/onboarding";

export default function OnboardingPage() {
  const { data: stages, isLoading, isError } = useQuery({
    queryKey: ["onboarding-stages"],
    queryFn: getStages,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="font-display text-2xl text-brand-navy">New Believer Path</h1>
        <p className="text-sm text-muted">
          A gentle, guided journey through the Adventist faith — no account needed
        </p>
      </header>

      {isLoading && (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="glass h-20 animate-fade-in rounded-3xl" />
          ))}
        </div>
      )}

      {isError && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education">
          Couldn&apos;t load the journey. Please make sure the server is running.
        </p>
      )}

      {stages && (
        <ol className="space-y-3">
          {stages.map((stage) => (
            <li key={stage.id}>
              <GlassCard className="flex items-start gap-4 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gold/20 font-display text-lg font-semibold text-brand-gold shadow-soft">
                  {stage.stage_number}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg text-brand-navy">{stage.title}</h2>
                  <p className="mt-0.5 text-sm text-brand-slate">{stage.description}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                    <Icon name="info" size={13} />
                    ~{stage.estimated_minutes} min
                  </span>
                </div>
              </GlassCard>
            </li>
          ))}
        </ol>
      )}

      <p className="rounded-2xl bg-white/40 px-4 py-3 text-center text-xs text-muted">
        Interactive guidance, comprehension checks, and a completion certificate
        arrive in Phase 2. Until then, ask anything on the{" "}
        <a href="/chat" className="font-medium text-brand-navy underline">Ask</a> tab.
      </p>
    </div>
  );
}
