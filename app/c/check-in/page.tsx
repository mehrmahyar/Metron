"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconPill } from "@/components/ui";
import { IcX, IcCheck } from "@/lib/icons";

type Key = "sleep" | "energy" | "stress" | "soreness" | "mood";

const FIELDS: Array<[Key, string, string, string]> = [
  ["sleep", "Sleep quality", "Poor", "Great"],
  ["energy", "Energy", "Wiped", "Buzzing"],
  ["stress", "Stress", "Calm", "Tense"],
  ["soreness", "Soreness", "Fresh", "Sore"],
  ["mood", "Mood", "Low", "High"]
];

export default function CheckIn() {
  const router = useRouter();
  const [vals, setVals] = useState<Record<Key, number>>({ sleep: 4, energy: 3, stress: 3, soreness: 2, mood: 4 });
  const [pain, setPain] = useState<"none" | "little" | "lot">("none");
  const [painNote, setPainNote] = useState("");
  const [reflection, setReflection] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function submit() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sleep: vals.sleep,
          energy: vals.energy,
          stress: vals.stress,
          soreness: vals.soreness,
          mood: vals.mood,
          painFlag: pain !== "none",
          painNote: pain !== "none" ? painNote : null,
          reflection: reflection || null
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save check-in.");
        return;
      }
      setSuccess(true);
      setTimeout(() => {
        router.push("/c");
        router.refresh();
      }, 1200);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, paddingTop: 80, textAlign: "center" }}>
        <div style={{
          width: 64, height: 64, borderRadius: 99,
          background: "color-mix(in srgb, var(--status-good) 18%, transparent)",
          color: "var(--status-good)",
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <IcCheck size={32} />
        </div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>Check-in sent</div>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 4 }}>Your coach will see this in their inbox.</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>Weekly check-in</div>
          <div className="topbar-title">How&rsquo;s the week been?</div>
          <div className="topbar-sub">Takes about 3 minutes</div>
        </div>
        <Link href="/c" aria-label="Close" style={{ color: "inherit", textDecoration: "none" }}>
          <IconPill><IcX size={18} /></IconPill>
        </Link>
      </div>

      <div className="section-label">Wellbeing</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 16 }}>
          {FIELDS.map(([k, label, lo, hi], i) => (
            <div key={k} style={{ marginBottom: i < FIELDS.length - 1 ? 18 : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
                <span className="tab-num mono" style={{ fontSize: 14, fontWeight: 600, color: "var(--accent-primary)" }}>
                  {vals[k]}/5
                </span>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    onClick={() => setVals({ ...vals, [k]: n })}
                    style={{
                      flex: 1,
                      height: 32,
                      borderRadius: 6,
                      background: n <= vals[k] ? "var(--accent-primary)" : "var(--bg-inset)",
                      opacity: n <= vals[k] ? 0.4 + n / 10 : 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 600,
                      color: n <= vals[k] ? "white" : "var(--fg-tertiary)",
                      cursor: "pointer"
                    }}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: "var(--fg-tertiary)" }}>
                <span>{lo}</span>
                <span>{hi}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="section-label">Pain or discomfort</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {(["none", "little", "lot"] as const).map((id) => {
              const active = pain === id;
              const label = id === "none" ? "None" : id === "little" ? "A little" : "A lot";
              const tone = id === "lot" ? "risk" : id === "little" ? "warn" : "good";
              const subtle = `var(--status-${tone}-subtle)`;
              const color = `var(--status-${tone})`;
              return (
                <div
                  key={id}
                  onClick={() => setPain(id)}
                  style={{
                    flex: 1,
                    padding: 12,
                    borderRadius: 8,
                    background: active ? subtle : "var(--bg-inset)",
                    textAlign: "center",
                    fontSize: 13,
                    color: active ? color : "var(--fg-tertiary)",
                    fontWeight: active ? 600 : 500,
                    border: active ? `1.5px solid ${color}` : "1.5px solid transparent",
                    cursor: "pointer"
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>
          {pain !== "none" && (
            <textarea
              value={painNote}
              onChange={(e) => setPainNote(e.target.value)}
              placeholder="Where, when, and how bad?"
              style={{
                width: "100%",
                minHeight: 56,
                padding: "12px 14px",
                background: "var(--bg-inset)",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--fg-primary)",
                border: "none",
                outline: "none",
                resize: "none"
              }}
            />
          )}
        </div>
      </div>

      <div className="section-label">Anything else?</div>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="What went well? What was hard? Anything your coach should know?"
            style={{
              width: "100%",
              minHeight: 80,
              padding: "12px 14px",
              background: "var(--bg-inset)",
              borderRadius: 8,
              fontSize: 13,
              color: "var(--fg-primary)",
              border: "none",
              outline: "none",
              resize: "none"
            }}
          />
        </div>
      </div>

      {error && (
        <div style={{ padding: "0 16px 14px" }}>
          <div role="alert" style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            color: "var(--status-risk)",
            fontSize: 12
          }}>{error}</div>
        </div>
      )}

      <div style={{ padding: "0 16px 20px" }}>
        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="btn btn-primary"
          style={{ width: "100%", padding: 14, justifyContent: "center", opacity: submitting ? 0.7 : 1 }}
        >
          {submitting ? "Sending…" : "Submit check-in"}
        </button>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
}
