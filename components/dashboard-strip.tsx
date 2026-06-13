import Link from "next/link";
import { Avatar } from "@/components/ui";
import {
  IcActivity,
  IcCheck,
  IcTrophy,
  IcCalendar,
  IcUsers,
  IcDumbbell,
  IcTrendUp,
  IcMessage
} from "@/lib/icons";

const DAY_MS = 86_400_000;

export interface DashboardData {
  /** Total sessions logged across the roster this week (Mon→today) */
  sessionsThisWeek: number;
  /** Same count last week, for the delta */
  sessionsLastWeek: number;
  /** Last 4 weeks of session counts (oldest → newest) for the sparkline */
  sessionsSparkline: number[];

  /** % of clients who submitted a check-in this week */
  checkinPct: number;
  /** Total clients counted as "due" this week */
  checkinTotal: number;
  /** Number who actually checked in */
  checkinDone: number;

  /** Up to 3 recent PRs (workout logs whose load is a new best for that lift) */
  recentPRs: Array<{
    clientId: string;
    clientName: string;
    exercise: string;
    loadKg: number;
    reps: number;
    daysAgo: number;
  }>;

  /** Bookings scheduled in the current week + the very next one */
  bookingsThisWeek: number;
  nextBooking: { clientName: string; whenLabel: string } | null;

  // ─ Second row ─
  /** Pillar-tone distribution across all clients' pillars: counts of good/warn/risk/muted */
  rosterHealth: { good: number; warn: number; risk: number; muted: number; total: number };

  /** Total weekly tonnage (kg) across the roster + delta vs last week */
  tonnageThisWeek: number;
  tonnageLastWeek: number;

  /** Client with the biggest %-change in main-lift e1RM in the last 4 weeks */
  topMover: { clientId: string; clientName: string; lift: string; deltaPct: number } | null;

  /** Unread message count + latest inbound message preview */
  inboxUnread: number;
  latestInbound: { clientName: string; preview: string } | null;
}

/**
 * Aggregates the data needed for the dashboard strip on /coach.
 * Coach-scoped (only this coach's roster).
 */
export async function loadDashboardData(opts: {
  coachId: string;
}): Promise<DashboardData> {
  const { db } = await import("@/lib/db");
  const now = new Date();
  const dayOfWeek = (now.getDay() + 6) % 7; // 0 = Mon
  const startOfThisWeek = new Date(now);
  startOfThisWeek.setHours(0, 0, 0, 0);
  startOfThisWeek.setDate(startOfThisWeek.getDate() - dayOfWeek);

  const ranges: Date[] = [];
  // Build 5 week-start anchors so we can derive 4 prior weeks + this week.
  for (let i = 4; i >= 0; i--) {
    const d = new Date(startOfThisWeek);
    d.setDate(d.getDate() - i * 7);
    ranges.push(d);
  }
  ranges.push(new Date(startOfThisWeek.getTime() + 7 * DAY_MS)); // end-of-this-week boundary

  // Load all of this coach's clients (ids only) + their workout logs across
  // the last 5 weeks. Cheap on small rosters.
  const clients = await db.client.findMany({
    where: { coachId: opts.coachId },
    select: { id: true, name: true }
  });
  const clientIds = clients.map((c) => c.id);
  const clientById = Object.fromEntries(clients.map((c) => [c.id, c.name] as const));

  const since = ranges[0];
  const logs = await db.workoutLog.findMany({
    where: { clientId: { in: clientIds }, completedAt: { gte: since } },
    orderBy: { completedAt: "desc" }
  });

  // Bucket logs by week (0..4 where 4 = this week)
  const weekBuckets: number[] = [0, 0, 0, 0, 0];
  for (const l of logs) {
    for (let i = 0; i < 5; i++) {
      if (l.completedAt >= ranges[i] && l.completedAt < ranges[i + 1]) {
        weekBuckets[i]++;
        break;
      }
    }
  }
  const sessionsThisWeek = weekBuckets[4];
  const sessionsLastWeek = weekBuckets[3];
  const sessionsSparkline = weekBuckets.slice(0, 5);

  // Check-in pulse — clients who submitted ≥1 checkin in current week.
  const startOfWeek = ranges[4];
  const endOfWeek = ranges[5];
  const checkins = await db.checkin.findMany({
    where: {
      clientId: { in: clientIds },
      submittedAt: { gte: startOfWeek, lt: endOfWeek }
    },
    select: { clientId: true }
  });
  const submittedSet = new Set(checkins.map((c) => c.clientId));
  const checkinDone = submittedSet.size;
  const checkinTotal = clientIds.length || 1;
  const checkinPct = Math.round((checkinDone / checkinTotal) * 100);

  // PRs — derive by scanning all logs ever and finding "new bests" per
  // (clientId, exerciseName). Keep the 3 most recent of those.
  // For perf this is a small dataset (a few hundred rows max).
  const allLogs = await db.workoutLog.findMany({
    where: { clientId: { in: clientIds } },
    orderBy: { completedAt: "asc" }
  });
  type PRRow = {
    clientId: string;
    exercise: string;
    loadKg: number;
    reps: number;
    completedAt: Date;
  };
  const bestSoFar = new Map<string, number>(); // key = clientId + "|" + exerciseName
  const prs: PRRow[] = [];
  for (const l of allLogs) {
    const key = `${l.clientId}|${l.exerciseName}`;
    const previous = bestSoFar.get(key) ?? 0;
    if (l.loadKg > previous) {
      // Only flag a PR if the prior best wasn't 0 (i.e. there was data already)
      // AND the new best is meaningfully bigger.
      if (previous > 0 && l.loadKg >= previous + 2.5) {
        prs.push({
          clientId: l.clientId,
          exercise: l.exerciseName,
          loadKg: l.loadKg,
          reps: l.reps,
          completedAt: l.completedAt
        });
      }
      bestSoFar.set(key, l.loadKg);
    }
  }
  // Most recent 3
  const recentPRs = prs
    .slice(-3)
    .reverse()
    .map((p) => ({
      clientId: p.clientId,
      clientName: clientById[p.clientId] ?? "—",
      exercise: p.exercise,
      loadKg: p.loadKg,
      reps: p.reps,
      daysAgo: Math.floor((now.getTime() - p.completedAt.getTime()) / DAY_MS)
    }));

  // Bookings this week + the next upcoming approved booking
  const bookings = await db.booking.count({
    where: {
      coachId: opts.coachId,
      status: { in: ["APPROVED", "PENDING"] }
    }
  });
  const upcomingBooking = await db.booking.findFirst({
    where: { coachId: opts.coachId, status: "APPROVED" },
    include: { client: { select: { name: true } }, service: { select: { name: true } } },
    orderBy: [{ day: "asc" }, { start: "asc" }]
  });

  const dayLabel = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const nextBooking = upcomingBooking
    ? {
        clientName:
          upcomingBooking.client?.name ?? upcomingBooking.guestName ?? "Guest",
        whenLabel: `${dayLabel[upcomingBooking.day] ?? ""} ${formatMinutes(upcomingBooking.start)}`
      }
    : null;

  // ─── Second-row aggregates ─────────────────────────────────────────────

  // Roster pillar health distribution
  const pillarRows = await db.pillar.findMany({
    where: { client: { coachId: opts.coachId } },
    select: { tone: true }
  });
  const rosterHealth = { good: 0, warn: 0, risk: 0, muted: 0, total: pillarRows.length };
  for (const p of pillarRows) {
    if (p.tone === "good") rosterHealth.good++;
    else if (p.tone === "warn") rosterHealth.warn++;
    else if (p.tone === "risk") rosterHealth.risk++;
    else rosterHealth.muted++;
  }

  // Tonnage this week + last week (sum of sets × reps × loadKg across logs)
  let tonnageThisWeek = 0;
  let tonnageLastWeek = 0;
  for (const l of logs) {
    const t = l.sets * l.reps * (l.loadKg ?? 0);
    if (l.completedAt >= ranges[4]) tonnageThisWeek += t;
    else if (l.completedAt >= ranges[3] && l.completedAt < ranges[4]) tonnageLastWeek += t;
  }

  // Top mover — biggest %-gain in main lift e1RM across the last 4 weeks.
  // Compute per (clientId × exerciseName) the e1RM 4 weeks ago vs latest; pick
  // the biggest positive delta. Uses Epley estimate from each log.
  type MoverCandidate = { clientId: string; lift: string; oldE1: number; newE1: number };
  const moversByKey = new Map<string, MoverCandidate>();
  const fourWeeksAgo = ranges[1]; // start of week-3-ago (week index 1 of 5)
  for (const l of allLogs) {
    if (!l.loadKg || !l.reps) continue;
    // Epley: 1RM ≈ load × (1 + reps/30)
    const e1 = l.loadKg * (1 + l.reps / 30);
    const key = `${l.clientId}|${l.exerciseName}`;
    const cur = moversByKey.get(key);
    if (l.completedAt < fourWeeksAgo) {
      // baseline — keep the heaviest
      if (!cur) moversByKey.set(key, { clientId: l.clientId, lift: l.exerciseName, oldE1: e1, newE1: 0 });
      else if (e1 > cur.oldE1) cur.oldE1 = e1;
    } else {
      // recent — keep the heaviest
      if (!cur) moversByKey.set(key, { clientId: l.clientId, lift: l.exerciseName, oldE1: 0, newE1: e1 });
      else if (e1 > cur.newE1) cur.newE1 = e1;
    }
  }
  let topMover: DashboardData["topMover"] = null;
  let bestDelta = 0;
  for (const m of moversByKey.values()) {
    if (m.oldE1 <= 0 || m.newE1 <= 0) continue;
    const delta = ((m.newE1 - m.oldE1) / m.oldE1) * 100;
    if (delta > bestDelta) {
      bestDelta = delta;
      topMover = {
        clientId: m.clientId,
        clientName: clientById[m.clientId] ?? "—",
        lift: m.lift,
        deltaPct: Math.round(delta * 10) / 10
      };
    }
  }

  // Inbox — unread messages + latest inbound
  const threads = await db.thread.findMany({
    where: { client: { coachId: opts.coachId } },
    include: { client: { select: { name: true } } }
  });
  const inboxUnread = threads.reduce((sum, t) => sum + (t.lastFromMe ? 0 : t.unread), 0);
  // Latest inbound message (athlete-sent)
  const latestInboundMsg = await db.message.findFirst({
    where: { thread: { client: { coachId: opts.coachId } }, fromMe: true },
    include: { thread: { include: { client: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" }
  });
  const latestInbound = latestInboundMsg
    ? {
        clientName: latestInboundMsg.thread.client.name,
        preview: latestInboundMsg.text.length > 50
          ? latestInboundMsg.text.slice(0, 50) + "…"
          : latestInboundMsg.text
      }
    : null;

  return {
    sessionsThisWeek,
    sessionsLastWeek,
    sessionsSparkline,
    checkinPct,
    checkinTotal,
    checkinDone,
    recentPRs,
    bookingsThisWeek: bookings,
    nextBooking,
    rosterHealth,
    tonnageThisWeek,
    tonnageLastWeek,
    topMover,
    inboxUnread,
    latestInbound
  };
}

function formatMinutes(m: number): string {
  const h = Math.floor(m / 60);
  const mins = m % 60;
  const ampm = h >= 12 ? "p" : "a";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${mins > 0 ? `:${String(mins).padStart(2, "0")}` : ""}${ampm}`;
}

// ───────────────────────── Visual: the strip itself ─────────────────────────

export function DashboardStrip({ data }: { data: DashboardData }) {
  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10
  };
  // One ordered list so the visual order is fixed and every card shares the
  // same template + height. `i` drives a subtle staggered entrance.
  const cards = [
    <SessionsCard
      key="sessions"
      thisWeek={data.sessionsThisWeek}
      lastWeek={data.sessionsLastWeek}
      spark={data.sessionsSparkline}
    />,
    <CheckinCard
      key="checkin"
      pct={data.checkinPct}
      done={data.checkinDone}
      total={data.checkinTotal}
    />,
    <PRsCard key="prs" prs={data.recentPRs} />,
    <BookingsCard key="bookings" count={data.bookingsThisWeek} next={data.nextBooking} />,
    <RosterHealthCard key="health" health={data.rosterHealth} />,
    <TonnageCard
      key="tonnage"
      tonnageThisWeek={data.tonnageThisWeek}
      tonnageLastWeek={data.tonnageLastWeek}
    />,
    <TopMoverCard key="mover" mover={data.topMover} />,
    <InboxCard key="inbox" unread={data.inboxUnread} latest={data.latestInbound} />
  ];

  return (
    <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={gridStyle}>{cards.slice(0, 4).map((c, i) => withStagger(c, i))}</div>
      <div style={gridStyle}>{cards.slice(4, 8).map((c, i) => withStagger(c, i + 4))}</div>
    </div>
  );
}

// Wrap each card in a stagger-delay container so they rise in sequence.
function withStagger(card: React.ReactNode, i: number) {
  return (
    <div
      key={i}
      className="animate-rise"
      style={{ animationDelay: `${i * 45}ms`, display: "flex" }}
    >
      {card}
    </div>
  );
}

// ───────────────────────── individual cards ─────────────────────────

/**
 * Shared card chrome for the whole strip. Every card is: a tinted icon chip +
 * label header, then a hero value, then a caption line. `tone` colours the icon
 * chip and the corner wash so each metric has its own identity.
 */
function CardShell({
  label,
  icon,
  tone,
  children,
  href
}: {
  label: string;
  icon: React.ReactNode;
  tone: string;
  children: React.ReactNode;
  href?: string;
}) {
  const inner = (
    <div
      className={`metric-card${href ? " is-link" : ""}`}
      style={{ ["--tone" as string]: tone, width: "100%" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          className="metric-icon"
          style={{
            background: `color-mix(in srgb, ${tone} 15%, transparent)`,
            color: tone
          }}
        >
          {icon}
        </span>
        <span style={{ fontSize: 11.5, color: "var(--fg-secondary)", fontWeight: 500 }}>
          {label}
        </span>
      </div>
      {/* hero + caption fill the remaining space and bottom-align consistently */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 6
        }}
      >
        {children}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} style={{ textDecoration: "none", color: "inherit", display: "flex", width: "100%" }}>
      {inner}
    </Link>
  ) : (
    inner
  );
}

// Shared hero number style so every card's focal value matches.
const heroNum: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 600,
  letterSpacing: "-0.02em",
  lineHeight: 1
};
const heroUnit: React.CSSProperties = { fontSize: 11, color: "var(--fg-tertiary)" };
const caption: React.CSSProperties = { fontSize: 11, color: "var(--fg-tertiary)" };

function SessionsCard({
  thisWeek,
  lastWeek,
  spark
}: {
  thisWeek: number;
  lastWeek: number;
  spark: number[];
}) {
  const delta = thisWeek - lastWeek;
  const deltaTone =
    delta > 0 ? "var(--status-good)" : delta < 0 ? "var(--status-warn)" : "var(--fg-tertiary)";
  const deltaText = delta === 0 ? "Steady vs last week" : `${delta > 0 ? "+" : ""}${delta} vs last week`;

  return (
    <CardShell label="Activity this week" icon={<IcActivity size={15} />} tone="var(--accent-primary)">
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, flex: 1 }}>
          <span className="tab-num" style={heroNum}>{thisWeek}</span>
          <span style={heroUnit}>sessions</span>
        </div>
        <div style={{ width: 64 }}>
          <MiniSpark data={spark} />
        </div>
      </div>
      <div style={{ fontSize: 11, color: deltaTone, fontWeight: 500 }}>{deltaText}</div>
    </CardShell>
  );
}

function CheckinCard({ pct, done, total }: { pct: number; done: number; total: number }) {
  const tone = pct >= 70 ? "var(--status-good)" : pct >= 50 ? "var(--status-warn)" : "var(--status-risk)";
  return (
    <CardShell label="Check-ins this week" icon={<IcCheck size={15} />} tone={tone}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="tab-num" style={heroNum}>{pct}%</span>
        <span style={heroUnit}>{done}/{total}</span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: "var(--bg-inset)", overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: tone,
            transition: "width var(--transition-slow, 220ms ease)"
          }}
        />
      </div>
      <div style={caption}>of active roster</div>
    </CardShell>
  );
}

function PRsCard({ prs }: { prs: DashboardData["recentPRs"] }) {
  const top = prs[0];
  return (
    <CardShell label="Recent PRs" icon={<IcTrophy size={15} />} tone="var(--status-warn)">
      {!top ? (
        <div style={{ fontSize: 13, color: "var(--fg-tertiary)" }}>No PRs yet</div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar name={top.clientName} size={26} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>
                {top.clientName.split(" ")[0]}{" "}
                <span className="tab-num" style={{ color: "var(--status-warn)" }}>{top.loadKg}kg</span>
              </div>
              <div
                className="tab-num"
                style={{
                  fontSize: 10,
                  color: "var(--fg-tertiary)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {top.exercise} · {top.daysAgo === 0 ? "today" : `${top.daysAgo}d ago`}
              </div>
            </div>
          </div>
          <div style={caption}>
            {prs.length > 1 ? `+${prs.length - 1} more this month` : "Latest personal best"}
          </div>
        </>
      )}
    </CardShell>
  );
}

function BookingsCard({
  count,
  next
}: {
  count: number;
  next: DashboardData["nextBooking"];
}) {
  return (
    <CardShell label="Bookings" icon={<IcCalendar size={15} />} tone="var(--status-info)" href="/coach/calendar">
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="tab-num" style={heroNum}>{count}</span>
        <span style={heroUnit}>upcoming</span>
      </div>
      {next ? (
        <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
          Next:{" "}
          <span style={{ fontWeight: 500, color: "var(--fg-primary)" }}>
            {next.clientName.split(" ")[0]}
          </span>{" "}
          <span className="tab-num" style={{ color: "var(--fg-tertiary)" }}>{next.whenLabel}</span>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>No bookings yet</div>
      )}
    </CardShell>
  );
}

// ───────────────────── Row-2 cards ─────────────────────

function RosterHealthCard({ health }: { health: DashboardData["rosterHealth"] }) {
  const { good, warn, risk, muted, total } = health;
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  return (
    <CardShell label="Roster health" icon={<IcUsers size={15} />} tone="var(--status-good)" href="/coach/clients/pulse">
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="tab-num" style={heroNum}>{total > 0 ? Math.round(pct(good)) : 0}%</span>
        <span style={heroUnit}>green</span>
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 99,
          background: "var(--bg-inset)",
          overflow: "hidden",
          display: "flex"
        }}
      >
        {good > 0 && <div style={{ width: `${pct(good)}%`, background: "var(--status-good)", transition: "width var(--transition-slow, 220ms ease)" }} />}
        {warn > 0 && <div style={{ width: `${pct(warn)}%`, background: "var(--status-warn)", transition: "width var(--transition-slow, 220ms ease)" }} />}
        {risk > 0 && <div style={{ width: `${pct(risk)}%`, background: "var(--status-risk)", transition: "width var(--transition-slow, 220ms ease)" }} />}
      </div>
      <div className="tab-num" style={caption}>
        {good}g · {warn}a · {risk}r · {muted}—
      </div>
    </CardShell>
  );
}

function TonnageCard({
  tonnageThisWeek,
  tonnageLastWeek
}: {
  tonnageThisWeek: number;
  tonnageLastWeek: number;
}) {
  const delta = tonnageThisWeek - tonnageLastWeek;
  const pct = tonnageLastWeek > 0 ? Math.round((delta / tonnageLastWeek) * 100) : 0;
  const tone = pct > 5 ? "var(--status-good)" : pct < -5 ? "var(--status-warn)" : "var(--fg-tertiary)";
  const formatTonnage = (kg: number) => (kg >= 1000 ? `${(kg / 1000).toFixed(1)}t` : `${Math.round(kg)}kg`);
  return (
    <CardShell label="Tonnage this week" icon={<IcDumbbell size={15} />} tone="var(--accent-primary)">
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="tab-num" style={heroNum}>{formatTonnage(tonnageThisWeek)}</span>
      </div>
      <div style={caption}>across the roster</div>
      <div style={{ fontSize: 11, color: tone, fontWeight: 500 }}>
        {pct === 0 ? "Steady vs last week" : `${pct > 0 ? "+" : ""}${pct}% vs last week`}
      </div>
    </CardShell>
  );
}

function TopMoverCard({ mover }: { mover: DashboardData["topMover"] }) {
  if (!mover) {
    return (
      <CardShell label="Top mover" icon={<IcTrendUp size={15} />} tone="var(--status-good)">
        <div style={{ fontSize: 13, color: "var(--fg-tertiary)" }}>Not enough data</div>
      </CardShell>
    );
  }
  return (
    <CardShell label="Top mover" icon={<IcTrendUp size={15} />} tone="var(--status-good)" href={`/coach/clients/${mover.clientId}`}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Avatar name={mover.clientName} size={26} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>
            {mover.clientName.split(" ")[0]}{" "}
            <span className="tab-num" style={{ color: "var(--status-good)", fontWeight: 600 }}>
              +{mover.deltaPct}%
            </span>
          </div>
          <div className="tab-num" style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
            {mover.lift} · 4w
          </div>
        </div>
      </div>
      <div style={caption}>Biggest e1RM gain</div>
    </CardShell>
  );
}

function InboxCard({
  unread,
  latest
}: {
  unread: number;
  latest: DashboardData["latestInbound"];
}) {
  return (
    <CardShell label="Inbox" icon={<IcMessage size={15} />} tone="var(--status-info)" href="/coach/inbox">
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <span className="tab-num" style={heroNum}>{unread}</span>
        <span style={heroUnit}>unread</span>
      </div>
      {latest ? (
        <div
          style={{
            fontSize: 12,
            color: "var(--fg-secondary)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}
        >
          <span style={{ fontWeight: 500, color: "var(--fg-primary)" }}>
            {latest.clientName.split(" ")[0]}
          </span>
          : <span style={{ color: "var(--fg-tertiary)" }}>{latest.preview}</span>
        </div>
      ) : (
        <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>No messages yet</div>
      )}
    </CardShell>
  );
}

// Tiny inline sparkline — no extra component file, just SVG.
function MiniSpark({ data, color = "var(--accent-primary)" }: { data: number[]; color?: string }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const w = 100;
  const h = 28;
  const pad = 2;
  const xs = data.map((_, i) =>
    pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1)
  );
  const y = (v: number) => pad + ((max - v) / max) * (h - pad * 2);
  const path = data
    .map((v, i) => `${i === 0 ? "M" : "L"}${xs[i].toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const lastX = xs[xs.length - 1];
  const lastY = y(data[data.length - 1]);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ display: "block" }}>
      <path d={path} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r={2.5} fill={color} />
    </svg>
  );
}
