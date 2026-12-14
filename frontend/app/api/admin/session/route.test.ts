import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { verifyAdminSession } from "@/lib/admin-session";
import { POST } from "./route";

describe("admin session route", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("exchanges a token for an HttpOnly, Strict, short-lived signed cookie", async () => {
    vi.stubEnv("ADMIN_SECRET_TOKEN", "admin-secret");
    vi.stubEnv("NODE_ENV", "production");
    const request = new NextRequest("https://lightpath.test/api/admin/session", {
      method: "POST",
      body: JSON.stringify({ token: "admin-secret" }),
      headers: { "Content-Type": "application/json" },
    });

    const response = await POST(request);
    const setCookie = response.headers.get("set-cookie") ?? "";
    const session = setCookie.match(/lp_admin_session=([^;]+)/)?.[1];

    expect(response.status).toBe(200);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("SameSite=strict");
    expect(setCookie).toContain("Secure");
    expect(setCookie).not.toContain("admin-secret");
    await expect(verifyAdminSession(session, "admin-secret")).resolves.toBe(true);
  });

  it("rejects an invalid token without issuing a session", async () => {
    vi.stubEnv("ADMIN_SECRET_TOKEN", "admin-secret");
    const request = new NextRequest("https://lightpath.test/api/admin/session", {
      method: "POST",
      body: JSON.stringify({ token: "incorrect" }),
      headers: { "Content-Type": "application/json" },
    });

    const response = await POST(request);

    expect(response.status).toBe(403);
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
