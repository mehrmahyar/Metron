import Link from "next/link";
import { ListRow, SectionLabel, TopHeader } from "@/components/ui";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  IcChevR,
  IcDownload,
  IcMail,
  IcSettings,
  IcSun,
  IcUser
} from "@/lib/icons";
import { SignOutButton } from "./sign-out-button";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  const coach = session?.coachId
    ? await db.coach.findUnique({ where: { id: session.coachId } })
    : null;
  const initials = (session?.name || "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <TopHeader
        back
        backHref="/coach"
        title="Settings"
        sub=""
        right={<SignOutButton />}
      />

      <SectionLabel>Profile</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 99,
            background: "#5B5BB3", color: "white",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 600, fontSize: 18
          }}>
            {initials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-0.01em" }}>
              {session?.name || "Coach"}
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
              {session?.email}{coach?.businessName ? ` · ${coach.businessName}` : " · Coach"}
            </div>
          </div>
          <Link href="/coach/settings/profile" style={{ color: "var(--accent-primary)", fontSize: 12, fontWeight: 500, textDecoration: "none" }}>
            Edit
          </Link>
        </div>
      </div>

      <SectionLabel>Account</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <ListRow
            leading={<IcUser size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Profile details"
            subtitle="Name, business, timezone, niches"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/profile"
          />
          <ListRow
            leading={<IcMail size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Password & account"
            subtitle="Change password · export · delete"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/account"
          />
          <ListRow
            leading={<IcSettings size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Notifications"
            subtitle="Check-ins · pain flags · digest"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/notifications"
          />
          <ListRow
            leading={<IcSun size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Appearance"
            subtitle="Light · dark · system"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/appearance"
            noBorder
          />
        </div>
      </div>

      <SectionLabel>Data</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <ListRow
            leading={<IcDownload size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Reports & exports"
            subtitle="Printable reports · CSV downloads"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/reports"
            noBorder
          />
        </div>
      </div>

      <SectionLabel>Subscription & integrations</SectionLabel>
      <div style={{ padding: "0 16px 20px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <ListRow
            leading={<IcSettings size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Billing & plan"
            subtitle="Under construction"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/billing"
          />
          <ListRow
            leading={<IcSettings size={18} style={{ color: "var(--fg-secondary)" }} />}
            title="Integrations"
            subtitle="Strava · Garmin · Apple Health · soon"
            trailing={<IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />}
            href="/coach/settings/integrations"
            noBorder
          />
        </div>
      </div>
    </>
  );
}
