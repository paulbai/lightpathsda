// lib/api/onboarding.ts — New Believer Path. Stage listing is PUBLIC.
import { apiFetch, unwrap } from "@/lib/api/client";
import type { OnboardingStage } from "@/types/domain";

export async function getStages(): Promise<OnboardingStage[]> {
  const res = await apiFetch("/api/v1/onboarding/stages");
  return unwrap<OnboardingStage[]>(res);
}
