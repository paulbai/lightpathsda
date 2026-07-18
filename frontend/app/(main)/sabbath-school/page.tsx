"use client";
// app/(main)/sabbath-school/page.tsx — Sabbath School Preparation Assistant.
import { useState } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { LessonOutput } from "@/components/sabbath-school/LessonOutput";
import { SabbathForm } from "@/components/sabbath-school/SabbathForm";
import { generateLesson } from "@/lib/api/sabbath-school";
import type { LessonPackage } from "@/types/domain";

export default function SabbathSchoolPage() {
  const [pkg, setPkg] = useState<LessonPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      <div className="no-print">
        <SabbathForm onGenerate={handleGenerate} loading={loading} />
      </div>

      {error && (
        <p className="rounded-2xl bg-category-education/10 px-4 py-3 text-sm text-category-education">
          {error}
        </p>
      )}

      {pkg && <LessonOutput pkg={pkg} />}
    </div>
  );
}
