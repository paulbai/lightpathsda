// lib/api/client.ts
//
// Every API call includes the X-Device-ID header (Technical Architecture §5.3).
// All functions in lib/api/* call apiFetch — never fetch() directly — so the
// device header is attached in exactly one place.
import { getDeviceId } from "@/lib/device/identity";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function apiFetch(path: string, options: RequestInit = {}) {
  const deviceId = getDeviceId();
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(deviceId ? { "X-Device-ID": deviceId } : {}),
      ...options.headers,
    },
  });
}

/** Base URL for endpoints reached directly (e.g. EventSource SSE). */
export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}

/** Unwrap the backend APIResponse envelope, throwing on { success: false }. */
export async function unwrap<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body.data as T;
}
