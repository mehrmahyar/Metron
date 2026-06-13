/* Metron V2 — App shell: presentation chrome, router, coach sidebar, phone frame, tweaks. */
const { useState: useStateAP, useEffect: useEffectAP } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#FF5A2C",
  "density": "regular",
  "surface": "coach"
}/*EDITMODE-END*/;

// light-only accent options: [primary, soft, ink]
const ACCENTS = {
  "#FF5A2C": { name: "Sport",  v: ["#FF5A2C", "#FFE7DD", "#9A3214"] },
  "#F43F5E": { name: "Coral",  v: ["#F43F5E", "#FCE4E8", "#9F1239"] },
  "#2563EB": { name: "Azure",  v: ["#2563EB", "#E3ECFB", "#1B4894"] },
  "#0E9F6E": { name: "Field",  v: ["#0E9F6E", "#DFF3EB", "#0A5E42"] },
};

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function applyTheme(t) {
  const root = document.documentElement;
  const a = ACCENTS[t.accent] || ACCENTS["#FF5A2C"];
  const [base, soft, ink] = a.v;
  root.style.setProperty("--accent", base);
  root.style.setProperty("--accent-hover", shade(base, -16));
  root.style.setProperty("--accent-active", shade(base, -34));
  root.style.setProperty("--accent-soft", soft);
  root.style.setProperty("--accent-ink", ink);
  root.style.setProperty("--accent-grad", `linear-gradient(135deg, ${shade(base, 22)} 0%, ${base} 52%, ${shade(base, -20)} 100%)`);
  root.style.setProperty("--accent-glow", `0 10px 26px ${base}3d`);
  root.style.setProperty("--bg-tint", `color-mix(in srgb, ${base} 7%, var(--bg-surface))`);
  root.style.setProperty("--data-actual", base);
}

/* ───────── Coach Sidebar ───────── */
function CoachSidebar({ route, go }) {
  const { Icons } = window;
  const nav = [
    ["home", "Home", "Home"], ["roster", "Roster", "Users"], ["programs", "Programs", "Book"],
    ["exercises", "Exercises", "Dumbbell"], ["calendar", "Calendar", "Calendar"], ["inbox", "Inbox", "Inbox"],
    ["reports", "Reports", "Report"], ["business", "Business", "Chart"],
  ];
  return <aside style={{ width: 220, flexShrink: 0, background: "var(--bg-surface)", borderRight: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", height: "100%" }}>
    <div style={{ padding: "20px 20px 16px", display: "flex", alignItems: "center", gap: 10 }}>
      <Logo size={30} />
      <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.04em" }}>Metron</div>
    </div>
    <nav style={{ flex: 1, padding: "8px 12px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
      {nav.map(([id, label, ic]) => { const I = Icons[ic]; const on = route.page === id || (id === "roster" && route.page === "client"); return <button key={id} onClick={() => go(id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: "none", borderRadius: "var(--r-sm)", background: on ? "var(--accent-soft)" : "transparent", color: on ? "var(--accent-ink)" : "var(--fg-secondary)", fontSize: 13.5, fontWeight: 600, cursor: "pointer", textAlign: "left", transition: "color var(--t-fast)", position: "relative" }}>
        {on && <span style={{ position: "absolute", left: -12, top: 8, bottom: 8, width: 3, background: "var(--accent)", borderRadius: 2 }} />}
        <I size={18} />{label}
      </button>; })}
    </nav>
    <div style={{ padding: 12, borderTop: "1px solid var(--border-subtle)" }}>
      <button onClick={() => go("settings")} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 12px", width: "100%", border: "none", borderRadius: "var(--r-sm)", background: route.page === "settings" ? "var(--bg-inset)" : "transparent", cursor: "pointer", textAlign: "left" }}>
        <window.UI.Avatar name="Alex Rivera" size={32} color="var(--accent)" />
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 12.5, fontWeight: 700 }}>Alex Rivera</div><div style={{ fontSize: 10.5, color: "var(--fg-tertiary)" }}>Head Coach</div></div>
        <Icons.Settings size={16} style={{ color: "var(--fg-tertiary)" }} />
      </button>
    </div>
  </aside>;
}

function Logo({ size = 30 }) {
  return <div style={{ width: size, height: size, borderRadius: size * 0.28, background: "var(--accent-grad)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--sh-glow)", flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 18 L9 8 L12 14 L15 6 L20 18" />
    </svg>
  </div>;
}

/* ───────── Coach topbar ───────── */
function CoachTopbar({ go }) {
  const { Icons, UI } = window;
  return <div style={{ height: 60, flexShrink: 0, borderBottom: "1px solid var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 80%, transparent)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", gap: 14, padding: "0 24px", position: "sticky", top: 0, zIndex: 10 }}>
    <div style={{ flex: 1, maxWidth: 380 }}><UI.SearchBar placeholder="Search clients, programs…" /></div>
    <span style={{ flex: 1 }} />
    <UI.IconBtn title="Notifications"><Icons.Bell size={19} /><span style={{ position: "absolute", top: 7, right: 8, width: 7, height: 7, borderRadius: 99, background: "var(--risk)", border: "1.5px solid var(--bg-surface)" }} /></UI.IconBtn>
    <window.UI.Button size="sm" variant="primary" icon={<Icons.Plus size={15} />} onClick={() => go("roster")}>Quick add</window.UI.Button>
  </div>;
}

/* ───────── Phone frame ───────── */
function PhoneFrame({ children, tab, go }) {
  const { Icons } = window;
  const tabs = [["home", "Home", "Home"], ["progress", "Progress", "Chart"], ["workout", "Train", "Dumbbell"], ["c-inbox", "Coach", "Inbox"]];
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: 24 }}>
    <div style={{ width: 390, height: 800, maxHeight: "calc(100vh - 130px)", background: "var(--bg-base)", borderRadius: 44, border: "10px solid #1a1a1a", boxShadow: "var(--sh-lg), 0 0 0 2px rgba(0,0,0,0.2)", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
      {/* status bar */}
      <div style={{ height: 44, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px 0 30px", fontSize: 13, fontWeight: 700, paddingTop: 6 }}>
        <span className="tnum">9:41</span>
        <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 100, height: 26, background: "#1a1a1a", borderRadius: 99 }} />
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="6" width="3" height="5" rx="1"/><rect x="4.5" y="4" width="3" height="7" rx="1"/><rect x="9" y="2" width="3" height="9" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
          <svg width="24" height="12" viewBox="0 0 24 12" fill="none"><rect x="1" y="1" width="20" height="10" rx="3" stroke="currentColor" strokeWidth="1" opacity="0.5"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor"/><rect x="22" y="4" width="1.5" height="4" rx="1" fill="currentColor"/></svg>
        </div>
      </div>
      {/* screen */}
      <div style={{ flex: 1, overflowY: "auto", position: "relative" }} key={tab}>
        <div className="fade">{children}</div>
      </div>
      {/* tab bar (hide in workout/checkin focus) */}
      {tab !== "checkin" && <div style={{ flexShrink: 0, borderTop: "1px solid var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 92%, transparent)", backdropFilter: "blur(10px)", display: "flex", padding: "8px 12px 22px" }}>
        {tabs.map(([id, label, ic]) => { const I = Icons[ic]; const on = tab === id || (id === "workout" && tab === "workout"); return <button key={id} onClick={() => go(id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, border: "none", background: "none", cursor: "pointer", color: on ? "var(--accent)" : "var(--fg-tertiary)", padding: "4px 0" }}>
          <I size={21} />
          <span style={{ fontSize: 10, fontWeight: 600 }}>{label}</span>
        </button>; })}
      </div>}
    </div>
    <div style={{ marginTop: 14, fontSize: 11.5, color: "var(--fg-tertiary)", fontWeight: 500 }}>Client portal — what Sarah sees on her phone</div>
  </div>;
}

/* ───────── App ───────── */
function App() {
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useStateAP({ page: "home", params: {} });
  const [client, setClient] = useStateAP({ tab: "home", params: {} });

  useEffectAP(() => { applyTheme(t); }, [t.accent]);
  useEffectAP(() => {
    const b = document.getElementById("boot");
    if (b) { b.style.opacity = "0"; setTimeout(() => b.remove(), 420); }
  }, []);
  useEffectAP(() => { document.documentElement.style.setProperty("--dens", t.density === "compact" ? "0.85" : t.density === "comfy" ? "1.1" : "1"); }, [t.density]);

  const go = (page, params = {}) => {
    if (["home", "workout", "checkin", "progress", "c-inbox"].includes(page) && t.surface === "client") { setClient({ tab: page, params }); return; }
    setRoute({ page, params }); window.scrollTo(0, 0);
    const main = document.getElementById("coach-main"); if (main) main.scrollTop = 0;
  };
  const goClient = (tab, params = {}) => setClient({ tab, params });

  const isCoach = t.surface === "coach";

  return <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "var(--bg-inset)" }}>
    {/* presentation top chrome */}
    <PresentationBar t={t} setTweak={setTweak} />

    <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
      {isCoach ? (
        <div style={{ flex: 1, display: "flex", minHeight: 0, margin: 14, marginTop: 12, borderRadius: "var(--r-lg)", overflow: "hidden", boxShadow: "var(--sh-md)", border: "1px solid var(--border-default)", background: "var(--bg-base)" }}>
          <CoachSidebar route={route} go={go} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <CoachTopbar go={go} />
            <main id="coach-main" style={{ flex: 1, overflowY: "auto", padding: "28px 32px", background: "var(--bg-base)" }}>
              <div className="fade" key={route.page + JSON.stringify(route.params)}>
                <CoachRouter route={route} go={go} />
              </div>
            </main>
          </div>
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          <PhoneFrame tab={client.tab} go={goClient}>
            <ClientRouter tab={client.tab} go={goClient} />
          </PhoneFrame>
        </div>
      )}
    </div>

    <TweaksUI t={t} setTweak={setTweak} />
  </div>;
}

function CoachRouter({ route, go }) {
  switch (route.page) {
    case "home": return <window.CoachHome go={go} />;
    case "roster": return <window.CoachRoster go={go} />;
    case "client": return <window.CoachClient go={go} params={route.params} />;
    case "programs": return <window.CoachPrograms go={go} />;
    case "program": return <window.CoachProgramDetail go={go} params={route.params} />;
    case "exercises": return <window.CoachExercises go={go} />;
    case "calendar": return <window.CoachCalendar go={go} />;
    case "inbox": return <window.CoachInbox go={go} params={route.params} />;
    case "reports": return <window.CoachReports go={go} />;
    case "business": return <window.CoachBusiness go={go} />;
    case "settings": return <window.CoachSettings go={go} />;
    default: return <window.CoachHome go={go} />;
  }
}

function ClientRouter({ tab, go }) {
  const S = window.ClientScreens;
  switch (tab) {
    case "home": return <S.ClientHome go={go} />;
    case "workout": return <S.ClientWorkout go={go} />;
    case "checkin": return <S.ClientCheckin go={go} />;
    case "progress": return <S.ClientProgress go={go} />;
    case "c-inbox": return <S.ClientInbox go={go} />;
    default: return <S.ClientHome go={go} />;
  }
}

/* presentation top bar: brand + surface switcher */
function PresentationBar({ t, setTweak }) {
  const { Icons } = window;
  return <div style={{ height: 50, flexShrink: 0, display: "flex", alignItems: "center", gap: 16, padding: "0 18px", background: "var(--bg-inset)", borderBottom: "1px solid var(--border-default)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <Logo size={26} />
      <span style={{ fontSize: 14.5, fontWeight: 800, letterSpacing: "-0.03em" }}>Metron</span>
      <span style={{ fontSize: 10.5, fontWeight: 700, color: "var(--accent)", background: "var(--accent-soft)", padding: "2px 7px", borderRadius: 99, letterSpacing: "0.02em" }}>V2 REDESIGN</span>
    </div>
    <span style={{ flex: 1 }} />
    <div style={{ display: "inline-flex", padding: 3, background: "var(--bg-surface)", borderRadius: "var(--r-sm)", gap: 2, border: "1px solid var(--border-subtle)" }}>
      {[["coach", "Coach", "Users"], ["client", "Client", "User"]].map(([id, label, ic]) => { const I = Icons[ic]; const on = t.surface === id; return <button key={id} onClick={() => setTweak("surface", id)} style={{ border: "none", padding: "6px 14px", fontSize: 12.5, fontWeight: 600, borderRadius: "calc(var(--r-sm) - 3px)", background: on ? "var(--accent)" : "transparent", color: on ? "#fff" : "var(--fg-secondary)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, transition: "all var(--t-fast)" }}>
        <I size={14} />{label}
      </button>; })}
    </div>
  </div>;
}

/* Tweaks panel */
function TweaksUI({ t, setTweak }) {
  const { TweaksPanel, TweakSection, TweakRadio, TweakColor, TweakToggle } = window;
  return <TweaksPanel title="Tweaks">
    <TweakSection label="Surface" />
    <TweakRadio label="View" value={t.surface} options={["coach", "client"]} onChange={(v) => setTweak("surface", v)} />
    <TweakSection label="Accent" />
    <TweakColor label="Accent" value={t.accent} options={Object.keys(ACCENTS)} onChange={(v) => setTweak("accent", v)} />
    <TweakSection label="Layout" />
    <TweakRadio label="Density" value={t.density} options={["compact", "regular", "comfy"]} onChange={(v) => setTweak("density", v)} />
  </TweaksPanel>;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
