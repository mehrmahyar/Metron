"use client";

import { useState, useTransition } from "react";
import { SectionLabel } from "@/components/ui";
import { IcAlert, IcPlus } from "@/lib/icons";

type Note = { id: string; body: string; createdAt: string };

export function NotesView({
  clientId,
  clientGoal,
  clientFirstName,
  initialNotes
}: {
  clientId: string;
  clientGoal: string;
  clientFirstName: string;
  initialNotes: Note[];
}) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function addNote() {
    if (!draft.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/clients/${clientId}/notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: draft.trim() })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setError(data.error || "Could not save note");
          return;
        }
        const created = await res.json();
        setNotes((prev) => [
          { id: created.id, body: created.body, createdAt: created.createdAt },
          ...prev
        ]);
        setDraft("");
      } catch {
        setError("Network error");
      }
    });
  }

  async function deleteNote(id: string) {
    const prev = notes;
    setNotes((curr) => curr.filter((n) => n.id !== id));
    try {
      const res = await fetch(`/api/clients/${clientId}/notes?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      if (!res.ok) setNotes(prev);
    } catch {
      setNotes(prev);
    }
  }

  return (
    <>
      {clientGoal && (
        <>
          <div style={{ marginTop: 16 }}>
            <SectionLabel>Pinned · goal</SectionLabel>
          </div>
          <div style={{ padding: "0 16px 14px" }}>
            <div
              style={{
                background: "rgba(201,154,43,0.08)",
                border: "1px solid rgba(201,154,43,0.4)",
                borderRadius: 12,
                padding: 14
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <IcAlert size={14} style={{ color: "#C99A2B" }} />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#C99A2B",
                    textTransform: "none",
                    letterSpacing: 0,
                  }}
                >
                  Goal &amp; context
                </span>
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.55 }}>
                {clientGoal}
              </div>
            </div>
          </div>
        </>
      )}

      <SectionLabel>
        New note about {clientFirstName}
      </SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. Knee caved on rep 4 — cue 'spread the floor'..."
            rows={3}
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              background: "transparent",
              resize: "vertical",
              fontFamily: "inherit",
              fontSize: 13,
              color: "var(--fg-primary)",
              lineHeight: 1.55
            }}
          />
          {error && (
            <div style={{ color: "var(--status-risk)", fontSize: 12 }}>{error}</div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="button"
              disabled={pending || !draft.trim()}
              onClick={addNote}
              className="btn btn-primary"
              style={{
                padding: "8px 14px",
                fontSize: 12,
                opacity: pending || !draft.trim() ? 0.5 : 1
              }}
            >
              {pending ? "Saving…" : "Save note"}
            </button>
          </div>
        </div>
      </div>

      <SectionLabel>All notes · {notes.length}</SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
        {notes.length === 0 ? (
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", padding: 12, textAlign: "center" }}>
            No notes yet. Add the first one above.
          </div>
        ) : (
          notes.map((n) => (
            <div
              key={n.id}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                padding: "10px 12px"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, alignItems: "center" }}>
                <span className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                  {new Date(n.createdAt).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => deleteNote(n.id)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--fg-tertiary)",
                    fontSize: 11,
                    padding: 0
                  }}
                >
                  Delete
                </button>
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                {n.body}
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ height: 60 }} />
    </>
  );
}
