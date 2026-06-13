import Link from "next/link";

export type ProfileTabId =
  | "overview"
  | "program"
  | "analytics"
  | "body"
  | "history"
  | "notes";

const TABS: Array<{ id: ProfileTabId; label: string; slug: string }> = [
  { id: "overview", label: "Overview", slug: "" },
  { id: "program", label: "Program", slug: "program" },
  { id: "analytics", label: "Analytics", slug: "analytics" },
  { id: "body", label: "Body", slug: "body" },
  { id: "history", label: "History", slug: "history" },
  { id: "notes", label: "Notes", slug: "notes" }
];

export function ProfileTabs({
  id,
  active
}: {
  id: string;
  active: ProfileTabId;
}) {
  return (
    <div
      style={{
        padding: "0 20px 6px",
        display: "flex",
        gap: 18,
        borderBottom: "1px solid var(--border-subtle)",
        overflowX: "auto"
      }}
    >
      {TABS.map((t) => {
        const isActive = t.id === active;
        const href = t.slug
          ? `/coach/clients/${id}/${t.slug}`
          : `/coach/clients/${id}`;
        return (
          <Link
            key={t.id}
            href={href}
            style={{
              padding: "10px 0",
              fontSize: 13,
              fontWeight: 500,
              color: isActive ? "var(--fg-primary)" : "var(--fg-tertiary)",
              borderBottom: isActive
                ? "2px solid var(--accent-primary)"
                : "2px solid transparent",
              marginBottom: -1,
              textDecoration: "none",
              whiteSpace: "nowrap",
              flexShrink: 0
            }}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
