// lib/api/sabbath-school.ts — Sabbath School lesson generation.
import { apiFetch, unwrap } from "@/lib/api/client";
import type { LessonPackage } from "@/types/domain";

export async function generateLesson(
  lessonTitle: string,
  quarterlyTheme?: string,
): Promise<LessonPackage> {
  const res = await apiFetch("/api/v1/sabbath-school/generate", {
    method: "POST",
    body: JSON.stringify({
      lesson_title: lessonTitle,
      quarterly_theme: quarterlyTheme || null,
    }),
  });
  return unwrap<LessonPackage>(res);
}
