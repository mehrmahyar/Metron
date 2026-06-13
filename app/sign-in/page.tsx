"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignIn />
    </Suspense>
  );
}

function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || undefined;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        return;
      }
      router.push(next || data.next || "/coach");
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
        flexDirection: "column",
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
            Metron
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", margin: "6px 0 4px" }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 13, color: "var(--fg-secondary)", margin: 0 }}>
            Sign in to keep coaching.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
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
          <Field label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              style={inputStyle()}
              placeholder="Your password"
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
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <p style={{ fontSize: 12, color: "var(--fg-tertiary)", textAlign: "center", margin: 0 }}>
          New here?{" "}
          <Link href="/sign-up" style={{ color: "var(--accent-primary)", textDecoration: "none", fontWeight: 500 }}>
            Create coach account
          </Link>
        </p>
      </form>

      <Link href="/" style={{ marginTop: 20, fontSize: 12, color: "var(--fg-tertiary)", textDecoration: "none" }}>
        ← Back to landing
      </Link>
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
