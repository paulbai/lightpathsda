"use client";
// app/(main)/sermon/page.tsx — Sermon Builder (PRD §5.5).
// A research accelerator, not a ghost-writer: the pastor reviews and enriches.
import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { LessonOutput } from "@/components/sabbath-school/LessonOutput";
import { SermonForm } from "@/components/sermon/SermonForm";
import { generateSermon } from "@/lib/api/sermon";
import type { LessonPackage, SermonAudience, SermonLength } from "@/types/domain";

export default function SermonPage() {
  const [pkg, setPkg] = useState<LessonPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(v: {
    primaryScripture: string;
    theme: string;
    audience: SermonAudience;
    length: SermonLength;
  }) {
    setLoading(true);
    setError(null);
    try {
      setPkg(await generateSermon(v));
    } catch {
      setError("We couldn't build the framework. Please check the server and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-end justify-between gap-3">
        <PageHeader
          title="Sermon Builder"
          subtitle="A cited framework in minutes — you review, edit, and enrich"
        />
        <a href="/saved" className="no-print shrink-0 text-sm font-medium text-brand-muted transition hover:text-brand-navy">
          Saved →
        </a>
      </div>

      <div className="no-print">
        <SermonForm onGenerate={handleGenerate} loading={loading} />
      </div>

      {error && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education">
          {error}
        </p>
      )}

      {pkg && <LessonOutput pkg={pkg} storeKey="lp_saved_sermons" />}
    </div>
  );
}
