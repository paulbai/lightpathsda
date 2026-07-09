// lib/utils/constants.ts — app-wide constants.
import type { IconName } from "@/components/ui/Icon";
import type { CalendarCategory } from "@/types/domain";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Show in the mobile bottom nav (space-limited to ~5). */
  mobile?: boolean;
}

// Feature navigation. Mirrors the (main) route group — all public, no auth.
// Home is the hub: everything is reachable from its tiles, so the mobile bar
// stays at five thumb-sized targets.
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: "home", mobile: true },
  { href: "/bible", label: "Bible", icon: "bible", mobile: true },
  { href: "/chat", label: "Ask", icon: "chat", mobile: true },
  { href: "/sabbath-school", label: "Sabbath School", icon: "book", mobile: true },
  { href: "/sermon", label: "Sermon Builder", icon: "scroll" },
  { href: "/onboarding", label: "New Believer Path", icon: "path" },
  { href: "/study-plan", label: "Study Plans", icon: "check" },
  { href: "/library", label: "Library", icon: "library" },
  { href: "/prayer", label: "Prayer", icon: "prayer" },
  { href: "/calendar", label: "Calendar", icon: "calendar", mobile: true },
  { href: "/journal", label: "Journal", icon: "journal" },
];

/** Active-route check that doesn't let "/" swallow every path. */
export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Calendar category colour coding (PRD §5.7.3). Full literal Tailwind classes
// so the JIT compiler keeps them (no dynamic-class purging surprises).
export const CATEGORY_META: Record<
  CalendarCategory,
  { label: string; hex: string; dot: string; chip: string; text: string }
> = {
  prayer: { label: "Prayer & Fasting", hex: "#2563EB", dot: "bg-category-prayer", chip: "bg-category-prayer/10 text-category-prayer", text: "text-category-prayer" },
  youth: { label: "Youth & Children", hex: "#EA580C", dot: "bg-category-youth", chip: "bg-category-youth/10 text-category-youth", text: "text-category-youth" },
  mission: { label: "Mission & Outreach", hex: "#16A34A", dot: "bg-category-mission", chip: "bg-category-mission/10 text-category-mission", text: "text-category-mission" },
  health: { label: "Health", hex: "#0D9488", dot: "bg-category-health", chip: "bg-category-health/10 text-category-health", text: "text-category-health" },
  stewardship: { label: "Stewardship & Offerings", hex: "#CA8A04", dot: "bg-category-stewardship", chip: "bg-category-stewardship/10 text-category-stewardship", text: "text-category-stewardship" },
  family: { label: "Family & Women", hex: "#7C3AED", dot: "bg-category-family", chip: "bg-category-family/10 text-category-family", text: "text-category-family" },
  education: { label: "Education & Media", hex: "#DC2626", dot: "bg-category-education", chip: "bg-category-education/10 text-category-education", text: "text-category-education" },
};

export const CATEGORY_ORDER: CalendarCategory[] = [
  "prayer",
  "youth",
  "mission",
  "health",
  "stewardship",
  "family",
  "education",
];

export const CONFIDENCE_LABEL: Record<string, string> = {
  high: "High",
  medium: "Medium",
  partial: "Partial Match",
};

export const SOURCE_TIER_LABEL: Record<string, string> = {
  bible: "Bible",
  egw: "Spirit of Prophecy",
  church_manual: "Church Manual",
  fundamentals: "Fundamental Beliefs",
};
