import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, createSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { email, password, name } = body as { email?: string; password?: string; name?: string };

  if (!email || !password || !name) {
    return NextResponse.json({ error: "Missing email, password, or name" }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await db.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await db.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name: name.trim(),
      role: "COACH"
    }
  });

  // Coach profile shell — onboarding wizard fills the rest
  await db.coach.create({
    data: {
      userId: user.id,
      name: user.name,
      email: user.email,
      bio: ""
    }
  });

  const token = await createSession(user.id);
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, userId: user.id, next: "/onboarding" });
}
