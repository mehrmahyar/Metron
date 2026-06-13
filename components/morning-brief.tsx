import Link from "next/link";
import type { Client, Priority } from "@/lib/types";
import { IcChevR } from "@/lib/icons";

function timeGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Good night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
}

/**
 * Morning brief hero — the calm one-line focal point at the top of /coach.
 * Renders a soft tinted card with: greeting · short status line · primary CTA
 * pointing to the highest-severity priority's client profile (or a fallback
 * empty state when nothing is flagged).
 */
export function MorningBrief({
  coachName,
  clients,
  priorities
}: {
  coachName: string | null;
  clients: Pick<Client, "id" | "name" | "primaryFlag">[];
  priorities: Priority[];
}) {
  const firstName = (coachName ?? "").split(" ")[0] || "Coach";
  // Sort priorities by severity: risk > warn > info > good
  const order: Record<string, number> = { risk: 0, warn: 1, info: 2, good: 3, muted: 4 };
  const sorted = [...priorities].sort(
    (a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9)
  );
  const topPriority = sorted[0];
  const topClient = topPriority
    ? clients.find((c) => c.id === topPriority.clientId)
    : undefined;

  const flaggedCount = priorities.filter(
    (p) => p.severity === "risk" || p.severity === "warn"
  ).length;

  // Short status line — uses ≤6 words.
  const status =
    flaggedCount === 0
      ? "All quiet today."
      : flaggedCount === 1
        ? "1 client needs you today."
        : `${flaggedCount} clients need you today.`;

  return (
    <div
      style={{
        margin: "16px 16px 14px",
        padding: "18px 20px",
        background: "var(--bg-subtle)",
        borderRadius: "var(--radius-lg)",
        display: "flex",
        flexDirection: "column",
        gap: 12
      }}
    >
      <div>
        <div
          style={{
            fontSize: 13,
            color: "var(--fg-tertiary)",
            fontWeight: 500,
            marginBottom: 4
          }}
        >
          {timeGreeting()}, {firstName}.
        </div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "var(--fg-primary)"
          }}
        >
          {status}
        </div>
      </div>

      {topClient && (
        <Link
          href={`/coach/clients/${topClient.id}`}
          className="btn btn-primary"
          style={{
            alignSelf: "flex-start",
            textDecoration: "none",
            padding: "10px 16px",
            fontSize: 13,
            display: "inline-flex",
            alignItems: "center",
            gap: 6
          }}
        >
          Review {topClient.name.split(" ")[0]}
          <IcChevR size={14} />
        </Link>
      )}
    </div>
  );
}
