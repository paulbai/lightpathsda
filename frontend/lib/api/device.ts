// lib/api/device.ts — device register / rename.
import { apiFetch, unwrap } from "@/lib/api/client";

export async function registerDevice(deviceId: string, displayName: string) {
  const res = await apiFetch("/api/v1/device/register", {
    method: "POST",
    body: JSON.stringify({ device_id: deviceId, display_name: displayName }),
  });
  return unwrap<Record<string, unknown>>(res);
}

export async function updateDisplayName(displayName: string) {
  const res = await apiFetch("/api/v1/device/name", {
    method: "PATCH",
    body: JSON.stringify({ display_name: displayName }),
  });
  return unwrap<Record<string, unknown>>(res);
}
