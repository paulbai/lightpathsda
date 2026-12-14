import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  getDeviceId,
  getDisplayName,
  hasSeenDisclaimer,
  initDeviceId,
  isFirstVisit,
  markDisclaimerSeen,
  setDisplayName,
} from "./identity";

describe("device identity", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("creates one device id and preserves it across later calls", () => {
    const uuid = vi.spyOn(crypto, "randomUUID").mockReturnValue("device-123");

    expect(isFirstVisit()).toBe(true);
    expect(initDeviceId()).toBe("device-123");
    expect(initDeviceId()).toBe("device-123");
    expect(getDeviceId()).toBe("device-123");
    expect(uuid).toHaveBeenCalledTimes(1);
  });

  it("keeps a trimmed display name and disclaimer acknowledgement locally", () => {
    expect(getDisplayName()).toBe("Friend");
    expect(hasSeenDisclaimer()).toBe(false);

    setDisplayName("  Sister Mary  ");
    markDisclaimerSeen();

    expect(getDisplayName()).toBe("Sister Mary");
    expect(hasSeenDisclaimer()).toBe(true);
  });
});
