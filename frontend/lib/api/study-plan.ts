// lib/api/study-plan.ts — Personal Study Plan. Track listing is PUBLIC.
import { publicFetch, unwrap } from "@/lib/api/client";
import type { StudyTrack } from "@/types/domain";

export async function getTracks(): Promise<StudyTrack[]> {
  const res = await publicFetch("/api/v1/study-plan/tracks");
  return unwrap<StudyTrack[]>(res);
}
