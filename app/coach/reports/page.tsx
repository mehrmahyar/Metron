import Link from "next/link";
import { SectionLabel, TopHeader } from "@/components/ui";
import { IcChevR, IcDownload, IcFileText, IcUsers } from "@/lib/icons";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const session = await getSession();
  const clients = session?.coachId
    ? await db.client.findMany({
        where: { coachId: session.coachId },
        orderBy: { name: "asc" },
        select: { id: true, name: true, disciplineId: true }
      })
    : [];

  return (
    <>
      <TopHeader title="Reports" sub="" />

      <SectionLabel>Roster-wide</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        <ReportCard
          icon={IcUsers}
          title="Roster report"
          sub="All clients"
          href="/coach/reports/roster/print"
          openLabel="Open print view"
        />
        <CSVCard
          title="Roster · CSV"
          sub="CSV export"
          href="/api/exports/roster.csv"
        />
      </div>

      <SectionLabel>Per client</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        {clients.length === 0 ? (
          <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            padding: 16,
            fontSize: 13,
            color: "var(--fg-secondary)",
            textAlign: "center"
          }}>
            Add your first client to generate per-client reports.
          </div>
        ) : (
          <div style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden"
          }}>
            {clients.map((c, i) => (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 14px",
                  borderBottom: i < clients.length - 1 ? "1px solid var(--border-subtle)" : "none"
                }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: "var(--bg-inset)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--accent-primary)"
                }}>
                  <IcFileText size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>
                    {c.disciplineId}
                  </div>
                </div>
                <Link
                  href={`/coach/reports/clients/${c.id}/print`}
                  className="btn btn-secondary"
                  style={{ padding: "6px 10px", fontSize: 11, textDecoration: "none", gap: 4 }}
                >
                  Print
                </Link>
                <a
                  href={`/api/exports/checkins.csv?clientId=${c.id}`}
                  aria-label={`Export check-ins for ${c.name}`}
                  style={{
                    width: 30, height: 30, borderRadius: 99,
                    background: "var(--bg-inset)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "var(--fg-primary)", textDecoration: "none"
                  }}
                >
                  <IcDownload size={14} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <SectionLabel>Other exports</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        <CSVCard
          title="Workout logs · CSV"
          sub="All sets across your roster"
          href="/api/exports/workouts.csv"
        />
      </div>

      <div style={{ height: 60 }} />
    </>
  );
}

function ReportCard({
  icon: Icon,
  title,
  sub,
  href,
  openLabel
}: {
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  title: string;
  sub: string;
  href: string;
  openLabel: string;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
      <div style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: 14,
        display: "flex",
        alignItems: "center",
        gap: 12
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "var(--bg-inset)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--accent-primary)"
        }}>
          <Icon size={20} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{title}</div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>{sub}</div>
          <div style={{ fontSize: 11, color: "var(--accent-primary)", marginTop: 6, fontWeight: 500 }}>
            {openLabel} →
          </div>
        </div>
        <IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
      </div>
    </Link>
  );
}

function CSVCard({ title, sub, href }: { title: string; sub: string; href: string }) {
  return (
    <a href={href} style={{ textDecoration: "none", color: "inherit" }} download>
      <div style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 12,
        padding: 12,
        display: "flex",
        alignItems: "center",
        gap: 12
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: "var(--bg-inset)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, fontWeight: 600, color: "var(--fg-secondary)",
          letterSpacing: 0,
        }}>
          CSV
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{title}</div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>{sub}</div>
        </div>
        <IcDownload size={16} style={{ color: "var(--fg-tertiary)" }} />
      </div>
    </a>
  );
}
