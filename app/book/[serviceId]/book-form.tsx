"use client";

import { useMemo, useState } from "react";

type Service = {
  id: string;
  name: string;
  duration: number;
  price: number | null;
  approval: boolean;
  description: string;
};

type Slot = { day: number; start: number };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function formatTime(min: number) {
  const hh = Math.floor(min / 60);
  const mm = min % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function BookForm({
  service,
  coach,
  availability,
  taken,
  knownClient
}: {
  service: Service;
  coach: { name: string; businessName: string | null };
  availability: Array<{ weekday: number; start: number; end: number }>;
  taken: Array<{ day: number; start: number; duration: number }>;
  knownClient: { name: string; email: string } | null;
}) {
  const [name, setName] = useState(knownClient?.name || "");
  const [email, setEmail] = useState(knownClient?.email || "");
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<Slot | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ status: "APPROVED" | "PENDING" } | null>(null);

  const slots = useMemo<Slot[]>(() => {
    const out: Slot[] = [];
    for (const block of availability) {
      for (let t = block.start; t + service.duration <= block.end; t += 30) {
        const conflict = taken.some(
          (ev) =>
            ev.day === block.weekday &&
            t < ev.start + ev.duration &&
            t + service.duration > ev.start
        );
        if (!conflict) out.push({ day: block.weekday, start: t });
      }
    }
    return out;
  }, [availability, taken, service.duration]);

  const slotsByDay = useMemo(() => {
    const map = new Map<number, Slot[]>();
    for (const s of slots) {
      const arr = map.get(s.day) || [];
      arr.push(s);
      map.set(s.day, arr);
    }
    return map;
  }, [slots]);

  async function submit() {
    if (!picked) {
      setError("Pick a time slot first.");
      return;
    }
    if (!name.trim()) {
      setError("Add your name.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          day: picked.day,
          start: picked.start,
          guestName: name.trim(),
          guestEmail: email.trim() || undefined,
          note: note.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not book — try another time.");
        return;
      }
      setDone({ status: data.status });
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <main style={{ minHeight: "100dvh", background: "var(--bg-base)", padding: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          maxWidth: 380, width: "100%",
          background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
          borderRadius: 16, padding: 28, textAlign: "center",
          display: "flex", flexDirection: "column", gap: 12
        }}>
          <div style={{ fontSize: 22, fontWeight: 600 }}>
            {done.status === "APPROVED" ? "Booked!" : "Request sent"}
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.5 }}>
            {done.status === "APPROVED"
              ? `${service.name} is confirmed for ${DAYS[picked!.day]} at ${formatTime(picked!.start)} with ${coach.name}.`
              : `${coach.name} will confirm your request shortly. You'll hear back at ${email || "the email you used to book"}.`}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100dvh", background: "var(--bg-base)", padding: 20 }}>
      <div style={{ maxWidth: 460, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: "0.16em", fontWeight: 500 }}>
            Book a session
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", margin: "4px 0 4px" }}>
            {service.name}
          </h1>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
            with {coach.name}{coach.businessName ? ` · ${coach.businessName}` : ""} · {service.duration} min{service.price != null ? ` · $${service.price}` : ""}
          </div>
          {service.description && (
            <div style={{ marginTop: 8, fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.5 }}>
              {service.description}
            </div>
          )}
          {service.approval && (
            <div style={{
              marginTop: 10, padding: "8px 12px", borderRadius: 8,
              background: "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
              color: "var(--accent-primary)", fontSize: 12
            }}>
              This service requires coach approval.
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500, marginBottom: 8 }}>
            Pick a time
          </div>
          {slots.length === 0 ? (
            <div style={{
              padding: 16, fontSize: 13, color: "var(--fg-secondary)",
              background: "var(--bg-surface)", border: "1px dashed var(--border-default)",
              borderRadius: 12, textAlign: "center"
            }}>
              No open slots right now — the coach hasn&apos;t published availability yet.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Array.from(slotsByDay.entries()).map(([day, daySlots]) => (
                <div key={day} className="card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>{DAYS[day]}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {daySlots.map((s) => {
                      const active = picked?.day === s.day && picked.start === s.start;
                      return (
                        <button
                          key={`${s.day}-${s.start}`}
                          type="button"
                          onClick={() => setPicked(s)}
                          style={{
                            all: "unset",
                            padding: "8px 12px",
                            borderRadius: 8,
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 500,
                            background: active ? "var(--accent-primary)" : "var(--bg-inset)",
                            color: active ? "white" : "var(--fg-primary)",
                            border: active ? "none" : "1px solid var(--border-subtle)"
                          }}
                        >
                          {formatTime(s.start)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Field label="Your name">
            <input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle()} placeholder="Full name" />
          </Field>
          <Field label="Email (optional but recommended)">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle()} placeholder="you@example.com" />
          </Field>
          <Field label="Anything the coach should know? (optional)">
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} style={{ ...inputStyle(), resize: "none" }} />
          </Field>
        </div>

        {error && (
          <div role="alert" style={{
            padding: "10px 12px", borderRadius: 10,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            color: "var(--status-risk)", fontSize: 12
          }}>{error}</div>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="btn btn-primary"
          style={{ padding: 14, justifyContent: "center", opacity: submitting ? 0.7 : 1 }}
        >
          {submitting ? "Booking…" : service.approval ? "Request booking" : "Confirm booking"}
        </button>

        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textAlign: "center" }}>
          Powered by Metron
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 11, fontWeight: 500, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    padding: "10px 12px",
    background: "var(--bg-inset)",
    border: "1px solid transparent",
    borderRadius: 10,
    fontSize: 14,
    color: "var(--fg-primary)",
    outline: "none",
    fontFamily: "inherit",
    width: "100%"
  };
}
