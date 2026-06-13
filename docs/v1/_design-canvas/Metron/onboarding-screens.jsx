// Metron — Onboarding & Auth surfaces
// Screens: Sign-in · Coach onboarding (3 steps) · Accept invite (client onboarding)

// ─────────────────────────────────────────────────────────────
// SCREEN — Sign in
function SignIn() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 80, display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ padding: "20px 24px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Logo />
        <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>v1.0</span>
      </div>

      <div style={{ padding: "0 24px 24px", flex: 1 }}>
        <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.1 }}>Welcome back.</div>
        <div style={{ fontSize: 14, color: "var(--fg-secondary)", marginTop: 8, lineHeight: 1.5 }}>The coach OS for serious S&C work.</div>

        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
          <SignInField label="Email" value="alex.chen@metron.app" />
          <SignInField label="Password" value="••••••••••••" hint="Use magic link instead" />
        </div>

        <button className="btn btn-primary" style={{ width: "100%", padding: 14, marginTop: 20 }}>Sign in →</button>

        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "24px 0", color: "var(--fg-tertiary)" }}>
          <div style={{ flex: 1, height: 1, background: "var(--border-subtle)" }} />
          <span style={{ fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase" }}>or</span>
          <div style={{ flex: 1, height: 1, background: "var(--border-subtle)" }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SsoBtn label="Continue with Google" letter="G" />
          <SsoBtn label="Continue with Apple" letter="" appleLogo />
          <SsoBtn label="Email me a magic link" letter="" magic />
        </div>
      </div>

      <div style={{ padding: 24, textAlign: "center" }}>
        <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>New here? </span>
        <span style={{ fontSize: 12, color: "var(--accent-primary)", fontWeight: 500 }}>Start a free trial</span>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--fg-primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-primary)" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M3 18V6l4 6 5-8 5 8 4-6v12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>Metron</span>
    </div>
  );
}

function SignInField({ label, value, hint }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 500, color: "var(--fg-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{label}</div>
      <div style={{
        padding: "12px 14px",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: 10,
        fontSize: 15, fontWeight: 500,
      }}>{value}</div>
      {hint && <div style={{ fontSize: 11, color: "var(--accent-primary)", marginTop: 6, fontWeight: 500 }}>{hint}</div>}
    </div>
  );
}

function SsoBtn({ label, letter, appleLogo, magic }) {
  return (
    <button style={{
      width: "100%", padding: 12, borderRadius: 10,
      background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
      display: "flex", alignItems: "center", gap: 10, justifyContent: "center",
      fontFamily: "inherit", fontSize: 14, fontWeight: 500, color: "var(--fg-primary)",
    }}>
      {appleLogo ? <span style={{ fontSize: 18 }}>􀣺</span> : magic ? <window.IcSend size={16} /> : (
        <span style={{ width: 20, height: 20, borderRadius: 99, background: "var(--bg-inset)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{letter}</span>
      )}
      {label}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Coach Onboarding (Welcome + first client invite)
function CoachOnboarding() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 60 }}>
      {/* Progress steps */}
      <div style={{ padding: "0 20px 18px", display: "flex", alignItems: "center", gap: 8 }}>
        <Logo />
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>Setup · 2 of 4</span>
      </div>
      <div style={{ padding: "0 20px 24px", display: "flex", gap: 4 }}>
        {[1, 1, 0, 0].map((d, i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: d ? "var(--accent-primary)" : "var(--bg-inset)" }} />
        ))}
      </div>

      <div style={{ padding: "0 24px 20px" }}>
        <div style={{ fontSize: 12, color: "var(--accent-primary)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Step 2 · Roster</div>
        <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 6, lineHeight: 1.15 }}>Add your first<br />three clients.</div>
        <div style={{ fontSize: 13, color: "var(--fg-secondary)", marginTop: 10, lineHeight: 1.55 }}>
          Three is enough to feel the workflow. Skip if you'd rather poke around first — you can invite from the Clients tab anytime.
        </div>
      </div>

      {/* Client invite rows */}
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { name: "Sarah Jones", email: "sarah@email.com", done: true },
          { name: "Marcus Lee", email: "marcus@email.com", done: true },
          { name: "Anna Bergstrom", email: "anna@example.com", done: false },
        ].map((c, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)",
            border: c.done ? "1px solid var(--status-good-subtle)" : "1px solid var(--border-subtle)",
            borderRadius: 12, padding: "12px 14px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 99,
              background: c.done ? "var(--status-good)" : "var(--bg-inset)",
              color: c.done ? "white" : "var(--fg-tertiary)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {c.done ? <window.IcCheck size={16} /> : <span style={{ fontSize: 13, fontWeight: 600 }}>{i + 1}</span>}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{c.name}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }} className="tab-num">{c.email}</div>
            </div>
            {c.done && <span className="badge good">Sent</span>}
          </div>
        ))}

        <button style={{
          padding: 12, borderRadius: 12,
          background: "var(--bg-inset)", border: "1.5px dashed var(--border-default)",
          color: "var(--fg-secondary)", fontSize: 13, fontWeight: 500,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <window.IcPlus size={14} /> Add another (optional)
        </button>
      </div>

      {/* Stats preview */}
      <window.SectionLabel>What happens next</window.SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { I: window.IcSend, t: "Email invites go out", s: "Personalized link · expires in 7d" },
          { I: window.IcUser, t: "Clients accept + onboard", s: "Sets name, height, units · under 60s" },
          { I: window.IcClipboard, t: "Their first check-in arrives", s: "Triggers your priority queue" },
        ].map((row, i) => (
          <div key={i} style={{
            background: "var(--bg-surface)", border: "1px solid var(--border-subtle)",
            borderRadius: 10, padding: "10px 12px",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(42,111,107,0.08)", color: "var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <row.I size={14} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{row.t}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{row.s}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding: "0 16px 24px", display: "flex", gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }}>Skip for now</button>
        <button className="btn btn-primary" style={{ flex: 1.5 }}>Send 3 invites → Programs</button>
      </div>

      <div style={{ height: 60 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SCREEN — Accept Invite (Client onboarding · welcome from coach)
function AcceptInvite() {
  return (
    <div className="screen metron-app" style={{ paddingTop: 50, display: "flex", flexDirection: "column", minHeight: "100%" }}>
      {/* Hero photo placeholder */}
      <div style={{
        height: 240,
        background: "linear-gradient(135deg, #2A6F6B 0%, #1B4B49 100%)",
        position: "relative",
        overflow: "hidden",
        marginTop: -50,
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.18) 0%, transparent 50%)",
        }} />
        <div style={{ position: "absolute", top: 70, left: 24, color: "white" }}>
          <div style={{ fontSize: 11, opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500 }}>Welcome to Metron</div>
          <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.025em", marginTop: 4, lineHeight: 1.1 }}>Hi Anna,<br />ready to train?</div>
        </div>
      </div>

      {/* Coach card */}
      <div style={{ padding: "20px 16px 16px", marginTop: -32, position: "relative" }}>
        <div style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16, padding: 16,
          display: "flex", alignItems: "center", gap: 14,
          boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
        }}>
          <window.Avatar name="Alex Chen" size={56} color="#5B5BB3" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>Your coach</div>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 2 }}>Alex Chen</div>
            <div style={{ fontSize: 11, color: "var(--fg-secondary)" }}>S&C · powerlifting · 8 yrs coaching</div>
          </div>
        </div>
      </div>

      {/* Coach message */}
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{
          padding: 14, background: "var(--bg-inset)",
          borderRadius: 12, fontSize: 13, color: "var(--fg-primary)",
          lineHeight: 1.55, fontStyle: "italic",
        }}>
          "Welcome Anna — excited to work together. Your first session is Friday at 7am at gym A. Take a minute to set up the app so I can build your program around your goals."
        </div>
      </div>

      {/* Quick setup steps */}
      <window.SectionLabel>Quick setup · 60 seconds</window.SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 6 }}>
        {[
          { I: window.IcUser, t: "Confirm your name + height", s: "Anna Bergstrom · 168 cm", done: true },
          { I: window.IcTarget, t: "What's your primary goal?", s: "Get stronger · feel good · perform" },
          { I: window.IcBell, t: "Notification preferences", s: "Workouts, messages, check-in reminders" },
        ].map((r, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 14px",
            background: "var(--bg-surface)",
            border: r.done ? "1px solid var(--status-good-subtle)" : "1px solid var(--border-subtle)",
            borderRadius: 12,
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 99,
              background: r.done ? "var(--status-good)" : "var(--bg-inset)",
              color: r.done ? "white" : "var(--fg-primary)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {r.done ? <window.IcCheck size={14} /> : <r.I size={14} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{r.t}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{r.s}</div>
            </div>
            <window.IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={{ padding: "0 16px 16px", marginTop: "auto" }}>
        <button className="btn btn-primary" style={{ width: "100%", padding: 14, fontSize: 15 }}>Start setup →</button>
        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textAlign: "center", marginTop: 10, lineHeight: 1.5 }}>
          By continuing you agree to Metron's terms and privacy policy. Your coach can see your training data — nothing else.
        </div>
      </div>

      <div style={{ height: 60 }} />
    </div>
  );
}

Object.assign(window, {
  SignIn, CoachOnboarding, AcceptInvite,
});
