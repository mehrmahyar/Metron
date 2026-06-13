import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { NotificationsView } from "./notifications-view";

export const dynamic = "force-dynamic";

const KEYS = [
  "newCheckin",
  "painFlag",
  "bookingRequest",
  "weeklyDigest",
  "clientMessage"
] as const;

export default async function NotificationsSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const rows = await db.notificationPref.findMany({ where: { userId: session.id } });
  const prefs: Record<string, boolean> = {};
  for (const k of KEYS) prefs[k] = true; // default ON
  for (const r of rows) {
    if ((KEYS as readonly string[]).includes(r.key)) prefs[r.key] = r.enabled;
  }

  return <NotificationsView initial={prefs} />;
}
