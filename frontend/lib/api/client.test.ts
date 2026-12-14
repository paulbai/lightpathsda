import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/device/identity", () => ({
  getDeviceId: () => "device-123",
}));

import { apiFetch, publicFetch } from "./client";

describe("API request privacy", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
  });

  it("omits the device identifier from public catalogue reads", async () => {
    await publicFetch("/api/v1/calendar/events");

    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect(new Headers(options?.headers).get("X-Device-ID")).toBeNull();
  });

  it("continues to identify device-scoped requests", async () => {
    await apiFetch("/api/v1/chat/history/session-1");

    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect(new Headers(options?.headers).get("X-Device-ID")).toBe("device-123");
  });
});
