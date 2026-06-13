"use client";

import { useState } from "react";
import { SectionLabel, TopHeader } from "@/components/ui";

const ITEMS: Array<{ key: string; title: string; subtitle: string }> = [
  { key: "newCheckin", title: "New client check-in", subtitle: "Daily readiness submissions" },
  { key: "painFlag", title: "Pain flag raised", subtitle: "Get pinged when a client flags pain" },
  { key: "bookingRequest", title: "New booking request", subtitle: "Pending sessions for approval" },
  { key: "weeklyDigest", title: "Monday weekly digest", subtitle: "Roster summary every Monday" },
  { key: "clientMessage", title: "New client message", subtitle: "Direct messages in the inbox" }
];

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      aria-pressed={on}
      style={{
        width: 40,
        height: 24,
        borderRadius: 999,
        background: on ? "var(--accent-primary)" : "var(--bg-inset)",
        border: `1px solid ${on ? "var(--accent-primary)" : "var(--border-default)"}`,
        position: "relative",
        cursor: disabled ? "wait" : "pointer",
        padding: 0,
        transition: "background 120ms ease",
        flexShrink: 0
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
          boxShadow: "0 1px 2px rgba(0,0,0,0.18)",
          transition: "left 120ms ease"
        }}
      />
    </button>
  );
}

export function NotificationsView({ initial }: { initial: Record<string, boolean> }) {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(initial);
  const [pending, setPending] = useState<string | null>(null);

  async function toggle(key: string) {
    const next = !prefs[key];
    setPrefs((p) => ({ ...p, [key]: next }));
    setPending(key);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, enabled: next })
      });
      if (!res.ok) {
        // revert
        setPrefs((p) => ({ ...p, [key]: !next }));
      }
    } catch {
      setPrefs((p) => ({ ...p, [key]: !next }));
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <TopHeader back backHref="/coach/settings" title="Notifications" sub="" />

      <SectionLabel>Activity</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {ITEMS.map((item, i) => (
            <div
              key={item.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 14px",
                borderBottom: i === ITEMS.length - 1 ? "none" : "1px solid var(--border-subtle)"
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{item.title}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>{item.subtitle}</div>
              </div>
              <Toggle on={!!prefs[item.key]} onChange={() => toggle(item.key)} disabled={pending === item.key} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 20px 24px", fontSize: 11, color: "var(--fg-tertiary)", lineHeight: 1.5 }}>
        Changes are saved automatically. Push delivery requires the Metron mobile app — email is sent for any
        notification you enable.
      </div>
    </>
  );
}
