import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function toService(s: Awaited<ReturnType<typeof db.service.findFirst>>) {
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
}

async function authorize(id: string) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return { error: NextResponse.json({ error: "Coach session required" }, { status: 401 }) };
  }
  const svc = await db.service.findUnique({ where: { id } });
  if (!svc || svc.coachId !== session.coachId) {
    return { error: NextResponse.json({ error: "Not found" }, { status: 404 }) };
  }
  return { svc };
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authorize(id);
  if ("error" in auth) return auth.error;
  return NextResponse.json(toService(auth.svc));
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authorize(id);
  if ("error" in auth) return auth.error;

  const body = await req.json().catch(() => ({}));
  const { name, duration, price, bookable, approval, weeklyCap } = body as {
    name?: string;
    duration?: number;
    price?: number | null;
    bookable?: boolean;
    approval?: boolean;
    weeklyCap?: number | null;
  };

  if (name !== undefined && !name.trim()) {
    return NextResponse.json({ error: "name cannot be empty" }, { status: 400 });
  }
  if (duration !== undefined && (!Number.isFinite(duration) || duration <= 0)) {
    return NextResponse.json({ error: "duration must be positive" }, { status: 400 });
  }

  const updated = await db.service.update({
    where: { id },
    data: {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(duration !== undefined ? { duration } : {}),
      ...(price !== undefined ? { price } : {}),
      ...(bookable !== undefined ? { bookable } : {}),
      ...(approval !== undefined ? { approval } : {}),
      ...(weeklyCap !== undefined ? { weeklyCap } : {})
    }
  });
  return NextResponse.json(toService(updated));
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authorize(id);
  if ("error" in auth) return auth.error;
  await db.service.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
