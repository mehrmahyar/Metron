"use client";

// The Minimum Lovable Queue Loop. Wraps the computed priority queue in an
// in-place "decide → reply → next" interaction so the coach can close the loop
// without leaving Home. Pure client state; the page stays a server component
// and passes the computed data + a clientId→threadId map down.

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PriorityItem } from "@/components/priority-item";
import { IcSend } from "@/lib/icons";
import type { Client, Discipline } from "@/lib/types";
import type { PriorityScore } from "@/lib/analytics/priority";

type QueueItem = {
  priority: PriorityScore;
  client: Client;
  discipline?: Discipline | null;
  threadId?: string;
};

export function PriorityQueue({ items }: { items: QueueItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [replied, setReplied] = useState<Record<string, boolean>>({});
  const router = useRouter();

  if (items.length === 0) {
    return (
      <div
        className="card"
        style={{ padding: 20, fontSize: 13, color: "var(--fg-tertiary)", textAlign: "center" }}
      >
        Nothing in the queue — every client is on track.
      </div>
    );
  }

  // After a reply lands: collapse the card, mark it replied, and advance focus
  // to the next unreplied item. No confetti — a quiet "Replied" marker only.
  const advanceAfterSend = (clientId: string) => {
    setReplied((r) => ({ ...r, [clientId]: true }));
    const idx = items.findIndex((it) => it.client.id === clientId);
    const next = items
      .slice(idx + 1)
      .find((it) => !replied[it.client.id] && it.client.id !== clientId);
    setOpenId(next ? next.client.id : null);
    // Keep the rest of the surface (counts, roster score) honest with the
    // freshly persisted message.
    router.refresh();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map(({ priority, client, discipline, threadId }) => {
        const expanded = openId === client.id;
        return (
          <PriorityItem
            key={client.id}
            priority={priority}
            client={client}
            discipline={discipline}
            expanded={expanded}
            replied={!!replied[client.id]}
            onToggle={() => setOpenId(expanded ? null : client.id)}
            footer={
              <QuickReply
                client={client}
                threadId={threadId}
                onSent={() => advanceAfterSend(client.id)}
              />
            }
          />
        );
      })}
    </div>
  );
}

// Quick-reply composer. Mirrors MessageComposer's treatment so the visual
// language is shared, but exposes an onSent callback the inbox composer
// doesn't — that callback drives the calm collapse + advance.
function QuickReply({
  client,
  threadId,
  onSent
}: {
  client: Client;
  threadId?: string;
  onSent: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // No thread yet → don't crash. Offer a one-tap path that carries the coach
  // to where they can open one (the client's thread when known, else profile).
  if (!threadId) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 12, color: "var(--fg-tertiary)", lineHeight: 1.45 }}>
          No message thread with {client.name.split(" ")[0]} yet.
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link
            href={`/coach/clients/${client.id}`}
            className="btn btn-secondary"
            style={{ textDecoration: "none", flex: 1, textAlign: "center" }}
          >
            Open profile to start one
          </Link>
        </div>
      </div>
    );
  }

  const send = () => {
    const text = draft.trim();
    if (!text || pending) return;
    setError(false);
    startTransition(async () => {
      const res = await fetch(`/api/threads/${threadId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      if (!res.ok) {
        setError(true);
        return;
      }
      setDraft("");
      onSent();
    });
  };

  const ready = !!draft.trim() && !pending;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "flex-end",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-lg)",
          padding: "8px 8px 8px 12px"
        }}
      >
        <textarea
          ref={inputRef}
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Reply to ${client.name.split(" ")[0]}…`}
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            resize: "none",
            fontFamily: "inherit",
            fontSize: 14,
            color: "var(--fg-primary)",
            minHeight: 28,
            maxHeight: 100,
            padding: "4px 0"
          }}
        />
        <button
          onClick={send}
          disabled={!ready}
          aria-label="Send reply"
          style={{
            width: 32,
            height: 32,
            borderRadius: 99,
            border: "none",
            background: ready ? "var(--accent-primary)" : "var(--bg-inset)",
            color: ready ? "white" : "var(--fg-tertiary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: ready ? "pointer" : "default",
            flexShrink: 0
          }}
        >
          <IcSend size={16} />
        </button>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 11, color: error ? "var(--risk)" : "var(--fg-tertiary)" }}>
          {error ? "Couldn't send — try again." : "Sends to your thread with this client."}
        </span>
        <Link
          href={`/coach/inbox/${threadId}`}
          style={{ fontSize: 11, color: "var(--fg-tertiary)", textDecoration: "none" }}
        >
          Open full thread →
        </Link>
      </div>
    </div>
  );
}
