"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui";

export default function AcceptInviteForm({
  token,
  clientId,
  clientName,
  coachName,
  disciplineLabel
}: {
  token: string;
  clientId: string;
  clientName: string;
  coachName: string;
  disciplineLabel: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(clientName);
  const [password, setPassword] = useState("");
  const [goal, setGoal] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          name,
          email,
          password,
          goal,
          height: height ? Number(height) : null,
          bodyweight: weight ? Number(weight) : null
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not accept invite.");
        return;
      }
      router.push("/c");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "var(--bg-base)"
      }}
    >
      <form
        onSubmit={submit}
        style={{
          width: "100%",
          maxWidth: 400,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16,
          padding: 26,
          display: "flex",
          flexDirection: "column",
          gap: 16
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
          <Avatar name={coachName} size={64} color="#5B5BB3" />
          <div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: "0.16em", fontWeight: 500 }}>
              {disciplineLabel} · invite
            </div>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 4 }}>
              {coachName} wants to coach you.
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 6, lineHeight: 1.5 }}>
              Set a password — you&apos;ll use this to log in and check in weekly.
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Field label="Your name">
            <input value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle()} />
          </Field>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle()} placeholder="you@example.com" />
          </Field>
          <Field label="Password (8+ characters)">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} style={inputStyle()} placeholder="At least 8 characters" />
          </Field>
          <Field label="Your goal (optional)">
            <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} style={{ ...inputStyle(), resize: "none" }} placeholder="e.g. Get stronger on the big three" />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <Field label="Height (cm)">
              <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} style={inputStyle()} placeholder="168" />
            </Field>
            <Field label="Bodyweight (kg)">
              <input type="number" step="0.1" value={weight} onChange={(e) => setWeight(e.target.value)} style={inputStyle()} placeholder="72" />
            </Field>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
              color: "var(--status-risk)",
              fontSize: 12
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ padding: 14, justifyContent: "center", opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Setting up…" : "Accept invite → Open Metron"}
        </button>

        <p style={{ fontSize: 11, color: "var(--fg-tertiary)", textAlign: "center", margin: 0, lineHeight: 1.5 }}>
          By accepting you agree to share your training data with {coachName}.
          You can revoke access anytime in Settings.
        </p>
      </form>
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
