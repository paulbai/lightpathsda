"use client";
// lib/admin.ts — authenticated admin navigation + fetch.
//
// Authentication is held in an HttpOnly cookie established by /admin/login.
// The browser never stores, appends, or sends the raw static token again.
import { apiUrl } from "@/lib/api/client";

export function adminHref(path: string): string {
  return path;
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(apiUrl(path), {
    ...options,
    credentials: "include",
    headers,
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.error || `Admin request failed (${res.status})`);
  }
  return body.data;
}
