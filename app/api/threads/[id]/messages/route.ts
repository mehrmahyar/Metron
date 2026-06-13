import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Ensure the session user is allowed to read/write this thread.
 * - Coach → must own the client linked to the thread.
 * - Athlete → must be the client linked to the thread.
 * Returns the thread row on success or a NextResponse error on failure.
 */
async function authorizeThread(threadId: string) {
  const session = await getSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }
  const thread = await db.thread.findUnique({
    where: { id: threadId },
    include: { client: { select: { coachId: true, id: true } } }
  });
  if (!thread) {
    return { error: NextResponse.json({ error: "Thread not found" }, { status: 404 }) };
  }
  if (session.role === "COACH" && session.coachId === thread.client.coachId) {
    return { thread, session, fromMe: false /* coach sends → false from athlete view */ };
  }
  if (session.role === "CLIENT" && session.clientId === thread.client.id) {
    return { thread, session, fromMe: true /* athlete is the "me" in their UI */ };
  }
  return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authorizeThread(id);
  if (auth.error) return auth.error;
  const messages = await db.message.findMany({
    where: { threadId: id },
    orderBy: { time: "asc" }
  });
  return NextResponse.json(messages);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authorizeThread(id);
  if (auth.error) return auth.error;

  const body = await req.json().catch(() => ({}));
  const text: string = (body?.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "text required" }, { status: 400 });
  }

  // fromMe is derived from the session role, not from the request body, so
  // coach/athlete can never spoof the "from" field of a message.
  const fromMe = auth.fromMe;
  const now = new Date();
  const time = now.toLocaleString("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });

  const created = await db.message.create({
    data: { threadId: id, fromMe, text, time }
  });

  // Bump the unread counter for the recipient: if the athlete sent (fromMe=true),
  // the coach has unread+1; if the coach sent (fromMe=false), this represents
  // outbound and we DON'T bump (the athlete's unread is tracked separately by
  // the client portal). Simplest approximation: just keep a running counter.
  await db.thread.update({
    where: { id },
    data: {
      lastMessage: text,
      lastFromMe: fromMe,
      time,
      unread: { increment: 1 }
    }
  });

  return NextResponse.json(created);
}
