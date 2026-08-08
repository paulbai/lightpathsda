"use client";
// app/(main)/sabbath-school/page.tsx — Sabbath School Preparation Assistant.
//
// Shows the CURRENT official Adult quarter (sourced from the open Adventech
// Sabbath School API — the same data behind absg.sspmadventist.org, incl. the
// Easy Reading edition). Tapping a week drops that lesson into the generator.
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { LessonOutput } from "@/components/sabbath-school/LessonOutput";
import { SabbathForm } from "@/components/sabbath-school/SabbathForm";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon } from "@/components/ui/Icon";
import { generateLesson } from "@/lib/api/sabbath-school";
import { CURRENT_QUARTER, currentLesson } from "@/lib/data/sabbath-quarter";
import type { LessonPackage } from "@/types/domain";

export default function SabbathSchoolPage() {
  const [pkg, setPkg] = useState<LessonPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prefill, setPrefill] = useState<{ title: string; theme: string } | null>(null);
  const [thisWeek, setThisWeek] = useState<number | null>(null);

  useEffect(() => {
    setThisWeek(currentLesson(new Date())?.week ?? null);
  }, []);

  async function handleGenerate(title: string, theme: string) {
    setLoading(true);
    setError(null);
    try {
      setPkg(await generateLesson(title, theme));
    } catch {
      setError("We couldn't generate the lesson. Please check the server and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-end justify-between gap-3">
        <PageHeader
          title="Sabbath School Assistant"
          subtitle="A complete, citation-backed lesson package in seconds"
        />
        <a href="/saved" className="no-print shrink-0 text-sm font-medium text-brand-muted transition hover:text-brand-navy">
          Saved →
        </a>
      </div>

      {/* This quarter (official) */}
      <GlassCard className="no-print p-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-amber">
              This quarter
            </p>
            <h2 className="truncate font-display text-lg leading-tight text-brand-navy">
              {CURRENT_QUARTER.title}
            </h2>
            <p className="text-xs text-muted">
              {CURRENT_QUARTER.humanDate} · Easy Reading edition available
            </p>
          </div>
          <a
            href={CURRENT_QUARTER.guideUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the official study guide"
            className="btn-soft flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-brand-navy"
          >
            Official guide
            <Icon name="chevron-right" size={14} />
          </a>
        </div>

        <div className="no-scrollbar -mx-1 mt-3 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
          {CURRENT_QUARTER.lessons.map((lesson) => {
            const isNow = lesson.week === thisWeek;
            return (
              <button
                key={lesson.week}
                onClick={() =>
                  setPrefill({ title: lesson.title, theme: CURRENT_QUARTER.title })
                }
                className={`shrink-0 snap-start rounded-2xl px-3.5 py-2 text-left transition active:translate-y-px ${
                  isNow
                    ? "btn-gold"
                    : "bg-brand-navy/5 text-brand-slate hover:bg-brand-navy/5"
                }`}
              >
                <span className={`block text-[10px] font-bold uppercase tracking-wide ${isNow ? "" : "text-brand-amber"}`}>
                  {isNow ? "★ This week" : `Week ${lesson.week}`}
                </span>
                <span className={`block max-w-[10.5rem] truncate text-[12.5px] font-medium ${isNow ? "" : "text-brand-navy"}`}>
                  {lesson.title}
                </span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      <div className="no-print">
        <SabbathForm onGenerate={handleGenerate} loading={loading} prefill={prefill} />
      </div>

      {error && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education-ink">
          {error}
        </p>
      )}

      {pkg && <LessonOutput pkg={pkg} />}
    </div>
  );
}
