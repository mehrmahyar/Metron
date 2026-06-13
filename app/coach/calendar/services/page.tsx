import Link from "next/link";
import { redirect } from "next/navigation";
import { IconPill, ListRow, SectionLabel, Tag, TopHeader } from "@/components/ui";
import { IcChevR, IcPlus } from "@/lib/icons";
import { getSession } from "@/lib/auth";
import { getServices } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CalendarServicesPage() {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    redirect("/sign-in?next=/coach/calendar/services");
  }
  const services = await getServices({ coachId: session.coachId });

  return (
    <>
      <TopHeader
        title="Services"
        sub=""
        right={
          <IconPill href="/coach/calendar/services/new">
            <IcPlus size={18} />
          </IconPill>
        }
      />

      <SectionLabel>Active services</SectionLabel>
      {services.length === 0 ? (
        <div style={{ padding: "0 16px 14px" }}>
          <div
            className="card"
            style={{
              padding: 20,
              textAlign: "center",
              fontSize: 13,
              color: "var(--fg-secondary)"
            }}
          >
            No services yet. Create your first one to share a booking link with clients.
            <Link
              href="/coach/calendar/services/new"
              className="btn btn-primary"
              style={{ marginTop: 12, textDecoration: "none", width: "100%", justifyContent: "center" }}
            >
              <IcPlus size={16} /> New service
            </Link>
          </div>
        </div>
      ) : (
        <div
          style={{
            margin: "0 16px 14px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            overflow: "hidden"
          }}
        >
          {services.map((s, i) => {
            const last = i === services.length - 1;
            const meta: string[] = [`${s.duration} min`];
            if (typeof s.price === "number") meta.push(s.price === 0 ? "Free" : `$${s.price}`);
            if (s.weeklyCap) meta.push(`cap ${s.weeklyCap}/wk`);
            return (
              <ListRow
                key={s.id}
                href={`/coach/calendar/services/${s.id}`}
                noBorder={last}
                title={
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    {s.name}
                    {s.approval && <Tag tone="warn">Approval</Tag>}
                    {!s.bookable && <Tag tone="muted">Off</Tag>}
                  </span>
                }
                subtitle={meta.join(" · ")}
                trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
              />
            );
          })}
        </div>
      )}

      <div style={{ padding: "0 16px 14px" }}>
        <Link
          href="/coach/calendar/availability"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 14,
            background: "var(--bg-inset)",
            borderRadius: 12,
            textDecoration: "none",
            color: "inherit",
            fontSize: 13,
            fontWeight: 500
          }}
        >
          <span>Edit availability windows</span>
          <IcChevR size={16} />
        </Link>
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}
