import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getTodaysSession } from "@/lib/data";
import { WorkoutLogger } from "@/components/workout-logger";

export const dynamic = "force-dynamic";

export default async function ClientWorkout() {
  const session = await getSession();
  if (!session || session.role !== "CLIENT" || !session.clientId) {
    return <NotClient />;
  }

  const todaysSession = await getTodaysSession(session.clientId);
  return <WorkoutLogger session={todaysSession} />;
}

function NotClient() {
  return (
    <div
      style={{
        padding: 24,
        paddingTop: 80,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: 12
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 600 }}>Client portal</div>
      <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
        Sign in or accept your coach&apos;s invite to use this surface.
      </div>
      <Link
        href="/sign-in"
        className="btn btn-primary"
        style={{ padding: 12, justifyContent: "center", textDecoration: "none" }}
      >
        Sign in
      </Link>
    </div>
  );
}
