"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TopHeader } from "@/components/ui";

const patterns = ["Squat", "Hinge", "Push", "Pull", "Carry", "Core", "Cardio"] as const;
type Pattern = (typeof patterns)[number];

export default function NewExercisePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [muscle, setMuscle] = useState("");
  const [equipment, setEquipment] = useState("");
  const [pattern, setPattern] = useState<Pattern>("Squat");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fieldLabel = {
    fontSize: 11,
    color: "var(--fg-secondary)",
    textTransform: "none" as const,
    letterSpacing: 0,
    fontWeight: 500,
    marginBottom: 6
  };
  const fieldStyle = {
    width: "100%",
    padding: "10px 12px",
    background: "var(--bg-surface)",
    border: "1px solid var(--border-subtle)",
    borderRadius: 10,
    fontSize: 14,
    color: "var(--fg-primary)",
    outline: "none"
  };

  async function create() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the exercise a name.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmed,
          muscle: muscle.trim(),
          equip: equipment.trim(),
          pattern
        })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `Save failed (${res.status})`);
      }
      router.push("/coach/exercises");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save exercise");
      setSaving(false);
    }
  }

  return (
    <>
      <TopHeader
        back
        backHref="/coach/exercises"
        crumbs={
          <>
            <Link href="/coach/exercises" style={{ color: "inherit", textDecoration: "none" }}>
              Exercise library
            </Link>
            {" / New"}
          </>
        }
        title="Custom exercise"
        sub="Add your own movement to the library."
      />

      <div style={{ padding: "0 20px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div style={fieldLabel}>Name</div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Goblet squat"
            style={fieldStyle}
          />
        </div>
        <div>
          <div style={fieldLabel}>Muscle groups</div>
          <input
            value={muscle}
            onChange={(e) => setMuscle(e.target.value)}
            placeholder="e.g. Quads · glutes"
            style={fieldStyle}
          />
        </div>
        <div>
          <div style={fieldLabel}>Equipment</div>
          <input
            value={equipment}
            onChange={(e) => setEquipment(e.target.value)}
            placeholder="e.g. Kettlebell"
            style={fieldStyle}
          />
        </div>
        <div>
          <div style={fieldLabel}>Pattern</div>
          <select
            value={pattern}
            onChange={(e) => setPattern(e.target.value as Pattern)}
            style={fieldStyle}
          >
            {patterns.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          style={{
            margin: "0 16px 12px",
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--status-risk-subtle)",
            color: "var(--status-risk)",
            fontSize: 13
          }}
        >
          {error}
        </div>
      )}

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <Link
          href="/coach/exercises"
          className="btn btn-secondary"
          style={{ flex: 1, textDecoration: "none" }}
        >
          Cancel
        </Link>
        <button
          onClick={create}
          disabled={saving || !name.trim()}
          className="btn btn-primary"
          style={{ flex: 1.5, opacity: saving || !name.trim() ? 0.6 : 1 }}
        >
          {saving ? "Saving…" : "Create exercise"}
        </button>
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}
