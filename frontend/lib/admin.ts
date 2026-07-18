"use client";
// lib/admin.ts — admin token handling + fetch.
//
// middleware.ts gates every /admin request on ?token= (or header). The pages
// capture the token from the URL, keep it for the session, and re-append it to
// intra-admin links (client navigations also pass through the middleware).
import { apiUrl } from "@/lib/api/client";

const KEY = "lp_admin_token";

export function captureAdminToken(): string {
  if (typeof window === "undefined") return "";
  const fromUrl = new URLSearchParams(window.location.search).get("token");
  if (fromUrl) {
    try {
      sessionStorage.setItem(KEY, fromUrl);
    } catch {
      /* session storage blocked */
    }
    return fromUrl;
  }
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function adminHref(path: string): string {
  const token = captureAdminToken();
  return token ? `${path}?token=${encodeURIComponent(token)}` : path;
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  const token = captureAdminToken();
  const res = await fetch(apiUrl(path), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Token": token,
      ...options.headers,
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.error || `Admin request failed (${res.status})`);
  }
  return body.data;
}
