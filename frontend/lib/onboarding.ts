// lib/onboarding.ts — New Believer Path progress (device-first).
//
// Progress lives in localStorage (source of truth for the UI, works offline).
// Completion status is mirrored to the backend best-effort; written reflections
// are deliberately kept on the device.
import { apiFetch } from "@/lib/api/client";
import { STAGE_CONTENT } from "@/lib/data/onboarding-content";

const KEY = "lp_onboarding";

export type StageStatus = "not_started" | "in_progress" | "completed";
export interface StageProgress {
  status: StageStatus;
  responses?: Record<string, string>;
}
export type ProgressMap = Record<number, StageProgress>;

export function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveStage(
  stageId: number,
  status: StageStatus,
  responses?: Record<string, string>,
): ProgressMap {
  const map = loadProgress();
  map[stageId] = { status, responses: responses ?? map[stageId]?.responses };
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* storage blocked */
  }
  // Mirror status only; the UI never sends free-text reflections off-device.
  void apiFetch("/api/v1/onboarding/progress", {
    method: "POST",
    body: JSON.stringify({
      stage_id: stageId,
      status,
    }),
  }).catch(() => {});
  return map;
}

export function completedCount(map: ProgressMap): number {
  return STAGE_CONTENT.filter((s) => map[s.stageId]?.status === "completed").length;
}

export function isJourneyComplete(map: ProgressMap): boolean {
  return completedCount(map) === STAGE_CONTENT.length;
}

/** First stage that isn't completed (the "continue" target). */
export function nextStageKey(map: ProgressMap): string {
  const next = STAGE_CONTENT.find((s) => map[s.stageId]?.status !== "completed");
  return (next ?? STAGE_CONTENT[0]).key;
}
