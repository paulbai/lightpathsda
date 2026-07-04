// lib/api/sermon.ts — Sermon framework generation.
import { apiFetch, unwrap } from "@/lib/api/client";
import type { LessonPackage, SermonAudience, SermonLength } from "@/types/domain";

export async function generateSermon(input: {
  primaryScripture: string;
  theme?: string;
  audience: SermonAudience;
  length: SermonLength;
}): Promise<LessonPackage> {
  const res = await apiFetch("/api/v1/sermon/generate", {
    method: "POST",
    body: JSON.stringify({
      primary_scripture: input.primaryScripture,
      theme: input.theme || null,
      audience: input.audience,
      length: input.length,
    }),
  });
  return unwrap<LessonPackage>(res);
}
