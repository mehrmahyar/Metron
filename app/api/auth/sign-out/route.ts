import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearSessionCookie, destroySession, SESSION_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: Request) {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (token) await destroySession(token);
  await clearSessionCookie();
  // If the request was a same-origin form submission (sidebar Sign out
  // button), redirect to the landing page so the browser navigates away
  // from the protected route.
  const accept = req.headers.get("accept") ?? "";
  if (accept.includes("text/html")) {
    return NextResponse.redirect(new URL("/sign-in", req.url), { status: 303 });
  }
  return NextResponse.json({ ok: true });
}
