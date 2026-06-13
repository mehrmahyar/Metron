"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign up failed");
        return;
      }
      router.push(data.next || "/onboarding");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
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
          maxWidth: 380,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 18
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              color: "var(--fg-tertiary)",
              textTransform: "none",
              letterSpacing: "0.16em",
              fontWeight: 500
            }}
          >
            Metron · Coach
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", margin: "6px 0 4px" }}>
            Create your account
          </h1>
          <p style={{ fontSize: 13, color: "var(--fg-secondary)", margin: 0 }}>
            One workspace. Multi-discipline roster. Calm Monday mornings.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Field label="Your name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              style={inputStyle()}
              placeholder="Alex Chen"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              style={inputStyle()}
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Password (8+ characters)">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              style={inputStyle()}
              placeholder="At least 8 characters"
            />
          </Field>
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

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{ width: "100%", padding: 14, justifyContent: "center", opacity: loading ? 0.7 : 1 }}
        >
          {loading ? "Creating account…" : "Create account → onboarding"}
        </button>

        <p style={{ fontSize: 12, color: "var(--fg-tertiary)", textAlign: "center", margin: 0 }}>
          Already have an account?{" "}
          <Link href="/sign-in" style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 500 }}>
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: "var(--fg-secondary)" }}>{label}</span>
      {children}
    </label>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    padding: "12px 14px",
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
