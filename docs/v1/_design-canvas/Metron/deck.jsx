// Metron — Presentation deck of the MVP mobile design
// One slide per phone artboard. Layout: left-half copy, right-half phone.

const SLIDES = [
  // ───── Section: Coach decision loop
  { sec: "Coach · Decision loop", secCap: "Who needs attention. Why. What to do next.", title: "Home — Priority Queue", cap: "First screen every morning. Flag cards sorted by severity × recency × stake. Snooze, dismiss, or open.", Comp: () => <window.CoachHome />, nav: "home", surface: "coach" },
  { sec: "Coach · Decision loop", title: "Roster Pulse",            cap: "Clients × six pillars as a status matrix. Stacked distribution bar shows the roster's red/amber/green split at a glance.",              Comp: () => <window.RosterPulseScreen />, nav: "clients", surface: "coach" },
  { sec: "Coach · Decision loop", title: "Pillar Scan — Load Risk", cap: "Filter the roster by one pillar. Rows sort by status, then severity. Threshold band on top is a constant reference.",                Comp: () => <window.CoachPillarScan />, nav: "clients", surface: "coach" },

  // ───── Section: Client profile
  { sec: "Coach · Client profile", secCap: "Every tab on a single client. Six pillars, program, history, notes.", title: "Overview — six pillars + brief", cap: "Hero pillar grid w/ status dots, weekly check-in summary, AI-drafted decision brief (coach approves before save).", Comp: () => <window.CoachClientProfile />, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "Program tab — sessions",  cap: "Block progress bar w/ PR + skip markers. Sessions list mirrors the calendar — Today, Done, Skipped, Future.",                     Comp: () => <window.ProfileProgram />, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "History — timeline",       cap: "Every PR, check-in, coach action, AI brief, reschedule. Filterable. The audit trail for the relationship.",                       Comp: () => <window.ProfileHistory />, nav: "clients", surface: "coach" },
  { sec: "Coach · Client profile", title: "Notes — private",          cap: "Pinned goals & context, plus a stream of tagged notes. Never client-visible. Goes deep where the data can't.",                    Comp: () => <window.ProfileNotes />, nav: "clients", surface: "coach" },

  // ───── Section: Evidence drilldowns
  { sec: "Coach · Evidence drilldowns", secCap: "Each chart answers a question, states a conclusion, shows its source.", title: "Performance — e1RM trend + PRs", cap: "Smoothed line over raw dots, regression projection, gold PR markers, hover-able sessions. Per-lift toggles below.", Comp: () => <window.PerformanceScreen />, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Load Risk — ACWR bands",       cap: "Acute/chronic ratio plotted against threshold zones (green / amber / risk). 4 stat tiles unpack the inputs.",     Comp: () => <window.CoachPillarDetail />, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Planned vs Actual volume",     cap: "Grouped bars across 8 weeks. Tap a bar to drill the week. Over-plan bars switch to warn color automatically.",     Comp: () => <window.VolumeScreen />, nav: "programs", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Adherence heatmap",            cap: "12 weeks × 7 days. Intensity = volume. Missed sessions dashed. Streak callouts and totals below.",                   Comp: () => <window.AdherenceScreen />, nav: "clients", surface: "coach" },
  { sec: "Coach · Evidence drilldowns", title: "Body composition",             cap: "7-day rolling MA over raw dots + goal band. Below: BF%, LBM, FFMI, BMR — sourced (InBody / DEXA / scale).",          Comp: () => <window.BodyScreen />, nav: "clients", surface: "coach" },

  // ───── Section: Programs & exercises
  { sec: "Coach · Programs & exercises", secCap: "Build · clone · assign. Versioning + diff before commit.", title: "Programs list",          cap: "Mine / Templates / Archived. Each card surfaces volume rhythm, assigned-clients count, and a draft badge.",  Comp: () => <window.ProgramsList />, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Program builder",   cap: "Week tabs · day segmented control · inline-editable set rows (reps, load, RPE, rest). Autosave indicator top-right.",          Comp: () => <window.ProgramBuilder />, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Assign to clients", cap: "Multi-select clients, start date, training days, load reference (live e1RM or manual). Live preview of first week.",            Comp: () => <window.AssignProgram />, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Exercise library",  cap: "412 exercises by movement pattern. Favorites carousel above. Search is fuzzy on name, muscle, equipment.",                     Comp: () => <window.ExerciseLibrary />, nav: "programs", surface: "coach" },
  { sec: "Coach · Programs & exercises", title: "Exercise detail",   cap: "Roster-wide rep-range distribution chart + per-client recent history with planned/actual deltas.",                              Comp: () => <window.ExerciseDetail />, nav: "programs", surface: "coach" },

  // ───── Section: Calendar
  { sec: "Coach · Calendar", secCap: "One place for the schedule. Bookable services replace Calendly stitched to Google.", title: "Week view", cap: "Hour grid × 7 days. Client-color stripes per event. Workload strip up top makes hot days obvious.", Comp: () => <window.CalendarWeek />, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Agenda — what's next",  cap: "Mobile-first reading view. Color-striped event rows grouped by day. Today is highlighted with an accent dot.",                          Comp: () => <window.CalendarAgenda />, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Services — bookable",   cap: "Each service has color, duration, mode, price, utilization ring. Public booking link shareable from here.",                              Comp: () => <window.CalendarServices />, nav: "calendar", surface: "coach" },
  { sec: "Coach · Calendar", title: "Event detail",          cap: "Linked program session preview, private coach notes, quick actions: profile, message, reschedule, complete.",                            Comp: () => <window.CalendarEventDetail />, nav: "calendar", surface: "coach" },

  // ───── Section: Inbox & Reports
  { sec: "Coach · Inbox & Reports", secCap: "Threaded messaging with check-in context. Reports on demand.", title: "Inbox — threads", cap: "Priority dots + check-in pending badges. Draft replies and unread counts surface inline.", Comp: () => <window.InboxThreads />, nav: "inbox", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Thread w/ check-in",     cap: "The attached check-in summary sits between client banner and messages — context that's normally a tab away.",                   Comp: () => <window.InboxThread />, nav: "inbox", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Reports list & exports", cap: "Two report kinds (client progress + roster), plus CSV/PDF exports. Audit log of recent generations.",                            Comp: () => <window.ReportsList />, nav: "reports", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Generated client report",cap: "Hero tiles · narrative summary · trend chart · 'what went well' + 'focus for next block'. One tap to send.",                    Comp: () => <window.ClientReport />, nav: "reports", surface: "coach" },
  { sec: "Coach · Inbox & Reports", title: "Invite client",          cap: "Email · share link · bulk import. Optional starter program and intro consultation toggleable from the same screen.",             Comp: () => <window.InviteClient />, nav: "clients", surface: "coach" },

  // ───── Section: Client portal
  { sec: "Client portal · Motivational mirror", secCap: "Same data, gentler language. No pillars, no risk vocabulary.", title: "Home — today's session", cap: "Today's workout on a dark hero. Exercise preview, check-in CTA, coach message, block progress all on one screen.", Comp: () => <window.ClientHome />, nav: "home", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Live workout logger",cap: "Big tap targets per set. Rest timer is the accent block. Last-time hint shows the prior session at a glance.",          Comp: () => <window.ClientWorkout />, nav: "workout", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Workout history",    cap: "Volume per session as a sparkbar. Missed sessions painted into the strip so they don't disappear from the story.",       Comp: () => <window.ClientWorkoutHistory />, nav: "workout", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Progress",           cap: "'+8% stronger' hero · per-lift sparkline cards · bodyweight goal bar · milestone timeline (PRs, streaks, halfway flags).", Comp: () => <window.ClientProgress />, nav: "progress", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Weekly check-in",    cap: "5 segmented wellbeing sliders. Pain Y/N w/ drill-in. Auto-saves every field. Targets the 3-minute promise.",              Comp: () => <window.ClientCheckin />, nav: "checkin", surface: "client" },
  { sec: "Client portal · Motivational mirror", title: "Inbox — chat w/ coach", cap: "Single thread with quick-reply chips. Coach reply latency shown so the client knows what to expect.",                Comp: () => <window.ClientInbox />, nav: "inbox", surface: "client" },

  // ───── Section: Onboarding & auth
  { sec: "Onboarding & auth", secCap: "First 60 seconds. Coach + client surfaces.", title: "Sign in", cap: "Magic-link or SSO. New here? → trial CTA in the footer keeps the funnel one tap away.", Comp: () => <window.SignIn />, nav: null, surface: "auth" },
  { sec: "Onboarding & auth", title: "Coach onboarding",   cap: "Step 2 of 4: invite your first three clients. Three is enough to feel the workflow. Skip-able for users who'd rather poke around first.", Comp: () => <window.CoachOnboarding />, nav: null, surface: "auth" },
  { sec: "Onboarding & auth", title: "Client — accept invite",cap: "Coach photo + bio anchor the experience. Three setup steps land the client in 60 seconds.",                                            Comp: () => <window.AcceptInvite />, nav: null, surface: "auth" },
];

// Decorate slides with index
SLIDES.forEach((s, i) => { s.idx = i; });

// Section divider data
const SECTION_INDEX = (() => {
  const map = new Map();
  SLIDES.forEach((s, i) => {
    if (!map.has(s.sec)) map.set(s.sec, { firstIdx: i, count: 0, secCap: s.secCap });
    map.get(s.sec).count++;
  });
  return [...map.entries()].map(([title, info]) => ({ title, ...info }));
})();

function PhoneFrame({ children, nav, surface }) {
  let navEl = null;
  if (nav && surface === "coach") navEl = <window.CoachBottomNav active={nav} />;
  if (nav && surface === "client") navEl = <window.ClientBottomNav active={nav} />;
  return (
    <window.IOSDevice width={410} height={880}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 48 }}>
        <div style={{ flex: 1, minHeight: 0, position: "relative", overflow: "hidden" }}>
          {children}
        </div>
        {navEl && <div style={{ position: "relative", zIndex: 5 }}>{navEl}</div>}
      </div>
    </window.IOSDevice>
  );
}

function Slide({ s, n, total }) {
  const Comp = s.Comp;
  return (
    <section data-screen-label={`${String(s.idx + 1).padStart(2, "0")} ${s.title}`}>
      <div className="slide">
        <div className="slide-left">
          <div className="slide-tag">
            <span className="dot good" />
            {s.sec}
          </div>
          <h1 className="slide-title">{s.title}</h1>
          <p className="slide-caption">{s.cap}</p>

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
          <div className="phone-stage">
            <div className="phone-frame-wrap">
              <PhoneFrame nav={s.nav} surface={s.surface}>
                <Comp />
              </PhoneFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cover() {
  return (
    <section data-screen-label="00 Cover">
      <div className="slide cover">
        <div className="cover-inner">
          <div className="cover-tag">A coach OS for serious S&C work</div>
          <h1 className="cover-title">Metron.<br /><span className="cover-title-dim">Mobile MVP.</span></h1>
          <p className="cover-caption">
            {SLIDES.length} phone screens · {SECTION_INDEX.length} sections.<br />
            Coach decision loop · evidence drilldowns · programs · calendar · inbox · reports · client portal.
          </p>
          <div className="cover-foot">
            <div>
              <div className="cover-foot-l">Date</div>
              <div className="cover-foot-v mono">May 18, 2026</div>
            </div>
            <div>
              <div className="cover-foot-l">Spec</div>
              <div className="cover-foot-v mono">REVISION v1</div>
            </div>
            <div>
              <div className="cover-foot-l">Surfaces</div>
              <div className="cover-foot-v mono">Coach · Client</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionDivider({ section, slidesIn }) {
  return (
    <section data-screen-label={`§ ${section.title}`}>
      <div className="slide divider">
        <div className="divider-inner">
          <div className="divider-num mono">{String(SECTION_INDEX.indexOf(section) + 1).padStart(2, "0")}</div>
          <h1 className="divider-title">{section.title}</h1>
          {section.secCap && <p className="divider-cap">{section.secCap}</p>}
          <div className="divider-list">
            {slidesIn.map((s, i) => (
              <div key={i} className="divider-row">
                <span className="mono dim">{String(s.idx + 1).padStart(2, "0")}</span>
                <span>{s.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Deck() {
  // Build the slide stream: cover · for each section { divider · slides }
  const allSlides = [];
  allSlides.push(<Cover key="cover" />);
  for (const sec of SECTION_INDEX) {
    const slidesIn = SLIDES.filter(s => s.sec === sec.title);
    allSlides.push(<SectionDivider key={`sec-${sec.title}`} section={sec} slidesIn={slidesIn} />);
    slidesIn.forEach((s, i) => {
      allSlides.push(<Slide key={`s-${s.idx}`} s={s} n={s.idx + 1} total={SLIDES.length} />);
    });
  }

  return (
    <deck-stage width="1920" height="1080" no-rail>
      {allSlides}
    </deck-stage>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Deck />);
