import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  getSession,
  destroySession,
  clearSessionCookie,
  SESSION_COOKIE_NAME
} from "@/lib/auth";

// Soft-delete the coach account. The current schema has no `deletedAt`
// column, so for now we just terminate the session and respond ok. Data
// is preserved on disk and can be wiped by an admin if needed.
export async function POST() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (token) await destroySession(token);
  await clearSessionCookie();

  return NextResponse.json({ ok: true, next: "/sign-in" });
}
