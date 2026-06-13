import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireCoach } from "@/lib/auth";

const ALLOWED_NICHES = new Set([
  "strength",
  "running",
  "cycling",
  "hyrox",
  "functional",
  "team",
  "general"
]);

export async function POST(req: Request) {
  let session;
  try {
    session = await requireCoach();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const {
    name,
    businessName,
    bio,
    timezone,
    niches
  } = body as {
    name?: string;
    businessName?: string;
    bio?: string;
    timezone?: string;
    niches?: string[];
  };

  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Display name is required" }, { status: 400 });
  }
  if (name.trim().length > 80) {
    return NextResponse.json({ error: "Name is too long" }, { status: 400 });
  }
  if (bio && bio.length > 1000) {
    return NextResponse.json({ error: "Bio is too long" }, { status: 400 });
  }

  const cleanNiches = Array.isArray(niches)
    ? niches.filter((n) => typeof n === "string" && ALLOWED_NICHES.has(n))
    : [];

  await db.coach.update({
    where: { id: session.coachId },
    data: {
      name: name.trim(),
      businessName: businessName?.trim() || null,
      bio: bio?.trim() || null,
      timezone: timezone?.trim() || "UTC",
      niches: cleanNiches.join(",")
    }
  });

  await db.user.update({
    where: { id: session.id },
    data: { name: name.trim() }
  });

  return NextResponse.json({ ok: true });
}
