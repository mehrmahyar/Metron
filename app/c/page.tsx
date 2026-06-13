import Link from "next/link";
import { Avatar, IconPill } from "@/components/ui";
import { IcChevR, IcClipboard, IcMenu, IcPlay } from "@/lib/icons";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { MetronScore, LiveDot } from "@/components/signature";

export const dynamic = "force-dynamic";

type ClientWithCoach = NonNullable<Awaited<ReturnType<typeof loadClient>>>;

async function loadClient(clientId: string) {
  return db.client.findUnique({
    where: { id: clientId },
    include: { coach: { select: { name: true } }, discipline: true }
  });
}

export default async function ClientHome() {
  const session = await getSession();
  if (!session || session.role !== "CLIENT" || !session.clientId) {
    return <NotClient />;
  }
  const client = await loadClient(session.clientId);
  if (!client) return <NotClient />;

  const latestCheckin = await db.checkin.findFirst({
    where: { clientId: client.id },
    orderBy: { submittedAt: "desc" }
  });
  const latestThread = await db.thread.findFirst({ where: { clientId: client.id } });
  const latestMessage = latestThread
    ? await db.message.findFirst({
        where: { threadId: latestThread.id, fromMe: true },
        orderBy: { createdAt: "desc" }
      })
    : null;

  const firstName = client.name.split(" ")[0] || client.name;
  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  const checkinNeeded = !latestCheckin || daysSince(latestCheckin.submittedAt) >= 5;

  // Readiness score — average of last check-in's wellbeing (1–5 → 0–100).
  const wb = latestCheckin
    ? (latestCheckin.sleep + latestCheckin.energy + (6 - latestCheckin.stress) + (6 - latestCheckin.soreness) + latestCheckin.mood) / 5
    : 3.6;
  const readiness = Math.max(0, Math.min(100, Math.round((wb / 5) * 100)));

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="topbar">
        <div>
          <div style={{ fontSize: 11, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
            {dateLabel}
          </div>
          <div className="display" style={{ fontSize: 28, marginTop: 2 }}>
            {greet()}, {firstName}.
          </div>
        </div>
        <Link href="/c/inbox" style={{ color: "inherit", textDecoration: "none" }}>
          <IconPill><IcMenu size={18} /></IconPill>
        </Link>
      </div>

      {/* Readiness hero */}
      <div style={{ padding: "0 16px 16px" }}>
        <div
          className="grid-texture rise"
          style={{
            borderRadius: "var(--r-lg)",
            border: "1px solid var(--border-default)",
            background: "var(--bg-raised)",
            boxShadow: "var(--sh-xs)",
            padding: "20px 18px 22px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10
          }}
        >
          <MetronScore
            score={readiness}
            size={184}
            stroke={13}
            label="TODAY'S READINESS"
            sublabel={latestCheckin ? `From last check-in` : "No check-in yet"}
          />
          <LiveDot tone={readiness >= 70 ? "good" : readiness >= 55 ? "warn" : "risk"} label={
            readiness >= 70 ? "Green light — train as planned" :
            readiness >= 55 ? "Yellow — keep effort moderate" :
            "Red — prioritise recovery today"
          } />
        </div>
      </div>

      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--fg-primary)", color: "white",
          borderRadius: 16, padding: 18, position: "relative", overflow: "hidden"
        }}>
          <div style={{
            position: "absolute", top: -40, right: -40,
            width: 180, height: 180, borderRadius: 99,
            background: "radial-gradient(circle, var(--accent-primary) 0%, transparent 65%)",
            opacity: 0.55
          }} />
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 11, opacity: 0.6, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
              Today · {client.discipline?.short || "Training"}
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 6 }}>
              {client.programName || "No program assigned yet"}
            </div>
            <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>
              {client.programWeeks > 0 ? `Week ${client.programWeek} of ${client.programWeeks}` : "Ask your coach for a program"}
            </div>

            <Link
              href="/c/workout"
              className="btn"
              style={{
                marginTop: 16, width: "100%",
                background: "var(--accent-primary)", color: "white",
                padding: 14, fontSize: 15, fontWeight: 500, textDecoration: "none"
              }}
            >
              <IcPlay size={16} /> Start session
            </Link>
          </div>
        </div>
      </div>

      {checkinNeeded && (
        <div style={{ padding: "0 16px 14px" }}>
          <Link
            href="/c/check-in"
            style={{
              background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
              borderRadius: 12, padding: 14, display: "flex", alignItems: "center",
              gap: 12, textDecoration: "none", color: "inherit"
            }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: "rgba(42,111,107,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--accent-primary)"
            }}>
              <IcClipboard size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Weekly check-in due</div>
              <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 1 }}>
                Takes about 3 minutes
              </div>
            </div>
            <IcChevR size={18} style={{ color: "var(--fg-tertiary)" }} />
          </Link>
        </div>
      )}

      {latestMessage && (
        <>
          <div className="section-label">From {client.coach.name.split(" ")[0]}</div>
          <div style={{ padding: "0 16px 14px" }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Avatar name={client.coach.name} size={32} color="#5B5BB3" />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{client.coach.name}</span>
                    <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>· Coach · {latestMessage.time}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 4, lineHeight: 1.55 }}>
                    {latestMessage.text}
                  </div>
                  <Link
                    href="/c/inbox/coach"
                    style={{ marginTop: 10, display: "inline-block", fontSize: 11, color: "var(--accent-primary)", fontWeight: 500, textDecoration: "none" }}
                  >
                    Reply →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {client.programWeeks > 0 && (
        <>
          <div className="section-label">Block progress</div>
          <div style={{ padding: "0 16px 16px" }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{client.programName}</span>
                <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }} className="tab-num">
                  Week {client.programWeek} of {client.programWeeks}
                </span>
              </div>
              <div style={{
                marginTop: 12, display: "grid",
                gridTemplateColumns: `repeat(${client.programWeeks}, 1fr)`, gap: 4
              }}>
                {Array.from({ length: client.programWeeks }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 6, borderRadius: 99,
                      background: i < client.programWeek ? "var(--accent-primary)" : "var(--bg-inset)"
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <div style={{ height: 80 }} />
    </div>
  );
}

function greet(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function daysSince(d: Date): number {
  return Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
}

function NotClient() {
  return (
    <div style={{ padding: 24, paddingTop: 80, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 18, fontWeight: 600 }}>Client portal</div>
      <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>
        Sign in or accept your coach&apos;s invite to use this surface.
      </div>
      <Link href="/sign-in" className="btn btn-primary" style={{ padding: 12, justifyContent: "center", textDecoration: "none" }}>
        Sign in
      </Link>
    </div>
  );
}
