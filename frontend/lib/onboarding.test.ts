import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  apiFetch: vi.fn().mockResolvedValue(new Response("{}")),
}));
vi.mock("@/lib/api/client", () => ({ apiFetch: mocks.apiFetch }));

import { saveStage } from "./onboarding";

describe("onboarding reflections", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.apiFetch.mockClear();
  });

  it("keeps reflection answers on the device when syncing completion status", () => {
    saveStage(1, "completed", { "0": "This reflection is private." });

    const [, options] = mocks.apiFetch.mock.calls[0];
    expect(JSON.parse(String(options.body))).toEqual({ stage_id: 1, status: "completed" });
  });
});
