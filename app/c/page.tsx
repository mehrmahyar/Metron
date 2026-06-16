import Link from "next/link";
import { Avatar, IconPill, SectionLabel } from "@/components/ui";
import { IcChevR, IcClipboard, IcMenu, IcPlay } from "@/lib/icons";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { readinessScore } from "@/lib/analytics/metrics/wellbeing";
import { getAssignedProgramBenefits } from "@/lib/data";
import { loadPillarTiles } from "@/lib/analytics/tiles";
import { PurposeBar } from "@/components/purpose-bar";
import { PillarOverview } from "@/components/pillar-overview";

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

  const programBenefits = await getAssignedProgramBenefits(client.id);

  // Discipline-aware pillar headlines — the same engine the coach and the
  // /c/progress page use. The overview block reads + softens these; tones are
  // never shown raw to the athlete.
  const pillarTiles = await loadPillarTiles(client.id);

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
  const coachFirst = client.coach.name.split(" ")[0] || client.coach.name;

  // Readiness comes straight from the engine — the single source of truth the
  // coach sees. 4-item model (sleep + energy + mood, stress inverted); soreness
  // is intentionally excluded. With no check-in we show an honest empty state
  // rather than inventing a number.
  const readiness = latestCheckin
    ? readinessScore({
        sleep: latestCheckin.sleep,
        energy: latestCheckin.energy,
        stress: latestCheckin.stress,
        mood: latestCheckin.mood
      })
    : null;

  // Calm readiness presentation — a horizontal meter, not a ring/traffic light.
  // clientGrade vocabulary; tone is good (≥70) or info, never risk-red.
  const readinessGrade =
    readiness == null
      ? null
      : readiness >= 85
        ? "Primed"
        : readiness >= 70
          ? "Steady"
          : readiness >= 55
            ? "Rebuilding"
            : "Recharging";
  const readinessColor = readiness != null && readiness >= 70 ? "var(--good)" : "var(--info)";
  const readinessNote =
    readiness == null
      ? null
      : readiness >= 70
        ? "Recovery markers look good. Settle into today's session."
        : readiness >= 55
          ? `Recovery's mid-range. Ease in, and tell ${coachFirst} if today feels heavy.`
          : `You reported lower energy — mention it to ${coachFirst} if today feels heavy.`;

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

      {/* Today's session — the coach's plan leads the page. */}
      <div style={{ padding: "0 16px 14px" }}>
        <div style={{
          background: "var(--fg-primary)", color: "var(--fg-inverse)",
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
                background: "var(--accent-primary)", color: "var(--fg-inverse)",
                padding: 14, fontSize: 15, fontWeight: 500, textDecoration: "none"
              }}
            >
              <IcPlay size={16} /> Start session
            </Link>
          </div>
        </div>
      </div>

      {/* What this program builds — program-level benefit modules (no prose). */}
      {client.programWeeks > 0 && (
        <PurposeBar title="What this program builds" categoryIds={programBenefits} />
      )}

      {/* Your training — the all-pillars overview. The lobby read; tap any tile
          or "See full progress" for the museum (/c/progress). */}
      <SectionLabel action="See full progress →" href="/c/progress">
        Your training
      </SectionLabel>
      <PillarOverview tiles={pillarTiles} />

      {/* How you're tracking — readiness as a calm horizontal meter (not a ring
          / traffic light), then the weekly check-in CTA. Tone is good or info,
          never risk-red; full-width so the meter has room to read. */}
      <div className="section-label">How you&apos;re tracking</div>
      <div style={{ padding: "0 16px 16px" }}>
        <div
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--r-md)",
            boxShadow: "var(--sh-xs)",
            padding: "15px 16px 16px"
          }}
        >
          {readiness != null ? (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  marginBottom: 11
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--fg-tertiary)" }}>
                  READINESS
                </span>
                <span style={{ display: "inline-flex", alignItems: "baseline", gap: 7 }}>
                  <span className="tab-num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: readinessColor }}>
                    {readiness}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: readinessColor }}>{readinessGrade}</span>
                </span>
              </div>
              <div
                style={{
                  position: "relative",
                  height: 8,
                  borderRadius: 99,
                  background: "var(--bg-inset)",
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: `${readiness}%`,
                    background: readinessColor,
                    borderRadius: 99
                  }}
                />
              </div>
              <div style={{ fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.5, marginTop: 12 }}>
                {readinessNote}
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 4 }}>
                From your last check-in
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--fg-tertiary)", marginBottom: 8 }}>
                READINESS
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--fg-primary)" }}>No check-in yet</div>
              <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 4 }}>
                Your first check-in sets your readiness baseline.
              </div>
            </>
          )}
        </div>
      </div>

      {checkinNeeded && (
        <div style={{ padding: "0 16px 16px" }}>
          <Link
            href="/c/check-in"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--r-md)",
              boxShadow: "var(--sh-xs)",
              padding: 16,
              display: "flex",
              alignItems: "center",
              gap: 12,
              textDecoration: "none",
              color: "inherit"
            }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: "var(--r-xs)",
              background: "var(--accent-soft)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--accent-primary)", flexShrink: 0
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
                <Avatar name={client.coach.name} size={32} color="var(--accent)" />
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
