// proxy.ts — admin session gate for /admin/* ONLY (Technical Architecture §5.1, §9.3).
//
// User-facing routes have no proxy and no auth. Admin access uses a short-lived,
// HttpOnly signed cookie; the raw static secret is never accepted in a URL.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/admin-session";

export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/login") {
    return NextResponse.next();
  }
  const session = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (await verifyAdminSession(session, process.env.ADMIN_SECRET_TOKEN)) return NextResponse.next();
  return new NextResponse("Forbidden", { status: 403 });
}

export const config = {
  matcher: ["/admin/:path*"], // user-facing routes are intentionally excluded
};
