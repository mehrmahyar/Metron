"use client";

// "Why this" — the calm, collapsed per-exercise purpose line inside the client
// logger card. Two voices, one slot:
//   • If the coach wrote a `purpose` cue, that LEADS — in the coach's voice
//     ("Why · Coach"). The athlete should feel their person is speaking.
//   • Otherwise we surface a curated, deterministic AdaptationNote framed as
//     GENERAL education (not "your coach says"), with its source shown quietly —
//     the same "shows its work" restraint as the ACWR disclosure.
//
// Collapsed = exactly one line. Tap to expand. Never hype, never shame. The
// whole point is to name the payoff of work whose benefit is invisible in the
// moment (a slow tempo, an easy RPE, a tendon-loading block).

import { useId, useState } from "react";
import { IcChevD } from "@/lib/icons";
import { resolveAdaptation, type AdaptationNote } from "@/lib/content/adaptations";

export type ExercisePurposeProps = {
  // Coach-written cue (ProgramExercise.purpose). When present, it leads.
  coachPurpose: string | null;
  // Facets passed straight through to the deterministic resolver.
  exerciseName: string;
  disciplineId: string | null;
  scheme: string | null;
  reps: number | null;
  repsMax: number | null;
  loadMode: string | null;
};

// Coarse, calm one-word headline for the collapsed line, derived from the
// resolved adaptation. We lead the collapsed line with the curated `adaptation`
// noun phrase (e.g. "Tendon stiffness & CSA") trimmed to its first clause so it
// stays a single line on a phone.
function shortAdaptation(note: AdaptationNote): string {
  // Take the part before the first " & " / " / " / "," — keeps it glanceable.
  return note.adaptation.split(/\s*[&/,]\s*/)[0].trim();
}

export function ExercisePurpose({
  coachPurpose,
  exerciseName,
  disciplineId,
  scheme,
  reps,
  repsMax,
  loadMode
}: ExercisePurposeProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const coachCue = coachPurpose?.trim() || null;

  // The resolver is TOTAL — it always returns a note. We still gate the curated
  // backdrop on it being more specific than the pure fallback, so a plain
  // exercise with no coach cue stays quiet rather than showing a generic line.
  const note = resolveAdaptation({
    exerciseName,
    disciplineId,
    // per_set / superset aren't library scheme tokens; passing them is harmless
    // (neutral, never disqualifying) and lets pattern + reps drive the match.
    scheme,
    reps,
    repsMax,
    loadMode
  });
  const hasCurated = note.key !== "general-effort";

  // Nothing to say → render nothing (the card is exactly as before).
  if (!coachCue && !hasCurated) return null;

  // The collapsed one-liner. Coach voice wins the summary when present.
  const collapsedLabel = coachCue ? "Why · Coach" : "Why this";
  const collapsedValue = coachCue ? coachCue : shortAdaptation(note);

  return (
    <div style={{ marginTop: 10 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 10px",
          background: "var(--bg-tint)",
          border: "none",
          borderRadius: "var(--r-sm)",
          cursor: "pointer",
          fontFamily: "inherit",
          textAlign: "left",
          color: "inherit"
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--accent-ink)",
            flexShrink: 0,
            letterSpacing: 0
          }}
        >
          {collapsedLabel}
        </span>
        <span
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 12,
            color: "var(--fg-secondary)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}
        >
          {collapsedValue}
        </span>
        <span
          aria-hidden
          style={{
            display: "inline-flex",
            color: "var(--fg-tertiary)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform var(--t-fast)",
            flexShrink: 0
          }}
        >
          <IcChevD size={14} />
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          className="fade"
          style={{
            marginTop: 6,
            padding: "10px 12px",
            borderLeft: "2px solid var(--accent)",
            background: "var(--bg-tint)",
            borderRadius: "var(--r-sm)",
            display: "flex",
            flexDirection: "column",
            gap: 8
          }}
        >
          {coachCue && (
            <div>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: "var(--accent-ink)",
                  marginBottom: 3,
                  letterSpacing: 0
                }}
              >
                From your coach
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-primary)", lineHeight: 1.5 }}>
                {coachCue}
              </div>
            </div>
          )}

          {hasCurated && (
            <div>
              {coachCue && (
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 600,
                    color: "var(--fg-tertiary)",
                    marginBottom: 3,
                    letterSpacing: 0
                  }}
                >
                  Why it works
                </div>
              )}
              <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.5 }}>
                {note.clientCue}
              </div>
              {note.caveat && (
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--fg-secondary)",
                    lineHeight: 1.5,
                    marginTop: 4
                  }}
                >
                  {note.caveat}
                </div>
              )}
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "var(--fg-tertiary)",
                  marginTop: 6
                }}
              >
                {note.adaptation} · {note.source}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
