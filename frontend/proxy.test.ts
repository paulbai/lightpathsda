import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createAdminSession } from "./lib/admin-session";
import { proxy } from "./proxy";

describe("admin route proxy", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("rejects the legacy token query parameter", async () => {
    vi.stubEnv("ADMIN_SECRET_TOKEN", "admin-secret");

    const response = await proxy(new NextRequest("https://lightpath.test/admin/dashboard?token=admin-secret"));

    expect(response.status).toBe(403);
  });

  it("allows a valid HttpOnly session cookie", async () => {
    vi.stubEnv("ADMIN_SECRET_TOKEN", "admin-secret");
    const session = await createAdminSession("admin-secret");
    const request = new NextRequest("https://lightpath.test/admin/dashboard", {
      headers: { cookie: `lp_admin_session=${session}` },
    });

    const response = await proxy(request);

    expect(response.status).toBe(200);
  });
});
