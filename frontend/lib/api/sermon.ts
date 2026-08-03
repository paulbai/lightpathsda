// lib/api/sermon.ts — Sermon framework generation (flexible inputs).
import { apiFetch, unwrap } from "@/lib/api/client";
import type { LessonPackage, SermonAudience, SermonLength } from "@/types/domain";

export async function generateSermon(input: {
  topic?: string;
  scripture?: string;
  context?: string;
  audience: SermonAudience;
  length: SermonLength;
}): Promise<LessonPackage> {
  const res = await apiFetch("/api/v1/sermon/generate", {
    method: "POST",
    body: JSON.stringify({
      topic: input.topic || null,
      scripture: input.scripture || null,
      context: input.context || null,
      audience: input.audience,
      length: input.length,
    }),
  });
  return unwrap<LessonPackage>(res);
}
