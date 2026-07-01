// types/domain.ts — shared domain types (mirror the backend models).

export type SourceTier = "bible" | "egw" | "church_manual" | "fundamentals";
export type Confidence = "high" | "medium" | "partial";
export type FeatureMode = "qa" | "sabbath_school" | "sermon" | "onboarding";

export interface Citation {
  marker: number;
  source_tier: string;
  reference: string;
  excerpt: string;
  confidence: Confidence;
  full_source_url?: string | null;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  is_flagged?: boolean;
}

export interface ChatResponse {
  session_id: string;
  message_id?: string;
  answer: string;
  citations: Citation[];
  flagged: boolean;
}

export interface OnboardingStage {
  id: number;
  stage_number: number;
  stage_key: string;
  title: string;
  description: string;
  estimated_minutes: number;
}

export interface LessonSection {
  heading: string;
  content: string;
}

export interface LessonPackage {
  title: string;
  theme?: string | null;
  sections: LessonSection[];
  citations: Citation[];
  flagged: boolean;
}

export type CalendarCategory =
  | "prayer"
  | "youth"
  | "mission"
  | "health"
  | "stewardship"
  | "family"
  | "education";

export interface CalendarEvent {
  id: string;
  event_year: number;
  event_date_start: string; // YYYY-MM-DD
  event_date_end?: string | null;
  title: string;
  description?: string | null;
  category: CalendarCategory;
  is_offering: boolean;
  offering_destination?: string | null;
  external_url?: string | null;
}
