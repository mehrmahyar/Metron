// Metron — print/PDF layout
// One page per phone artboard. Landscape A4. Left: copy. Right: phone.

const SLIDES = [
  // ───── Coach · Decision loop
  { sec: "Coach · Decision loop", secCap: "Who needs attention. Why. What to do next.", title: "Home — Priority Queue", cap: "First screen every morning. Flag cards sorted by severity × recency × stake.", Comp: window.CoachHome, nav: "home", surface: "coach" },
  { sec: "Coach · Decision loop", title: "Roster Pulse", cap: "Clients × six pillars as a status matrix. Stacked distribution shows red/amber/green at a glance.", Comp: window.RosterPulseScreen, nav: "clients", surface: "coach" },
  { sec: "Coach · Decision loop", title: "Pillar Scan — Load Risk", cap: "Filter the roster by one pillar. Threshold band on top is a constant reference.", Comp: window.CoachPillarScan, nav: "clients", surface: "coach" },

  // ───── Coach · Client profile
  { sec: "Coach · Client profile", secCap: "Every tab on a single client.", title: "Overview — six pillars + brief", cap: "Hero pillar grid w/ status dots, weekly check-in summary, AI-drafted decision brief.", Comp: window.CoachClientProfile, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "Program tab — sessions", cap: "Block progress bar w/ PR + skip markers. Sessions list mirrors the calendar.", Comp: window.ProfileProgram, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "History — timeline", cap: "Every PR, check-in, coach action, AI brief, reschedule. Filterable.", Comp: window.ProfileHistory, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "Notes — private", cap: "Pinned goals & context, plus a stream of tagged notes. Never client-visible.", Comp: window.ProfileNotes, nav: "clients", surface: "coach" },

  // ───── Coach · Evidence drilldowns
  { sec: "Coach · Evidence drilldowns", secCap: "Each chart answers a question, states a conclusion, shows its source.", title: "Performance — e1RM + PRs", cap: "Smoothed line over raw dots, regression projection, gold PR markers, hover-able sessions.", Comp: window.PerformanceScreen, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Load Risk — ACWR bands", cap: "ACWR plotted against threshold zones. 4 stat tiles unpack the inputs.", Comp: window.CoachPillarDetail, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Planned vs Actual volume", cap: "Grouped bars across 8 weeks. Over-plan bars switch to warn color automatically.", Comp: window.VolumeScreen, nav: "programs", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Adherence heatmap", cap: "12 weeks × 7 days. Intensity = volume. Missed sessions dashed.", Comp: window.AdherenceScreen, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Body composition", cap: "7-day rolling MA over raw dots + goal band. BF%, LBM, FFMI, BMR below.", Comp: window.BodyScreen, nav: "clients", surface: "coach" },

  // ───── Coach · Analytical drilldowns
  { sec: "Coach · Analytical drilldowns", secCap: "Smart comparisons. Multi-metric overlays. Cohort positioning. Pattern detection.", title: "Six-pillar radar", cap: "Now vs 4 weeks ago. Polygon overlay surfaces multi-dimensional change instantly.", Comp: window.PillarRadarScreen, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "1RM dashboard", cap: "Three lifts normalized to W1. Classical balance bars, Wilks/RSQ, tested vs estimated.", Comp: window.OneRMDashboard, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Block vs Block", cap: "Strength → Hypertrophy diff table with insight callout and weekly volume overlay.", Comp: window.BlockComparison, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Body comp — multi-metric", cap: "BW + BF% dual-axis overlay. Source breakdown with InBody/scale/caliper confidence.", Comp: window.BodyCompMulti, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Body measurements", cap: "Silhouette with anchor points + per-site cards with sparklines + ratios + history.", Comp: window.BodyMeasurements, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Volume × Intensity scatter", cap: "Sessions on a 4-quadrant V×I plane. Outliers labeled. Recency-fade.", Comp: window.VolumeIntensityScatter, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Goals & projections", cap: "Bullet bars for each lift + bodyweight. Current marker, projection tick, ETA vs deadline.", Comp: window.GoalsProjections, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Cohort positioning", cap: "Sarah's percentile vs the rest of the roster on 6 metrics. Bell distribution + peer avg.", Comp: window.CohortPosition, nav: "clients", surface: "coach" },
  { sec: "Coach · Analytical drilldowns", title: "Sleep × Performance", cap: "20 paired points, regression line + r². Suggested levers based on the pattern.", Comp: window.RecoveryPerformance, nav: "clients", surface: "coach" },

  // ───── Coach · Programs
  { sec: "Coach · Programs & exercises", secCap: "Build · clone · assign. Versioning + diff before commit.", title: "Programs list", cap: "Mine / Templates / Archived. Each card surfaces volume rhythm and assignments.", Comp: window.ProgramsList, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Program builder", cap: "Week tabs · day segments · inline-editable set rows. Autosave indicator top-right.", Comp: window.ProgramBuilder, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Assign to clients", cap: "Multi-select, start date, training days, load reference. Live preview of week 1.", Comp: window.AssignProgram, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Exercise library", cap: "412 exercises by movement pattern. Favorites carousel. Fuzzy search.", Comp: window.ExerciseLibrary, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Exercise detail", cap: "Roster rep-range distribution + per-client recent history with deltas.", Comp: window.ExerciseDetail, nav: "programs", surface: "coach" },

  // ───── Coach · Calendar
  { sec: "Coach · Calendar", secCap: "One place for the schedule. Bookable services replace Calendly + Google glue.", title: "Week view", cap: "Hour grid × 7 days. Client-color stripes per event. Workload strip up top.", Comp: window.CalendarWeek, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Agenda", cap: "Mobile-first reading view. Color-striped rows grouped by day.", Comp: window.CalendarAgenda, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Services — bookable", cap: "Each service: color, duration, mode, price, utilization ring. Public booking link.", Comp: window.CalendarServices, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Event detail", cap: "Linked program session preview, private coach notes, quick actions.", Comp: window.CalendarEventDetail, nav: "calendar", surface: "coach" },

  // ───── Coach · Comms
  { sec: "Coach · Inbox & Reports", secCap: "Threaded messaging with check-in context.", title: "Inbox — threads", cap: "Priority dots + check-in pending badges. Draft replies and unread counts inline.", Comp: window.InboxThreads, nav: "inbox", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Thread + check-in", cap: "The attached check-in summary sits between client banner and messages.", Comp: window.InboxThread, nav: "inbox", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Reports list & exports", cap: "Client progress + roster reports. CSV/PDF exports. Audit log of recent runs.", Comp: window.ReportsList, nav: "reports", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Generated client report", cap: "Hero tiles · narrative · trend chart · what went well + focus for next block.", Comp: window.ClientReport, nav: "reports", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Invite client", cap: "Email · share link · bulk import. Optional starter program + intro consult.", Comp: window.InviteClient, nav: "clients", surface: "coach" },

  // ───── Client portal
  { sec: "Client portal · Motivational mirror", secCap: "Same data, gentler language. No pillars, no risk vocabulary.", title: "Home — today's session", cap: "Today's workout on a dark hero. Exercise preview, check-in CTA, coach message.", Comp: window.ClientHome, nav: "home", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Live workout logger", cap: "Big tap targets per set. Rest timer is the accent block. Last-time hint per exercise.", Comp: window.ClientWorkout, nav: "workout", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Workout history", cap: "Volume per session as a sparkbar. Missed sessions painted in.", Comp: window.ClientWorkoutHistory, nav: "workout", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Progress", cap: "'+8% stronger' hero · per-lift sparklines · bodyweight goal bar · milestones timeline.", Comp: window.ClientProgress, nav: "progress", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Weekly check-in", cap: "5 segmented wellbeing sliders. Pain Y/N w/ drill-in. Auto-saves every field.", Comp: window.ClientCheckin, nav: "checkin", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Inbox", cap: "Single thread with quick-reply chips. Coach reply latency shown for expectation.", Comp: window.ClientInbox, nav: "inbox", surface: "client" },

  // ───── Onboarding
  { sec: "Onboarding & auth", secCap: "The first 60 seconds.", title: "Sign in", cap: "Magic-link or SSO. New here? → trial CTA in the footer keeps the funnel one tap away.", Comp: window.SignIn, nav: null, surface: "auth" },
  { sec: "Onboarding & auth", title: "Coach onboarding", cap: "Step 2 of 4: invite first three clients. Three is enough to feel the workflow.", Comp: window.CoachOnboarding, nav: null, surface: "auth" },
  { sec: "Onboarding & auth", title: "Client — accept invite", cap: "Coach photo + bio anchors the experience. Three setup steps land the client in 60s.", Comp: window.AcceptInvite, nav: null, surface: "auth" },
];

SLIDES.forEach((s, i) => { s.idx = i; });

const SECTIONS = (() => {
  const map = new Map();
  SLIDES.forEach((s, i) => {
    if (!map.has(s.sec)) map.set(s.sec, { firstIdx: i, count: 0, secCap: s.secCap, slides: [] });
    const sec = map.get(s.sec);
    sec.count++; sec.slides.push(s);
  });
  return [...map.entries()].map(([title, info]) => ({ title, ...info }));
})();

// Wrap a screen in iOS device + bottom nav
function PhoneFrame({ s }) {
  const nav = s.nav && s.surface === "coach" ? <window.CoachBottomNav active={s.nav} />
          : s.nav && s.surface === "client" ? <window.ClientBottomNav active={s.nav} />
          : null;
  return (
    <window.IOSDevice width={410} height={880}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 48 }}>
        <div style={{ flex: 1, minHeight: 0, position: "relative", overflow: "hidden" }}>
          <s.Comp />
        </div>
        {nav && <div style={{ position: "relative", zIndex: 5 }}>{nav}</div>}
      </div>
    </window.IOSDevice>
  );
}

function Cover() {
  return (
    <section className="page cover-page">
      <div className="cover">
        <div className="cover-tag">A coach OS for serious S&C work</div>
        <h1 className="cover-title">Metron.<br /><span className="dim">Mobile MVP.</span></h1>
        <p className="cover-cap">
          {SLIDES.length} phone screens · {SECTIONS.length} sections.<br />
          Coach decision loop · evidence drilldowns · analytical comparisons · programs · calendar · inbox · reports · client portal · onboarding.
        </p>
        <div className="cover-foot">
          <div><div className="lab">Date</div><div className="mono val">May 18, 2026</div></div>
          <div><div className="lab">Spec</div><div className="mono val">REVISION v1</div></div>
          <div><div className="lab">Surfaces</div><div className="mono val">Coach · Client</div></div>
        </div>
      </div>
    </section>
  );
}

function SectionDivider({ sec, num }) {
  return (
    <section className="page divider-page">
      <div className="divider">
        <div className="mono divider-num">{String(num).padStart(2, "0")}</div>
        <h1 className="divider-title">{sec.title}</h1>
        {sec.secCap && <p className="divider-cap">{sec.secCap}</p>}
        <div className="divider-list">
          {sec.slides.map((s) => (
            <div key={s.idx} className="divider-row">
              <span className="mono dim">{String(s.idx + 1).padStart(2, "0")}</span>
              <span>{s.title}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SlidePage({ s, total }) {
  return (
    <section className="page slide-page">
      <div className="slide">
        <div className="slide-left">
          <div className="slide-tag"><span className="dot good" />{s.sec}</div>
          <h1 className="slide-title">{s.title}</h1>
          <p className="slide-cap">{s.cap}</p>
          <div className="slide-foot">
            <div className="slide-num">
              <span className="mono">{String(s.idx + 1).padStart(2, "0")}</span>
              <span className="slash">/</span>
              <span className="mono dim">{String(total).padStart(2, "0")}</span>
            </div>
            <div className="slide-brand">METRON · Mobile MVP</div>
          </div>
        </div>
        <div className="slide-right">
          <div className="phone-wrap">
            <PhoneFrame s={s} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PrintDoc() {
  const pages = [];
  pages.push(<Cover key="cover" />);
  SECTIONS.forEach((sec, secIdx) => {
    pages.push(<SectionDivider key={`d-${sec.title}`} sec={sec} num={secIdx + 1} />);
    sec.slides.forEach((s) => {
      pages.push(<SlidePage key={`s-${s.idx}`} s={s} total={SLIDES.length} />);
    });
  });
  return <>{pages}</>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<PrintDoc />);

// Auto-print after fonts + render settle
// (enabled in production, no-op in iframe preview by checking top != self if needed)
window.addEventListener("load", () => {
  // Skip auto-print when running inside a preview iframe (for self-verification)
  if (window.self !== window.top) return;
  if (document.fonts?.ready) document.fonts.ready.then(() => setTimeout(() => window.print(), 500));
  else setTimeout(() => window.print(), 1500);
});
