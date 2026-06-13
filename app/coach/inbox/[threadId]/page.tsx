import { notFound } from "next/navigation";
import Link from "next/link";
import { Avatar, MessageBubble, TopHeader } from "@/components/ui";
import { MessageComposer } from "@/components/message-composer";
import { getClient, getThread, getThreadMessages } from "@/lib/data";

export const dynamic = "force-dynamic";

function WellbeingDots({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center", minWidth: 44 }}>
      <div
        style={{
          fontSize: 10,
          color: "var(--fg-tertiary)",
          textTransform: "none",
          letterSpacing: 0,
          fontWeight: 500
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", gap: 3 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            style={{
              width: 6,
              height: 6,
              borderRadius: 99,
              background: n <= value ? "var(--accent-primary)" : "var(--bg-inset)"
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default async function InboxThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await params;
  const thread = await getThread(threadId);
  if (!thread) notFound();

  const client = await getClient(thread.clientId);
  if (!client) notFound();

  const allMessages = await getThreadMessages(threadId);
  const displayMessages =
    allMessages.length > 0
      ? allMessages
      : [{ id: "m-stub-1", threadId, fromMe: false, text: thread.lastMessage, time: thread.time }];

  return (
    <>
      <TopHeader back backHref="/coach/inbox" />

      <div style={{ padding: "0 16px 12px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 14px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)"
          }}
        >
          <Avatar name={client.name} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{client.name}</div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
              {client.programName} · Wk {client.programWeek}/{client.programWeeks}
            </div>
          </div>
          <Link
            href={`/coach/clients/${client.id}`}
            style={{ fontSize: 12, fontWeight: 500, color: "var(--accent-primary)", textDecoration: "none" }}
          >
            View profile
          </Link>
        </div>
      </div>

      {thread.checkin && (
        <div style={{ padding: "0 16px 12px" }}>
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-lg)",
              padding: "12px 14px"
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 500,
                color: "var(--fg-secondary)",
                textTransform: "none",
                letterSpacing: 0,
                marginBottom: 10
              }}
            >
              Latest check-in
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 6,
                marginBottom: client.painNote ? 10 : 0
              }}
            >
              <WellbeingDots label="Sleep" value={client.wellbeing.sleep} />
              <WellbeingDots label="Energy" value={client.wellbeing.energy} />
              <WellbeingDots label="Stress" value={client.wellbeing.stress} />
              <WellbeingDots label="Sore" value={client.wellbeing.soreness} />
              <WellbeingDots label="Mood" value={client.wellbeing.mood} />
            </div>
            {client.painNote && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  background: "var(--status-warn-subtle)",
                  color: "var(--status-warn)",
                  padding: "8px 10px",
                  borderRadius: "var(--radius-sm)"
                }}
              >
                Pain: {client.painNote}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {displayMessages.map((m) => (
          <MessageBubble key={m.id} text={m.text} time={m.time} me={m.fromMe} />
        ))}
      </div>

      <div style={{ padding: "10px 16px 16px" }}>
        <MessageComposer threadId={threadId} placeholder={`Reply to ${client.name}…`} fromMe />
      </div>
    </>
  );
}
