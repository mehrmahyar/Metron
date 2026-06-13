import { redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { getThreads } from "@/lib/data";
import { db } from "@/lib/db";
import { InboxList, type InboxThread } from "./inbox-list";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/inbox");
  }

  const threads = await getThreads({ coachId: session.coachId });

  // Resolve client names in one go so the list can render avatars/names.
  const ids = Array.from(new Set(threads.map((t) => t.clientId)));
  const clients = ids.length
    ? await db.client.findMany({
        where: { id: { in: ids } },
        select: { id: true, name: true }
      })
    : [];
  const nameById = Object.fromEntries(clients.map((c) => [c.id, c.name]));

  const items: InboxThread[] = threads.map((t) => ({
    id: t.id,
    clientId: t.clientId,
    clientName: nameById[t.clientId] ?? "Unknown",
    lastMessage: t.lastMessage,
    lastFromMe: t.lastFromMe,
    time: t.time,
    unread: t.unread,
    pinned: Boolean(t.pinned),
    checkin: Boolean(t.checkin)
  }));

  const unreadCount = items.reduce((n, t) => n + (t.unread > 0 ? 1 : 0), 0);
  const checkinCount = items.filter((t) => t.checkin).length;

  return (
    <>
      <TopHeader
        title="Inbox"
        sub={`${unreadCount} unread · ${checkinCount} check-in ${checkinCount === 1 ? "reply" : "replies"}`}
      />
      <InboxList items={items} />
    </>
  );
}
