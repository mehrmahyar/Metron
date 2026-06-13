"use client";

import { useState } from "react";
import Link from "next/link";
import { Avatar, IconPill, MessageBubble } from "@/components/ui";
import { IcChevL, IcSend } from "@/lib/icons";

const seed = [
  { id: "m1", fromMe: true, text: "Hit a heavy 3 on squat. Felt good but woke up tight.", time: "Sun 9:45pm" },
  { id: "m2", fromMe: false, text: "Great work on Friday — that 180 felt clean. Let's take it easier today and let the knee settle.", time: "Mon 7:00am" },
  { id: "m3", fromMe: false, text: "Looking forward to your check-in.", time: "Mon 7:01am" },
  { id: "m4", fromMe: true, text: "Sounds good. Will do RDL light + lunges today.", time: "Mon 7:14am" }
];

export default function ClientCoachThread() {
  const [composing, setComposing] = useState("");
  const [list, setList] = useState(seed);

  function send() {
    if (!composing.trim()) return;
    setList([...list, { id: `m${list.length + 1}`, fromMe: true, text: composing.trim(), time: "now" }]);
    setComposing("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
      <div style={{ paddingTop: 16 }}>
        <div style={{ padding: "0 16px 10px", display: "flex", alignItems: "center", gap: 8 }}>
          <Link href="/c/inbox" aria-label="Back" style={{ color: "inherit", textDecoration: "none" }}>
            <IconPill><IcChevL size={18} /></IconPill>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <Avatar name="Alex Chen" size={32} color="#5B5BB3" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Alex Chen</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Coach · usually replies within a day</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, padding: "8px 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {list.map((m) => (
          <MessageBubble key={m.id} text={m.text} time={m.time} me={m.fromMe} />
        ))}
      </div>

      <div
        style={{
          padding: "12px 16px",
          background: "var(--bg-surface)",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          position: "sticky",
          bottom: 80,
          zIndex: 20
        }}
      >
        <textarea
          value={composing}
          onChange={(e) => setComposing(e.target.value)}
          placeholder="Message Alex…"
          rows={1}
          style={{
            flex: 1,
            padding: "10px 14px",
            background: "var(--bg-inset)",
            border: "none",
            outline: "none",
            borderRadius: 18,
            resize: "none",
            fontSize: 14,
            lineHeight: 1.4,
            color: "var(--fg-primary)",
            fontFamily: "inherit"
          }}
        />
        <button
          onClick={send}
          aria-label="Send"
          style={{
            width: 38,
            height: 38,
            borderRadius: 99,
            background: "var(--accent-primary)",
            color: "white",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <IcSend size={16} />
        </button>
      </div>
    </div>
  );
}
