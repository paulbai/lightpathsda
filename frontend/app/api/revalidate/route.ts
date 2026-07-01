// app/api/revalidate/route.ts — admin-triggered cache revalidation.
// Used for the annual January calendar update (PRD §5.7.6). Admin-token gated.
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const token = req.headers.get("x-admin-token");
  if (!token || token !== process.env.ADMIN_SECRET_TOKEN) {
    return NextResponse.json({ revalidated: false, error: "Forbidden" }, { status: 403 });
  }
  const { path } = (await req.json().catch(() => ({}))) as { path?: string };
  if (path) revalidatePath(path);
  return NextResponse.json({ revalidated: Boolean(path), path: path ?? null });
}
