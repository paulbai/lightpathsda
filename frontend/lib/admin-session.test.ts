import { describe, expect, it } from "vitest";

import { createAdminSession, verifyAdminSession } from "./admin-session";

describe("admin sessions", () => {
  it("creates a short-lived signed session instead of retaining the raw token", async () => {
    const session = await createAdminSession("admin-secret", 1_700_000_000);

    expect(session).not.toContain("admin-secret");
    await expect(verifyAdminSession(session, "admin-secret", 1_700_000_000 + 60)).resolves.toBe(true);
    await expect(verifyAdminSession(session, "wrong-secret", 1_700_000_000 + 60)).resolves.toBe(false);
  });
});
