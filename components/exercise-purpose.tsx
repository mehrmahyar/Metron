"use client";

// "Why this" — the calm, collapsed per-exercise purpose line inside the client
// logger card. Two voices, one slot:
//   • If the coach wrote a `purpose` cue, that LEADS — in the coach's voice
//     ("Why · Coach"), with the benefit chip beside it so the category is still
//     visible at a glance. The athlete should feel their person is speaking.
//   • Otherwise the single primary benefit chip IS the summary — no ellipsized
//     noun phrase.
//
// Collapsed = one tap target. Tap to expand into a SHORT, modular detail (chip +
// one-line meaning, the honest timescale caveat, and the source citation) — not
// a paragraph. Never hype, never shame. The whole point is to name the payoff of
// work whose benefit is invisible in the moment (a slow tempo, an easy RPE, a
// tendon-loading block) — and to close it honestly with the timescale.
//
// Spec: docs/research/modular-purpose-ui.md §2.3.

import { useId, useState } from "react";
import { IcChevD, IcClock } from "@/lib/icons";
import { resolveAdaptation } from "@/lib/content/adaptations";
import { categoryForKey } from "@/lib/content/benefit-categories";
import { BenefitChip } from "@/components/benefit-chip";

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

// First sentence/clause of an honest one-liner, trimmed so the detail stays
// modular (the caveats are already written as "adapts over months — that's
// normal"). Splits on the first sentence end or em-dash, keeps the trailing
// period when it's a full sentence. Conservative: returns the whole string when
// there's nothing to trim.
function firstClause(text: string): string {
  const t = text.trim();
  const sentence = t.match(/^[^.!?]*[.!?]/);
  if (sentence) return sentence[0].trim();
  const dash = t.split(/\s+[—–-]\s+/)[0];
  return dash.trim();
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

  // The resolver is TOTAL — it always returns a note. We gate the curated
  // backdrop on the category mapping: a plain exercise with no coach cue and a
  // fallback note (no benefit category) stays quiet rather than showing a
  // generic line.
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
  const category = categoryForKey(note.key);

  // Nothing to say → render nothing (the card is exactly as before).
  if (!coachCue && !category) return null;

  const collapsedLabel = coachCue ? "Why · Coach" : "Why this";

  // The expanded "why it works" one-liner. Default to the category's plain
  // meaning; optionally add the first sentence of the richer library cue below
  // it when it adds something the meaning doesn't (kills the paragraph either
  // way — never the full multi-sentence clientCue).
  const cueFirst = firstClause(note.clientCue);
  const meaning = category?.meaning ?? null;
  const cueAddsMore =
    !!meaning &&
    cueFirst.length > 0 &&
    cueFirst.toLowerCase() !== meaning.toLowerCase() &&
    cueFirst.length <= 130;

  const caveatLine = note.caveat ? firstClause(note.caveat) : null;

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
          minHeight: 44,
          padding: "8px 10px",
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

        {/* Coach voice leads the summary when present (ellipsizes); otherwise
            the chip is the whole summary. */}
        {coachCue && (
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
            {coachCue}
          </span>
        )}

        {/* Primary benefit chip — decorative span, never a nested tab stop.
            flex-shrink:0 so it never ellipsizes. */}
        {category && (
          <span style={{ flexShrink: 0, marginLeft: coachCue ? 0 : "auto" }}>
            <BenefitChip category={category} size="sm" />
          </span>
        )}

        <span
          aria-hidden
          style={{
            display: "inline-flex",
            color: "var(--fg-tertiary)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform var(--t-fast)",
            flexShrink: 0,
            marginLeft: coachCue || category ? 0 : "auto"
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
            gap: 9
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

          {category && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {/* Re-state what was tapped: the chip, then a single short why. */}
              <div>
                <BenefitChip category={category} size="sm" />
              </div>
              <div style={{ fontSize: 12.5, color: "var(--fg-primary)", lineHeight: 1.5 }}>
                {category.meaning}
              </div>
              {cueAddsMore && (
                <div style={{ fontSize: 12, color: "var(--fg-secondary)", lineHeight: 1.5 }}>
                  {cueFirst}
                </div>
              )}

              {caveatLine && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 6,
                    fontSize: 12,
                    color: "var(--fg-tertiary)",
                    lineHeight: 1.45
                  }}
                >
                  <span style={{ display: "inline-flex", flexShrink: 0, marginTop: 1 }}>
                    <IcClock size={12} aria-hidden />
                  </span>
                  <span>{caveatLine}</span>
                </div>
              )}

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "var(--fg-tertiary)",
                  marginTop: 2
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
