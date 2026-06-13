import Link from "next/link";
import { PriorityQueue } from "@/components/priority-queue";
import { StatCard, RailCard, DistBar } from "@/components/coach-home-bits";
import { MetronScore, LiveDot } from "@/components/signature";
import { getDisciplines } from "@/lib/data";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  scoreAllClients,
  toPriorityQueue,
  rosterHealthScore,
  type PriorityScore
} from "@/lib/analytics/priority";
import { IcPlus, IcCheck, IcAlert, IcClock, IcTrophy, IcChevR, IcSparkle } from "@/lib/icons";
import { loadDashboardData } from "@/components/dashboard-strip";

export const dynamic = "force-dynamic";

export default async function CoachHome() {
  const session = await getSession();
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  const todayIdx = (new Date().getDay() + 6) % 7; // 0 = Mon

  const coachId = session?.coachId;
  // This page is force-dynamic: it recomputes the queue on every request, so
  // render time IS the moment the analytics context was built. We surface that
  // real timestamp instead of a fabricated "synced just now" liveness string.
  const computedAt = new Date();
  const [clientsRaw, scores, disciplines, dashboard, eventsRaw, threadsRaw] = await Promise.all([
    db.client.findMany({
      where: coachId ? { coachId } : undefined,
      include: { pillars: true }
    }),
    coachId ? scoreAllClients(coachId) : Promise.resolve([] as PriorityScore[]),
    getDisciplines(),
    coachId ? loadDashboardData({ coachId }) : Promise.resolve(null),
    coachId
      ? db.calendarEvent.findMany({
          where: { coachId, day: todayIdx },
          orderBy: { start: "asc" },
          take: 4
        })
      : Promise.resolve([]),
    coachId
      ? db.thread.findMany({
          where: { client: { coachId } },
          select: { id: true, clientId: true }
        })
      : Promise.resolve([] as { id: string; clientId: string }[])
  ]);
  // One thread per client (the seed has a single coach↔client thread). If a
  // client has several, the first wins — the quick-reply just needs a target.
  const threadByClient = new Map<string, string>();
  for (const t of threadsRaw) {
    if (!threadByClient.has(t.clientId)) threadByClient.set(t.clientId, t.id);
  }
  const clients = clientsRaw.map((c) => ({
    id: c.id,
    disciplineId: c.disciplineId,
    name: c.name,
    primaryFlag: c.primaryFlag as "good" | "warn" | "risk" | "info" | "muted",
    lastCheckin: c.lastCheckin,
    programName: c.programName,
    programWeek: c.programWeek,
    programWeeks: c.programWeeks,
    goal: c.goal,
    squatE1RM: c.squatE1RM,
    benchE1RM: c.benchE1RM,
    deadliftE1RM: c.deadliftE1RM,
    acwr: c.acwr,
    pei: c.pei,
    bodyweight: c.bodyweight,
    bodyweightStart: c.bodyweightStart,
    bodyweightGoal: c.bodyweightGoal,
    completion: c.completion,
    acwrTrend: c.acwrTrendCsv ? c.acwrTrendCsv.split(",").map(Number) : [],
    bodyweightSeries: c.bodyweightSeriesCsv ? c.bodyweightSeriesCsv.split(",").map(Number) : [],
    squatSeries: c.squatSeriesCsv ? c.squatSeriesCsv.split(",").map(Number) : [],
    pillars: Object.fromEntries(
      c.pillars.map((p) => [
        p.key,
        { value: p.value, tone: p.tone as "good" | "warn" | "risk" | "info" | "muted", sub: p.sub }
      ])
    ) as any,
    wellbeing: {
      sleep: c.sleep,
      energy: c.energy,
      stress: c.stress,
      soreness: c.soreness,
      mood: c.mood
    }
  }));
  // Computed priority queue — worst-first, attention-worthy clients only.
  const priorities = toPriorityQueue(scores);
  const clientByIdMap = new Map(clients.map((c) => [c.id, c]));
  const disciplineByIdMap = Object.fromEntries(disciplines.map((d) => [d.id, d]));
  // Shape the queue for the interactive client component: each item carries its
  // computed score, the client, the discipline (for labels), and its thread id
  // (when one exists) for the quick-reply target.
  const queueItems = priorities
    .map((p) => {
      const client = clientByIdMap.get(p.clientId);
      if (!client) return null;
      return {
        priority: p,
        client,
        discipline: disciplineByIdMap[client.disciplineId ?? "strength"] ?? null,
        threadId: threadByClient.get(p.clientId)
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  // Severity counts come from the computed scores, so the stat strip, the
  // distribution bar, and the queue always agree.
  const flagged = scores.filter((s) => s.severity === "warn" || s.severity === "risk").length;
  const reviewsDue = scores.filter((s) => s.components.review >= 3).length;
  const checkedIn = Math.max(0, clients.length - reviewsDue);
  const prs = dashboard?.recentPRs?.length ?? 0;
  const clientById = (id: string) => clientByIdMap.get(id);
  const disciplineById = disciplineByIdMap;

  const dist = [
    {
      label: "On track",
      value: scores.filter((s) => s.severity === "good" || s.severity === "info").length,
      color: "var(--good)"
    },
    { label: "Watch", value: scores.filter((s) => s.severity === "warn").length, color: "var(--warn)" },
    { label: "Risk", value: scores.filter((s) => s.severity === "risk").length, color: "var(--risk)" }
  ];
  const onTrackPct = clients.length ? Math.round((dist[0].value / clients.length) * 100) : 0;
  // Roster MetronScore — mean of per-client health (0..100).
  const rosterScore = rosterHealthScore(scores);

  const fmtTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const ampm = h >= 12 ? "p" : "a";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}${ampm}`;
  };
  const events = eventsRaw.map((e) => ({
    id: e.id,
    start: fmtTime(e.start),
    title: e.title,
    sub: e.sub ?? "",
    clientId: e.clientId,
    hue: e.clientId
      ? disciplineById[clientById(e.clientId)?.disciplineId ?? "strength"]?.color ?? "var(--fg-tertiary)"
      : "var(--fg-tertiary)"
  }));

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      {/* greeting */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 22
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: "var(--fg-tertiary)", fontWeight: 600 }}>{today}</div>
          <h1 style={{ margin: "4px 0 0", fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em" }}>
            {greet()}, {(session?.name || "Coach").split(" ")[0]}.
          </h1>
          <div style={{ fontSize: 13.5, color: "var(--fg-secondary)", marginTop: 4 }}>
            {flagged === 0
              ? "Roster's calm today — nothing flagged."
              : `${flagged} ${flagged === 1 ? "client needs" : "clients need"} a decision today. Here's who, why, and what to do.`}
          </div>
        </div>
        <Link href="/coach/clients/new" className="btn btn-primary" style={{ textDecoration: "none" }}>
          <IcPlus size={16} /> Invite client
        </Link>
      </div>

      {clients.length === 0 ? (
        <div className="card" style={{ padding: 28, textAlign: "center" }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Your roster is empty.</div>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.5 }}>
            Invite your first client — they&apos;ll set up their own profile.
          </div>
          <Link
            href="/coach/clients/new"
            className="btn btn-primary"
            style={{ marginTop: 14, textDecoration: "none" }}
          >
            Invite a client
          </Link>
        </div>
      ) : (
        <>
          {/* hero — roster score + greeting context */}
          <div
            className="grid-texture rise"
            style={{
              position: "relative",
              borderRadius: "var(--r-lg)",
              border: "1px solid var(--border-default)",
              background: "var(--bg-raised)",
              padding: "22px 24px",
              marginBottom: 18,
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: 28,
              alignItems: "center",
              overflow: "hidden",
              boxShadow: "var(--sh-xs)"
            }}
          >
            <MetronScore
              score={rosterScore}
              size={172}
              stroke={13}
              label="ROSTER SCORE"
              sublabel={`${clients.length} athlete${clients.length === 1 ? "" : "s"}`}
            />
            <div style={{ minWidth: 0 }}>
              <LiveDot
                tone="good"
                label={`Updated ${computedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`}
              />
              <div style={{ marginTop: 10, fontSize: 13.5, color: "var(--fg-secondary)", lineHeight: 1.55 }}>
                {flagged === 0
                  ? "Roster's calm today — nothing flagged."
                  : `${flagged} ${flagged === 1 ? "client needs" : "clients need"} a decision today. Here's who, why, and what to do.`}
              </div>
            </div>
          </div>

          {/* stat strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 12,
              marginBottom: 24
            }}
          >
            <StatCard icon={<IcCheck size={17} />} tone="good" label="Checked in" value={checkedIn} unit={`/ ${clients.length}`} sub="This week" delay={0} />
            <StatCard icon={<IcAlert size={17} />} tone="warn" label="Flagged" value={flagged} sub="Need attention" href="/coach/clients" delay={60} />
            <StatCard icon={<IcClock size={17} />} tone="info" label="Reviews due" value={reviewsDue} sub="Awaiting check-in" delay={120} />
            <StatCard icon={<IcTrophy size={17} />} tone="accent" label="PRs this week" value={prs} sub="Across roster" delay={180} />
          </div>

          {/* decision loop */}
          <div className="coach-home-grid">
            {/* priority queue */}
            <div>
              <div className="section-head">
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <h3>Priority queue</h3>
                  <span className="section-head-sub">{priorities.length} items</span>
                </div>
                <span className="section-head-action">Filter</span>
              </div>
              <PriorityQueue items={queueItems} />
            </div>

            {/* right rail */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <RailCard title="Roster health" action="Pulse →" href="/coach/clients">
                <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                  <span className="tab-num" style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.03em" }}>
                    {onTrackPct}%
                  </span>
                  <span style={{ fontSize: 12.5, color: "var(--fg-secondary)" }}>on track</span>
                </div>
                <div style={{ marginTop: 12 }}>
                  <DistBar segments={dist} />
                </div>
                <div style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap" }}>
                  {dist.map((s) => (
                    <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color }} />
                      <span style={{ fontSize: 11.5, color: "var(--fg-secondary)", fontWeight: 600 }}>{s.label}</span>
                      <span className="tab-num" style={{ fontSize: 11.5, color: "var(--fg-tertiary)" }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </RailCard>

              <RailCard title="Today" action="Calendar →" href="/coach/calendar">
                {events.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: "var(--fg-tertiary)", padding: "4px 0" }}>
                    Nothing scheduled today.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {events.map((e, i) => {
                      const inner = (
                        <>
                          <span className="mono" style={{ fontSize: 11.5, color: "var(--fg-tertiary)", width: 34 }}>{e.start}</span>
                          <span style={{ width: 3, height: 26, borderRadius: 2, background: e.hue }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{e.title}</div>
                            {e.sub && <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{e.sub}</div>}
                          </div>
                          {e.clientId && <IcChevR size={15} style={{ color: "var(--fg-tertiary)" }} />}
                        </>
                      );
                      const rowStyle: React.CSSProperties = {
                        display: "flex",
                        alignItems: "center",
                        gap: 11,
                        padding: "9px 0",
                        borderBottom: i < events.length - 1 ? "1px solid var(--border-subtle)" : "none",
                        textDecoration: "none",
                        color: "inherit"
                      };
                      return e.clientId ? (
                        <Link key={e.id} href={`/coach/clients/${e.clientId}`} style={rowStyle}>{inner}</Link>
                      ) : (
                        <div key={e.id} style={rowStyle}>{inner}</div>
                      );
                    })}
                  </div>
                )}
              </RailCard>

              <RailCard title="Weekly summary" tint icon={<IcSparkle size={15} />}>
                <div style={{ fontSize: 12.5, color: "var(--fg-secondary)", lineHeight: 1.55 }}>
                  {checkedIn} of {clients.length} checked in this week,{" "}
                  <b style={{ color: "var(--fg-primary)" }}>{prs} {prs === 1 ? "PR" : "PRs"}</b> across the roster.{" "}
                  {flagged > 0 ? `${flagged} ${flagged === 1 ? "flag" : "flags"} to review.` : "No flags to review."}
                </div>
                <Link href="/coach/reports" className="btn btn-soft" style={{ marginTop: 12, width: "100%", textDecoration: "none" }}>
                  Review &amp; send reports
                </Link>
              </RailCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function greet(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
