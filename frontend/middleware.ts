// middleware.ts — admin token gate for /admin/* ONLY (Technical Architecture §5.1, §9.3).
//
// This is the entire access-control surface of the frontend. User-facing routes
// have NO middleware, no auth, no redirect. /admin is gated by a static token
// (X-Admin-Token header or ?token=) compared to ADMIN_SECRET_TOKEN — a
// server-only env var that is never exposed to the browser.
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token =
    req.headers.get("x-admin-token") ?? req.nextUrl.searchParams.get("token");
  if (token && token === process.env.ADMIN_SECRET_TOKEN) {
    return NextResponse.next();
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export const config = {
  matcher: ["/admin/:path*"], // user-facing routes are intentionally excluded
};
