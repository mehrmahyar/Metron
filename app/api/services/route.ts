import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const toService = (s: Awaited<ReturnType<typeof db.service.findFirst>>) => {
  if (!s) return null;
  return {
    id: s.id,
    name: s.name,
    duration: s.duration,
    price: s.price ?? undefined,
    bookable: s.bookable,
    approval: s.approval,
    weeklyCap: s.weeklyCap ?? undefined
  };
};

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "service";
}

export async function GET() {
  // Coach-side only. The public booking page reads its service server-side
  // via lib/db, not through this endpoint.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const services = await db.service.findMany({ where: { coachId: session.coachId } });
  return NextResponse.json(services.map((s) => toService(s)).filter(Boolean));
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Coach session required" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const { name, duration, price, bookable, approval, weeklyCap } = body as {
    name?: string;
    duration?: number;
    price?: number | null;
    bookable?: boolean;
    approval?: boolean;
    weeklyCap?: number | null;
  };
  if (!name || typeof duration !== "number" || duration <= 0) {
    return NextResponse.json({ error: "name and positive duration required" }, { status: 400 });
  }
  // Build an id that doesn't collide with any existing service.
  const base = slugify(name);
  let id = base;
  let counter = 1;
  while (await db.service.findUnique({ where: { id } })) {
    id = `${base}-${counter++}`;
  }
  const created = await db.service.create({
    data: {
      id,
      coachId: session.coachId,
      name: name.trim(),
      duration,
      price: typeof price === "number" ? price : null,
      bookable: bookable !== false,
      approval: approval === true,
      weeklyCap: typeof weeklyCap === "number" ? weeklyCap : null
    }
  });
  return NextResponse.json(toService(created));
}
