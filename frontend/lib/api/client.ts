// lib/api/client.ts
//
// Device-scoped API calls include X-Device-ID. Public catalogue reads use
// publicFetch instead, keeping an unnecessary persistent identifier off those
// requests.
import { getDeviceId } from "@/lib/device/identity";

// API base resolution:
//  1. NEXT_PUBLIC_API_URL, when explicitly set.
//  2. On HTTPS (production/Vercel): same-origin — /api/v1/* is rewritten to
//     the backend by frontend/vercel.json, so no CORS and no extra config.
//  3. On HTTP (local dev / phone on the same WiFi): <this hostname>:8000.
function apiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) return process.env.NEXT_PUBLIC_API_URL;
  if (typeof window !== "undefined") {
    if (window.location.protocol === "https:") return "";
    return `http://${window.location.hostname}:8000`;
  }
  return "http://localhost:8000";
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const deviceId = getDeviceId();
  return fetch(`${apiBase()}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(deviceId ? { "X-Device-ID": deviceId } : {}),
      ...options.headers,
    },
  });
}

/** Fetch a public resource without a device identifier or browser cookies. */
export async function publicFetch(path: string, options: RequestInit = {}) {
  return fetch(`${apiBase()}${path}`, {
    ...options,
    credentials: "omit",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
}

/** Base URL for endpoints reached directly (e.g. EventSource SSE). */
export function apiUrl(path: string): string {
  return `${apiBase()}${path}`;
}

/** Unwrap the backend APIResponse envelope, throwing on { success: false }. */
export async function unwrap<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body.data as T;
}
