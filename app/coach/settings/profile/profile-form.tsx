"use client";

import { useState, useTransition } from "react";
import { Chip, SectionLabel, TopHeader } from "@/components/ui";

const DISCIPLINES = [
  { id: "strength", label: "Strength" },
  { id: "running", label: "Running" },
  { id: "cycling", label: "Cycling" },
  { id: "hyrox", label: "HYROX" },
  { id: "functional", label: "Functional" },
  { id: "team", label: "Team" },
  { id: "general", label: "General" }
];

const TIMEZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Toronto",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Athens",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland"
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  fontSize: 14,
  border: "1px solid var(--border-default)",
  borderRadius: 8,
  background: "var(--bg-surface)",
  color: "var(--fg-primary)",
  fontFamily: "inherit",
  outline: "none"
};

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: "var(--fg-secondary)",
  textTransform: "none",
  letterSpacing: 0,
  display: "block",
  marginBottom: 6
};

export function ProfileForm({
  initial
}: {
  initial: {
    name: string;
    businessName: string;
    bio: string;
    timezone: string;
    niches: string[];
  };
}) {
  const [name, setName] = useState(initial.name);
  const [businessName, setBusinessName] = useState(initial.businessName);
  const [bio, setBio] = useState(initial.bio);
  const [timezone, setTimezone] = useState(initial.timezone);
  const [niches, setNiches] = useState<string[]>(initial.niches);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(id: string) {
    setNiches((curr) => (curr.includes(id) ? curr.filter((n) => n !== id) : [...curr, id]));
  }

  function showToast(kind: "ok" | "err", msg: string) {
    setToast({ kind, msg });
    setTimeout(() => setToast(null), 2400);
  }

  function save() {
    if (!name.trim()) {
      showToast("err", "Name is required");
      return;
    }
    startTransition(async () => {
      try {
        const res = await fetch("/api/coach/me", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            businessName: businessName.trim(),
            bio: bio.trim(),
            timezone,
            niches
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast("err", data.error || "Could not save");
          return;
        }
        showToast("ok", "Profile saved");
      } catch {
        showToast("err", "Network error");
      }
    });
  }

  return (
    <>
      <TopHeader back backHref="/coach/settings" title="Profile" sub="" />

      <SectionLabel>Basics</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={labelStyle}>Display name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} placeholder="Your name" />
          </div>
          <div>
            <label style={labelStyle}>Business name</label>
            <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} style={inputStyle} placeholder="Optional" />
          </div>
          <div>
            <label style={labelStyle}>Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              style={{ ...inputStyle, resize: "vertical", minHeight: 84, lineHeight: 1.5 }}
              placeholder="Short coach bio for your clients"
            />
          </div>
          <div>
            <label style={labelStyle}>Timezone</label>
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} style={inputStyle}>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <SectionLabel>Disciplines</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card">
          <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginBottom: 10 }}>
            Pick the disciplines you coach.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {DISCIPLINES.map((d) => (
              <Chip key={d.id} active={niches.includes(d.id)} onClick={() => toggle(d.id)}>
                {d.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 16px 24px", display: "flex", gap: 8 }}>
        <button className="btn btn-primary" onClick={save} disabled={pending} style={{ flex: 1 }}>
          {pending ? "Saving…" : "Save changes"}
        </button>
      </div>

      {toast && (
        <div
          style={{
            position: "fixed",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: 110,
            background: toast.kind === "ok" ? "var(--status-good)" : "var(--status-risk)",
            color: "white",
            padding: "10px 16px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 500,
            boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
            zIndex: 50
          }}
        >
          {toast.msg}
        </div>
      )}
    </>
  );
}
