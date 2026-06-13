import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const client = await db.client.findUnique({ where: { id } });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.role === "COACH" && session.coachId !== client.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const notes = await db.note.findMany({
    where: { clientId: id },
    orderBy: { createdAt: "desc" }
  });
  return NextResponse.json({ notes });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "COACH") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const client = await db.client.findUnique({ where: { id } });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.coachId !== client.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const text = typeof body.body === "string" ? body.body.trim() : "";
  if (!text) return NextResponse.json({ error: "body required" }, { status: 400 });

  const created = await db.note.create({
    data: { clientId: id, body: text }
  });
  return NextResponse.json({
    id: created.id,
    body: created.body,
    createdAt: created.createdAt.toISOString()
  });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "COACH") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const noteId = url.searchParams.get("id");
  if (!noteId) return NextResponse.json({ error: "id required" }, { status: 400 });

  const note = await db.note.findUnique({ where: { id: noteId } });
  if (!note || note.clientId !== id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const client = await db.client.findUnique({ where: { id } });
  if (!client || session.coachId !== client.coachId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await db.note.delete({ where: { id: noteId } });
  return NextResponse.json({ ok: true });
}
