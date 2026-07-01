"use client";
// app/(main)/sabbath-school/page.tsx — Sabbath School Preparation Assistant.
import { useState } from "react";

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
      <header className="no-print">
        <h1 className="font-display text-2xl text-brand-navy">Sabbath School Assistant</h1>
        <p className="text-sm text-muted">
          A complete, citation-backed lesson package in seconds
        </p>
      </header>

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
