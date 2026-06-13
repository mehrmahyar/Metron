import "server-only";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "./auth";
import { db } from "./db";

/**
 * Server helper used at the top of role-specific layouts.
 * - If no session → redirect to /sign-in with the original path preserved.
 * - If session role doesn't match → redirect to the OTHER role's home.
 * - If session matches → return the session for downstream use.
 */
export async function requireCoachOrRedirect(currentPath = "/coach") {
  const session = await getSession();
  if (!session) {
    redirect(`/sign-in?next=${encodeURIComponent(currentPath)}`);
  }
  if (session.role !== "COACH") {
    // Client signed in trying to view coach routes → send them home.
    redirect("/c");
  }
  return session;
}

export async function requireClientOrRedirect(currentPath = "/c") {
  const session = await getSession();
  if (!session) {
    redirect(`/sign-in?next=${encodeURIComponent(currentPath)}`);
  }
  if (session.role !== "CLIENT") {
    // Coach signed in trying to view client routes → send them home.
    redirect("/coach");
  }
  return session;
}

// ───────────────────────────────────────────────────────────────────
// API route guards. Middleware exempts /api/* (Prisma can't run on Edge),
// so every route must enforce auth itself: missing session → 401,
// wrong role → 403, resource owned by someone else → 403.
// Callers branch on `response`:
//   const auth = await requireSession();
//   if (auth.response) return auth.response;
// ───────────────────────────────────────────────────────────────────

type SessionGuard =
  | { session: SessionUser; response: null }
  | { session: null; response: NextResponse };

type CoachGuard =
  | { session: SessionUser & { coachId: string }; response: null }
  | { session: null; response: NextResponse };

export async function requireSession(): Promise<SessionGuard> {
  const session = await getSession();
  if (!session) {
    return { session: null, response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }
  return { session, response: null };
}

export async function requireCoachSession(): Promise<CoachGuard> {
  const session = await getSession();
  if (!session) {
    return { session: null, response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }
  if (session.role !== "COACH" || !session.coachId) {
    return { session: null, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { session: session as SessionUser & { coachId: string }, response: null };
}

type ClientOwnershipGuard =
  | { client: NonNullable<Awaited<ReturnType<typeof db.client.findUnique>>>; response: null }
  | { client: null; response: NextResponse };

// A client resource is accessible to the coach who owns it and to the
// client themself — nobody else.
export async function requireClientOwnership(
  session: SessionUser,
  clientId: string
): Promise<ClientOwnershipGuard> {
  const client = await db.client.findUnique({ where: { id: clientId } });
  if (!client) {
    return { client: null, response: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  }
  const isOwningCoach = session.role === "COACH" && session.coachId === client.coachId;
  const isSelf = session.role === "CLIENT" && session.clientId === client.id;
  if (!isOwningCoach && !isSelf) {
    return { client: null, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { client, response: null };
}
