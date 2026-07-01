// lib/device/identity.ts
//
// The most critical frontend file (Technical Architecture §5.2). Everything
// that would have depended on Supabase Auth depends on this module instead.
// Identity is a client-generated device_id (UUID v4) in localStorage; there is
// no account, password, or session.
import { v4 as uuidv4 } from "uuid";

const DEVICE_ID_KEY = "lp_device_id";
const DISPLAY_NAME_KEY = "lp_display_name";
const DISCLAIMER_KEY = "lp_disclaimer_shown";

export function getDeviceId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(DEVICE_ID_KEY);
}

export function initDeviceId(): string {
  const existing = getDeviceId();
  if (existing) return existing;
  const newId = uuidv4();
  localStorage.setItem(DEVICE_ID_KEY, newId);
  return newId;
}

export function getDisplayName(): string {
  if (typeof window === "undefined") return "Friend";
  return localStorage.getItem(DISPLAY_NAME_KEY) || "Friend";
}

export function setDisplayName(name: string): void {
  localStorage.setItem(DISPLAY_NAME_KEY, name.trim() || "Friend");
}

export function isFirstVisit(): boolean {
  if (typeof window === "undefined") return false;
  return !localStorage.getItem(DEVICE_ID_KEY);
}

export function hasSeenDisclaimer(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(DISCLAIMER_KEY) === "true";
}

export function markDisclaimerSeen(): void {
  localStorage.setItem(DISCLAIMER_KEY, "true");
}
