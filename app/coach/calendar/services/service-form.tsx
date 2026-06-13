"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Service } from "@/lib/types";

type Initial = Partial<Service> & { id?: string };

function Toggle({
  on,
  onChange
}: {
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      style={{
        width: 40,
        height: 24,
        borderRadius: 99,
        background: on ? "var(--accent-primary)" : "var(--bg-inset)",
        border: "1px solid var(--border-subtle)",
        position: "relative",
        padding: 0,
        cursor: "pointer",
        transition: "background 120ms"
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: on ? 18 : 2,
          width: 18,
          height: 18,
          borderRadius: 99,
          background: "white",
          boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
          transition: "left 120ms"
        }}
      />
    </button>
  );
}

function Field({
  label,
  children,
  hint
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: "var(--fg-secondary)",
          textTransform: "none",
          letterSpacing: 0,
        }}
      >
        {label}
      </label>
      {children}
      {hint && <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{hint}</div>}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid var(--border-subtle)",
  background: "var(--bg-surface)",
  fontSize: 14,
  color: "var(--fg-primary)",
  outline: "none",
  width: "100%"
};

export function ServiceForm({ initial, mode }: { initial?: Initial; mode: "new" | "edit" }) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [duration, setDuration] = useState<number>(initial?.duration ?? 60);
  const [price, setPrice] = useState<string>(
    initial?.price !== undefined ? String(initial.price) : ""
  );
  const [weeklyCap, setWeeklyCap] = useState<string>(
    initial?.weeklyCap !== undefined ? String(initial.weeklyCap) : ""
  );
  const [approval, setApproval] = useState<boolean>(initial?.approval ?? false);
  const [bookable, setBookable] = useState<boolean>(initial?.bookable ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!duration || duration <= 0) {
      setError("Duration must be a positive number of minutes.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        duration,
        price: price === "" ? null : Number(price),
        weeklyCap: weeklyCap === "" ? null : Number(weeklyCap),
        approval,
        bookable
      };
      const url = mode === "edit" && initial?.id ? `/api/services/${initial.id}` : "/api/services";
      const method = mode === "edit" ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Could not save service.");
        return;
      }
      router.push("/coach/calendar/services");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ padding: "0 16px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
      <Field label="Name">
        <input
          style={inputStyle}
          value={name}
          placeholder="e.g. 1-on-1 strength session"
          onChange={(e) => setName(e.target.value)}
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

      <Field label="Price" hint="Optional · leave blank for included">
        <input
          type="number"
          min={0}
          style={inputStyle}
          value={price}
          placeholder="$"
          onChange={(e) => setPrice(e.target.value)}
        />
      </Field>

      <Field label="Weekly cap" hint="Max bookings per week (optional)">
        <input
          type="number"
          min={0}
          style={inputStyle}
          value={weeklyCap}
          placeholder="No cap"
          onChange={(e) => setWeeklyCap(e.target.value)}
        />
      </Field>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 14px",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 10
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Requires approval</div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
            Review each request before confirming
          </div>
        </div>
        <Toggle on={approval} onChange={setApproval} />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 14px",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 10
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Bookable</div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
            Shows on your public booking page
          </div>
        </div>
        <Toggle on={bookable} onChange={setBookable} />
      </div>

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
          onClick={() => router.push("/coach/calendar/services")}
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
          {saving ? "Saving…" : mode === "new" ? "Create service" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
