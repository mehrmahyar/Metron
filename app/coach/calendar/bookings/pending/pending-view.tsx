"use client";

import { useState } from "react";
import { Avatar, SectionLabel } from "@/components/ui";
import { IcCheck, IcX } from "@/lib/icons";

type Request = {
  id: string;
  serviceName: string;
  duration: number;
  day: number;
  start: number;
  requesterName: string;
  requesterEmail: string;
  note: string;
};

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatWhen(day: number, start: number, duration: number) {
  const hh = Math.floor(start / 60);
  const mm = start % 60;
  return `${dayLabels[day] || "—"} · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${duration}m`;
}

export function PendingBookingsView({ initial }: { initial: Request[] }) {
  const [pending, setPending] = useState<Request[]>(initial);
  const [decided, setDecided] = useState<Array<{ id: string; action: "APPROVED" | "DECLINED"; name: string }>>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handle(id: string, action: "APPROVE" | "DECLINE") {
    const req = pending.find((r) => r.id === id);
    if (!req) return;
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/calendar/bookings/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save decision.");
        return;
      }
      setPending((p) => p.filter((r) => r.id !== id));
      setDecided((d) => [
        ...d,
        { id, action: action === "APPROVE" ? "APPROVED" : "DECLINED", name: req.requesterName }
      ]);
    } catch {
      setError("Network error.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <SectionLabel>{pending.length} awaiting</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {pending.length === 0 && decided.length === 0 ? (
          <div style={{
            padding: 24, textAlign: "center", fontSize: 13, color: "var(--fg-secondary)",
            border: "1px dashed var(--border-default)", borderRadius: 12, background: "var(--bg-surface)"
          }}>
            No booking requests right now.
          </div>
        ) : (
          pending.map((r) => (
            <div
              key={r.id}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 12,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 10
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Avatar name={r.requesterName} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{r.requesterName}</div>
                  <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                    {r.requesterEmail || "no email on file"}
                  </div>
                </div>
              </div>
              <div style={{
                fontSize: 12, color: "var(--fg-secondary)",
                background: "var(--bg-inset)", borderRadius: 8, padding: "8px 10px"
              }}>
                <div style={{ fontWeight: 500, color: "var(--fg-primary)" }}>{r.serviceName}</div>
                <div className="tab-num" style={{ marginTop: 2 }}>{formatWhen(r.day, r.start, r.duration)}</div>
                {r.note && <div style={{ marginTop: 4, fontStyle: "italic" }}>&ldquo;{r.note}&rdquo;</div>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() => handle(r.id, "DECLINE")}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: 10, gap: 6, color: "var(--status-risk)" }}
                >
                  <IcX size={14} /> Decline
                </button>
                <button
                  type="button"
                  disabled={busy === r.id}
                  onClick={() => handle(r.id, "APPROVE")}
                  className="btn btn-primary"
                  style={{ flex: 1.4, padding: 10, gap: 6, opacity: busy === r.id ? 0.6 : 1 }}
                >
                  <IcCheck size={14} /> {busy === r.id ? "Saving…" : "Approve"}
                </button>
              </div>
            </div>
          ))
        )}

        {error && (
          <div role="alert" style={{
            padding: "10px 12px", borderRadius: 10,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            color: "var(--status-risk)", fontSize: 12
          }}>{error}</div>
        )}
      </div>

      {decided.length > 0 && (
        <>
          <SectionLabel>Just decided</SectionLabel>
          <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
            {decided.map((d) => (
              <div
                key={d.id}
                style={{
                  fontSize: 12, color: "var(--fg-secondary)",
                  background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
                  borderRadius: 8, padding: "10px 12px",
                  display: "flex", justifyContent: "space-between"
                }}
              >
                <span>{d.name}</span>
                <span style={{
                  color: d.action === "APPROVED" ? "var(--status-good)" : "var(--status-risk)",
                  fontWeight: 600
                }}>
                  {d.action}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
