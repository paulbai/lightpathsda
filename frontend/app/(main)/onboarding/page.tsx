"use client";
// app/(main)/onboarding/page.tsx — New Believer Path: the journey view.
// Nine stages (PRD §5.3.2) with live progress, continue CTA, and a
// certificate when all stages are complete.
import Link from "next/link";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { STAGE_CONTENT } from "@/lib/data/onboarding-content";
import {
  completedCount,
  isJourneyComplete,
  loadProgress,
  nextStageKey,
  type ProgressMap,
} from "@/lib/onboarding";

export default function OnboardingPage() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setReady(true);
  }, []);

  const done = completedCount(progress);
  const total = STAGE_CONTENT.length;
  const complete = isJourneyComplete(progress);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="New Believer Path"
        subtitle="A gentle, guided journey through the Adventist faith"
      />

      {/* Progress + continue */}
      <GlassCard strong className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg text-brand-navy">
              {complete ? "Journey complete 🎉" : `Stage ${Math.min(done + 1, total)} of ${total}`}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-navy/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-gold to-[#e8b878] transition-all"
                style={{ width: `${(done / total) * 100}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">{done} of {total} stages completed</p>
          </div>
          {ready && (
            <Link
              href={complete ? "/onboarding/certificate" : `/onboarding/${nextStageKey(progress)}`}
              className="btn-gold shrink-0 rounded-2xl px-5 py-3 text-sm font-semibold"
            >
              {complete ? "Certificate" : done > 0 ? "Continue" : "Begin"}
            </Link>
          )}
        </div>
      </GlassCard>

      <ol className="space-y-2.5">
        {STAGE_CONTENT.map((stage) => {
          const status = progress[stage.stageId]?.status ?? "not_started";
          const isDone = status === "completed";
          return (
            <li key={stage.key}>
              <Link href={`/onboarding/${stage.key}`}>
                <GlassCard className={`flex items-center gap-4 p-4 transition active:translate-y-px ${isDone ? "opacity-90" : ""}`}>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold shadow-soft ${
                      isDone
                        ? "bg-category-mission/15 text-category-mission-ink"
                        : "bg-brand-gold/20 text-brand-amber"
                    }`}
                  >
                    {isDone ? <Icon name="check" size={18} /> : stage.stageId}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-[17px] leading-snug text-brand-navy">
                      {stage.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-muted">{stage.intro}</p>
                  </div>
                  <Icon name="chevron-right" size={18} className="shrink-0 text-brand-muted" />
                </GlassCard>
              </Link>
            </li>
          );
        })}
      </ol>

      <p className="rounded-2xl bg-brand-navy/5 px-4 py-3 text-center text-xs text-muted">
        A study aid, not a replacement for pastoral guidance — your local pastor
        is the best companion for this journey.
      </p>
    </div>
  );
}
