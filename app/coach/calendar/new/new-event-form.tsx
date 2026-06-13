"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const KIND_OPTIONS = [
  { id: "session", label: "Session" },
  { id: "block", label: "Block / Focus" },
  { id: "check-in", label: "Check-in" },
  { id: "service", label: "Service" }
];

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid var(--border-subtle)",
  background: "var(--bg-surface)",
  fontSize: 14,
  color: "var(--fg-primary)",
  outline: "none",
  width: "100%",
  fontFamily: "inherit"
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: "var(--fg-secondary)",
          textTransform: "none",
          letterSpacing: 0
        }}
      >
        {label}
      </label>
      {children}
      {hint && <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{hint}</div>}
    </div>
  );
}

function timeToMins(t: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  if (h < 0 || h > 23 || mm < 0 || mm > 59) return null;
  return h * 60 + mm;
}

export function NewEventForm({ clients }: { clients: { id: string; name: string }[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [day, setDay] = useState<number>(0);
  const [startTime, setStartTime] = useState("09:00");
  const [duration, setDuration] = useState<number>(60);
  const [clientId, setClientId] = useState<string>("");
  const [sub, setSub] = useState("");
  const [kind, setKind] = useState<string>("session");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setError(null);
    const startMins = timeToMins(startTime);
    if (startMins == null) {
      setError("Start time must be HH:MM (24-hour).");
      return;
    }
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!duration || duration <= 0) {
      setError("Duration must be a positive number of minutes.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day,
          start: startMins,
          duration,
          title: title.trim(),
          sub: sub.trim() || undefined,
          clientId: clientId || undefined,
          kind,
          status: "confirmed"
        })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Could not create event.");
        return;
      }
      router.push("/coach/calendar");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <Field label="Title">
        <input
          style={inputStyle}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. 1-on-1 with Sarah"
          required
        />
      </Field>

      <Field label="Kind">
        <select style={inputStyle} value={kind} onChange={(e) => setKind(e.target.value)}>
          {KIND_OPTIONS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Day">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {DAY_LABELS.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(i)}
              aria-pressed={day === i}
              style={{
                padding: "8px 12px",
                borderRadius: 99,
                border: "1px solid var(--border-subtle)",
                background: day === i ? "var(--fg-primary)" : "var(--bg-surface)",
                color: day === i ? "white" : "var(--fg-primary)",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                fontFamily: "inherit"
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Start (HH:MM)">
          <input
            style={inputStyle}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            placeholder="09:00"
          />
        </Field>
        <Field label="Duration (minutes)">
          <input
            type="number"
            min={5}
            step={5}
            style={inputStyle}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
        </Field>
      </div>

      <Field label="Client" hint="Optional — links the event to a client">
        <select
          style={inputStyle}
          value={clientId}
          onChange={(e) => setClientId(e.target.value)}
        >
          <option value="">— No client —</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Subtitle" hint="Optional — e.g. session focus">
        <input
          style={inputStyle}
          value={sub}
          onChange={(e) => setSub(e.target.value)}
          placeholder="e.g. Upper body"
        />
      </Field>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            border: "1px solid color-mix(in srgb, var(--status-risk) 35%, transparent)",
            color: "var(--status-risk)",
            fontSize: 12
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button
          type="button"
          onClick={() => router.push("/coach/calendar")}
          style={{
            flex: 1,
            padding: "12px 14px",
            borderRadius: 10,
            background: "var(--bg-inset)",
            border: "none",
            color: "var(--fg-primary)",
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer"
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          style={{
            flex: 1.4,
            padding: "12px 14px",
            borderRadius: 10,
            background: "var(--fg-primary)",
            border: "none",
            color: "white",
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 500,
            cursor: saving ? "default" : "pointer",
            opacity: saving ? 0.7 : 1
          }}
        >
          {saving ? "Saving…" : "Create event"}
        </button>
      </div>
    </form>
  );
}
