"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IcSend } from "@/lib/icons";

export function MessageComposer({
  threadId,
  placeholder = "Reply…",
  fromMe = true
}: {
  threadId: string;
  placeholder?: string;
  fromMe?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const send = async () => {
    const text = draft.trim();
    if (!text || pending) return;
    const res = await fetch(`/api/threads/${threadId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, fromMe })
    });
    if (!res.ok) return;
    setDraft("");
    startTransition(() => router.refresh());
  };

  return (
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
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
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
        disabled={!draft.trim() || pending}
        aria-label="Send"
        style={{
          width: 32,
          height: 32,
          borderRadius: 99,
          border: "none",
          background: draft.trim() && !pending ? "var(--accent-primary)" : "var(--bg-inset)",
          color: draft.trim() && !pending ? "white" : "var(--fg-tertiary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: draft.trim() && !pending ? "pointer" : "default",
          flexShrink: 0
        }}
      >
        <IcSend size={16} />
      </button>
    </div>
  );
}
