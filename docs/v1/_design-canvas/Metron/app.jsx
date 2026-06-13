// Metron MVP — Complete mobile design canvas
// Sections:
//   1. Coach — decision loop (priority queue + roster)
//   2. Coach — evidence drilldowns (analytics)
//   3. Coach — Programs (build, library, assign)
//   4. Coach — Calendar (week, agenda, services)
//   5. Coach — Comms & Reports
//   6. Coach — Client profile (deep tabs)
//   7. Client portal — daily mirror
//   8. Onboarding & auth

function PhoneFrame({ children, nav, dark = false, width = 390, height = 844 }) {
  return (
    <window.IOSDevice width={width} height={height} dark={dark}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 48 }}>
        <div style={{ flex: 1, minHeight: 0, position: "relative", overflow: "hidden" }}>
          {children}
        </div>
        {nav && (
          <div style={{ position: "relative", zIndex: 5 }}>{nav}</div>
        )}
      </div>
    </window.IOSDevice>
  );
}

const W = 410, H = 880;
const CoachNav = (active) => <window.CoachBottomNav active={active} />;
const ClientNav = (active) => <window.ClientBottomNav active={active} />;

function App() {
  const A = window.DCArtboard;
  const S = window.DCSection;
  const DC = window.DesignCanvas;
  return (
    <DC>
      <S id="coach-loop" title="Coach · Decision loop"
        subtitle="The morning workflow — who needs attention, why, what to do next.">
        <A id="c-home" label="Home — Priority Queue" width={W} height={H}>
          <PhoneFrame nav={CoachNav("home")}><window.CoachHome /></PhoneFrame>
        </A>
        <A id="c-pulse" label="Roster Pulse — clients × pillars" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.RosterPulseScreen /></PhoneFrame>
        </A>
        <A id="c-scan" label="Pillar Scan — Load risk" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.CoachPillarScan /></PhoneFrame>
        </A>
      </S>

      <S id="coach-profile" title="Coach · Client profile"
        subtitle="Every tab on a single client. Six pillars + program + history + notes.">
        <A id="c-overview" label="Overview — six pillars + brief" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.CoachClientProfile /></PhoneFrame>
        </A>
        <A id="c-program" label="Program tab — sessions" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.ProfileProgram /></PhoneFrame>
        </A>
        <A id="c-history" label="History — timeline" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.ProfileHistory /></PhoneFrame>
        </A>
        <A id="c-notes" label="Notes — private to coach" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.ProfileNotes /></PhoneFrame>
        </A>
      </S>

      <S id="coach-viz" title="Coach · Evidence drilldowns"
        subtitle="Each chart answers a question, states a conclusion, and shows its source.">
        <A id="v-perf" label="Performance — e1RM trend + PRs" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.PerformanceScreen /></PhoneFrame>
        </A>
        <A id="v-load" label="Load risk — ACWR threshold bands" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.CoachPillarDetail /></PhoneFrame>
        </A>
        <A id="v-vol" label="Planned vs Actual — weekly volume" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.VolumeScreen /></PhoneFrame>
        </A>
        <A id="v-comp" label="Adherence — 12-wk heatmap" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.AdherenceScreen /></PhoneFrame>
        </A>
        <A id="v-body" label="Body comp — smoothed + raw" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.BodyScreen /></PhoneFrame>
        </A>
      </S>

      <S id="coach-programs" title="Coach · Programs & exercises"
        subtitle="Build · clone · assign. Mid-program edits diff before commit; assignments stay pinned to a version.">
        <A id="p-list" label="Programs list — Mine · Templates" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.ProgramsList /></PhoneFrame>
        </A>
        <A id="p-build" label="Program builder — sets & sessions" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.ProgramBuilder /></PhoneFrame>
        </A>
        <A id="p-assign" label="Assign to clients — flow" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.AssignProgram /></PhoneFrame>
        </A>
        <A id="p-lib" label="Exercise library" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.ExerciseLibrary /></PhoneFrame>
        </A>
        <A id="p-ex" label="Exercise detail — usage + history" width={W} height={H}>
          <PhoneFrame nav={CoachNav("programs")}><window.ExerciseDetail /></PhoneFrame>
        </A>
      </S>

      <S id="coach-cal" title="Coach · Calendar"
        subtitle="One place for the schedule. Bookable services replace Calendly stitched to Google.">
        <A id="cal-week" label="Week view — hours × days" width={W} height={H}>
          <PhoneFrame nav={CoachNav("calendar")}><window.CalendarWeek /></PhoneFrame>
        </A>
        <A id="cal-agenda" label="Agenda — what's next" width={W} height={H}>
          <PhoneFrame nav={CoachNav("calendar")}><window.CalendarAgenda /></PhoneFrame>
        </A>
        <A id="cal-services" label="Services — bookable types" width={W} height={H}>
          <PhoneFrame nav={CoachNav("calendar")}><window.CalendarServices /></PhoneFrame>
        </A>
        <A id="cal-event" label="Event detail — Sarah's session" width={W} height={H}>
          <PhoneFrame nav={CoachNav("calendar")}><window.CalendarEventDetail /></PhoneFrame>
        </A>
      </S>

      <S id="coach-comm" title="Coach · Inbox & Reports"
        subtitle="Threaded messaging with check-in context, plus report generation.">
        <A id="cm-inbox" label="Inbox — threads" width={W} height={H}>
          <PhoneFrame nav={CoachNav("inbox")}><window.InboxThreads /></PhoneFrame>
        </A>
        <A id="cm-thread" label="Thread — with check-in" width={W} height={H}>
          <PhoneFrame nav={CoachNav("inbox")}><window.InboxThread /></PhoneFrame>
        </A>
        <A id="cm-reports" label="Reports list & exports" width={W} height={H}>
          <PhoneFrame nav={CoachNav("reports")}><window.ReportsList /></PhoneFrame>
        </A>
        <A id="cm-report" label="Generated client report" width={W} height={H}>
          <PhoneFrame nav={CoachNav("reports")}><window.ClientReport /></PhoneFrame>
        </A>
        <A id="cm-invite" label="Invite client" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.InviteClient /></PhoneFrame>
        </A>
      </S>

      <S id="coach-analytical" title="Coach · Analytical drilldowns"
        subtitle="Smart comparisons. Multi-metric overlays. Cohort positioning. Pattern detection. Where the coach gets analytical leverage.">
        <A id="an-radar" label="Six-pillar radar — now vs 4w ago" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.PillarRadarScreen /></PhoneFrame>
        </A>
        <A id="an-1rm" label="1RM dashboard — overlay + balance + Wilks" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.OneRMDashboard /></PhoneFrame>
        </A>
        <A id="an-block" label="Block vs block — strength → hyper" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.BlockComparison /></PhoneFrame>
        </A>
        <A id="an-body-multi" label="Body comp — BW + BF% + LBM overlay" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.BodyCompMulti /></PhoneFrame>
        </A>
        <A id="an-body-meas" label="Body measurements — silhouette" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.BodyMeasurements /></PhoneFrame>
        </A>
        <A id="an-vi" label="Volume × Intensity scatter — quadrants" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.VolumeIntensityScatter /></PhoneFrame>
        </A>
        <A id="an-goals" label="Goals & projections — bullet bars" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.GoalsProjections /></PhoneFrame>
        </A>
        <A id="an-cohort" label="Cohort positioning — percentiles" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.CohortPosition /></PhoneFrame>
        </A>
        <A id="an-recovery" label="Sleep × RPE — correlation scatter" width={W} height={H}>
          <PhoneFrame nav={CoachNav("clients")}><window.RecoveryPerformance /></PhoneFrame>
        </A>
      </S>

      <S id="client" title="Client portal · Motivational mirror"
        subtitle="Same data as the coach side, gentler language. No pillars, no risk vocabulary.">
        <A id="cp-home" label="Home — today's session" width={W} height={H}>
          <PhoneFrame nav={ClientNav("home")}><window.ClientHome /></PhoneFrame>
        </A>
        <A id="cp-workout" label="Live workout logger" width={W} height={H}>
          <PhoneFrame nav={ClientNav("workout")}><window.ClientWorkout /></PhoneFrame>
        </A>
        <A id="cp-history" label="Workout history" width={W} height={H}>
          <PhoneFrame nav={ClientNav("workout")}><window.ClientWorkoutHistory /></PhoneFrame>
        </A>
        <A id="cp-progress" label="Progress — getting stronger" width={W} height={H}>
          <PhoneFrame nav={ClientNav("progress")}><window.ClientProgress /></PhoneFrame>
        </A>
        <A id="cp-checkin" label="Weekly check-in" width={W} height={H}>
          <PhoneFrame nav={ClientNav("checkin")}><window.ClientCheckin /></PhoneFrame>
        </A>
        <A id="cp-inbox" label="Inbox — chat with coach" width={W} height={H}>
          <PhoneFrame nav={ClientNav("inbox")}><window.ClientInbox /></PhoneFrame>
        </A>
      </S>

      <S id="onboarding" title="Onboarding & auth"
        subtitle="The first 60 seconds. Coach and client surfaces both.">
        <A id="ob-signin" label="Sign in" width={W} height={H}>
          <PhoneFrame><window.SignIn /></PhoneFrame>
        </A>
        <A id="ob-coach" label="Coach setup — first 3 clients" width={W} height={H}>
          <PhoneFrame><window.CoachOnboarding /></PhoneFrame>
        </A>
        <A id="ob-accept" label="Client — accept invite" width={W} height={H}>
          <PhoneFrame><window.AcceptInvite /></PhoneFrame>
        </A>
      </S>
    </DC>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
