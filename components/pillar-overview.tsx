// PillarOverview — the all-pillars "how am I doing overall?" read for the
// client home. One calm section: a deterministic overall-read sentence, the
// discipline-aware OrbitalPillars constellation (gestalt), and the six pillar
// tiles beneath it (legible + tappable into each drilldown). Home is the
// lobby; each tile links into /c/progress/[key] for the depth.
//
// Hard rule: the client surface never shames. Every tone the constellation and
// the tiles see is already softened (warn/risk → info) via the shared
// athlete-tone helper, so nothing here ever renders risk-red or alarm-amber.
//
// Tokens-only, no new deps. Server-renderable: it composes the client-only
// OrbitalPillars as a child but owns no state itself.

import Link from "next/link";
import { OrbitalPillars } from "@/components/signature";
import { softenTone, athleteToneColor } from "@/lib/analytics/athlete-tone";
import type { PillarTile, Tone } from "@/lib/analytics/types";

/**
 * Deterministic overall-read sentence (no LLM). Counts softened tones and
 * leads with the strength, names attention calmly, never alarms. Discipline-
 * agnostic — it counts tones, it doesn't name discipline-specific metrics.
 * Returns null when no pillar has data (caller renders the empty state).
 */
export function overallRead(tiles: PillarTile[]): string | null {
  const softened = tiles.map((t) => softenTone(t.tone));
  const withData = softened.filter((t) => t !== "muted");
  if (withData.length === 0) return null;
  const goods = softened.filter((t) => t === "good").length;
  const infos = softened.filter((t) => t === "info").length;
  if (infos === 0) return "You're tracking well across the board.";
  if (goods >= infos) return "Strong in most areas — a couple worth a look.";
  return "Building back — steady wins this.";
}

export function PillarOverview({ tiles }: { tiles: PillarTile[] }) {
  const read = overallRead(tiles);

  // No pillar has data yet — render a single talking card, never an empty
  // constellation or six "—" tiles.
  if (read === null) {
    return (
      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-md)",
            boxShadow: "var(--sh-xs)",
            padding: 18
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--fg-primary)", lineHeight: 1.5 }}>
            Your pillars fill in as you train.
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", lineHeight: 1.5, marginTop: 4 }}>
            Log a couple of sessions and check in — this is where you&apos;ll see how you&apos;re
            tracking across the board.
          </div>
        </div>
      </div>
    );
  }

  // Softened tones only — the constellation must never see warn/risk. We omit
  // numeric `value` so OrbitalPillars derives a calm magnitude from tone (the
  // non-quantified read we want here; magnitude-driven polygon is a follow-up).
  const constellationPillars = tiles.map((t) => ({ tone: softenTone(t.tone) as Tone }));
  const labels = tiles.map((t) => t.label);

  return (
    <>
      {/* Hero: one calm sentence + the discipline-aware constellation. */}
      <div style={{ padding: "0 16px 14px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-md)",
            boxShadow: "var(--sh-xs)",
            padding: 18
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500, color: "var(--fg-primary)", lineHeight: 1.5 }}>
            {read}
          </div>
          <div style={{ marginTop: 10 }}>
            <OrbitalPillars pillars={constellationPillars} labels={labels} size={200} interactive />
          </div>
        </div>
      </div>

      {/* The six discipline-aware tiles — same data + softened tone the
          constellation uses, now legible and each a tap target. */}
      <div
        style={{
          padding: "0 16px 14px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8
        }}
      >
        {tiles.map((t) => (
          <Link
            key={t.key}
            href={`/c/progress/${t.key}`}
            style={{
              textDecoration: "none",
              color: "inherit",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--r-md)",
              boxShadow: "var(--sh-xs)",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 4
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: "var(--fg-secondary)",
                textTransform: "none",
                letterSpacing: 0,
                fontWeight: 500
              }}
            >
              {t.label}
            </div>
            <div
              className="tab-num"
              style={{
                fontSize: 18,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                color: athleteToneColor(t.tone)
              }}
            >
              {t.value}
            </div>
            {t.sub && <div style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>{t.sub}</div>}
          </Link>
        ))}
      </div>
    </>
  );
}
