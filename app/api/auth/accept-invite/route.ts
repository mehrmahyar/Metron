import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  hashPassword,
  consumeInviteToken,
  markInviteConsumed,
  createSession,
  setSessionCookie
} from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { token, name, email, password, goal, height, bodyweight } = body as {
    token?: string;
    name?: string;
    email?: string;
    password?: string;
    goal?: string;
    height?: number | null;
    bodyweight?: number | null;
  };

  if (!token || !email || !password || !name) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }

  const consumed = await consumeInviteToken(token);
  if (!consumed) {
    return NextResponse.json({ error: "Invite expired or already used" }, { status: 410 });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await db.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists. Sign in instead." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await db.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: "CLIENT"
    }
  });

  await db.client.update({
    where: { id: consumed.clientId },
    data: {
      userId: user.id,
      name: name.trim(),
      email: normalizedEmail,
      goal: goal?.trim() || "",
      height: height ?? null,
      bodyweight: bodyweight ?? 0,
      bodyweightStart: bodyweight ?? 0
    }
  });

  await markInviteConsumed(token);

  const sessionToken = await createSession(user.id);
  await setSessionCookie(sessionToken);

  return NextResponse.json({ ok: true });
}
