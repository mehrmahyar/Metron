import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession, requireClientOwnership } from "@/lib/role-gate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const {
    clientId: bodyClientId,
    sleep,
    energy,
    stress,
    soreness,
    mood,
    painFlag,
    painNote,
    reflection
  } = body ?? {};

  const auth = await requireSession();
  if (auth.response) return auth.response;
  const session = auth.session;

  // Resolve clientId from session if not provided (client portal use)
  const clientId: string | undefined =
    bodyClientId ?? (session.role === "CLIENT" ? session.clientId : undefined);

  if (!clientId) {
    return NextResponse.json({ error: "clientId missing" }, { status: 400 });
  }

  const owned = await requireClientOwnership(session, clientId);
  if (owned.response) return owned.response;

  const created = await db.checkin.create({
    data: {
      clientId,
      sleep: Number(sleep ?? 0),
      energy: Number(energy ?? 0),
      stress: Number(stress ?? 0),
      soreness: Number(soreness ?? 0),
      mood: Number(mood ?? 0),
      painFlag: !!painFlag,
      painNote: painNote ?? null,
      reflection: reflection ?? null
    }
  });

  // Mirror latest wellbeing onto the Client row so coach roster stays current
  await db.client.update({
    where: { id: clientId },
    data: {
      sleep: created.sleep,
      energy: created.energy,
      stress: created.stress,
      soreness: created.soreness,
      mood: created.mood,
      painNote: created.painNote,
      reflection: created.reflection,
      lastCheckin: weekdayShort(created.submittedAt)
    }
  });

  // Post a check-in summary into the client's thread (create thread if absent)
  const summary = `Check-in submitted · Sleep ${created.sleep}/5 · Energy ${created.energy}/5 · Stress ${created.stress}/5 · Soreness ${created.soreness}/5 · Mood ${created.mood}/5${created.painFlag ? ` · Pain: ${created.painNote || "(no note)"}` : ""}${created.reflection ? `\n"${created.reflection}"` : ""}`;
  const time = "just now";
  let thread = await db.thread.findFirst({ where: { clientId } });
  if (!thread) {
    thread = await db.thread.create({
      data: {
        clientId,
        lastMessage: summary,
        lastFromMe: false,
        time,
        unread: 1,
        checkin: true
      }
    });
  } else {
    await db.thread.update({
      where: { id: thread.id },
      data: { lastMessage: summary, lastFromMe: false, time, unread: thread.unread + 1, checkin: true }
    });
  }
  await db.message.create({
    data: {
      threadId: thread.id,
      fromMe: false,
      text: summary,
      time
    }
  });

  // Best-effort: trigger pillar recompute if analytics engine is available
  try {
    const mod = await import("@/lib/analytics");
    if (typeof (mod as any).recomputeAndPersistPillars === "function") {
      await (mod as any).recomputeAndPersistPillars(clientId);
    }
  } catch {
    // analytics engine not yet present — skip silently
  }

  return NextResponse.json({ ok: true, id: created.id });
}

function weekdayShort(d: Date): string {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
}
