// Edge proxy (Next 16's `proxy` convention — formerly `middleware.ts`).
// Gates /coach/* and /c/* behind a session cookie. We don't decode the cookie
// here (Prisma can't run on Edge) — we just check presence. Real validation
// happens server-side in lib/auth.getSession().
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/auth-edge";

const PROTECTED_PREFIXES = ["/coach", "/c"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Always allow these regardless of session
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/avatars") ||
    pathname.startsWith("/book") ||
    pathname === "/favicon.ico" ||
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/accept-invite" ||
    pathname === "/"
  ) {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!isProtected) return NextResponse.next();

  const session = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/sign-in";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|avatars|favicon.ico).*)"]
};
