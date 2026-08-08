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
  // `hex` is the deep ink of the category — it fills the active pill, which
  // carries cream text. The pastel (bg-category-*) is a tint only; it is too
  // mid-tone to sit under text. See tailwind.config.ts.
  prayer: { label: "Prayer & Fasting", hex: "#3C5A96", dot: "bg-category-prayer-ink", chip: "bg-category-prayer/15 text-category-prayer-ink", text: "text-category-prayer-ink" },
  youth: { label: "Youth & Children", hex: "#9A5220", dot: "bg-category-youth-ink", chip: "bg-category-youth/15 text-category-youth-ink", text: "text-category-youth-ink" },
  mission: { label: "Mission & Outreach", hex: "#2E6B50", dot: "bg-category-mission-ink", chip: "bg-category-mission/15 text-category-mission-ink", text: "text-category-mission-ink" },
  health: { label: "Health", hex: "#2B6B65", dot: "bg-category-health-ink", chip: "bg-category-health/15 text-category-health-ink", text: "text-category-health-ink" },
  stewardship: { label: "Stewardship & Offerings", hex: "#8A621D", dot: "bg-category-stewardship-ink", chip: "bg-category-stewardship/15 text-category-stewardship-ink", text: "text-category-stewardship-ink" },
  family: { label: "Family & Women", hex: "#6A4C8C", dot: "bg-category-family-ink", chip: "bg-category-family/15 text-category-family-ink", text: "text-category-family-ink" },
  education: { label: "Education & Media", hex: "#93463F", dot: "bg-category-education-ink", chip: "bg-category-education/15 text-category-education-ink", text: "text-category-education-ink" },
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
