import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const session = await getSession();
  if (session) {
    if (session.role === "COACH") redirect("/coach");
    if (session.role === "CLIENT") redirect("/c");
  }

  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-base)"
      }}
    >
      {/* Top bar */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 24px",
          maxWidth: 1200,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box"
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "var(--fg-primary)"
          }}
        >
          Metron
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link
            href="/sign-in"
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 500,
              color: "var(--fg-secondary)",
              textDecoration: "none"
            }}
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              color: "#fff",
              background: "var(--accent-primary)",
              textDecoration: "none"
            }}
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 640,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 20
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.16em",
              textTransform: "none",
              color: "var(--fg-tertiary)"
            }}
          >
            Metron · Coaching OS
          </div>
          <h1
            style={{
              fontSize: "clamp(34px, 5vw, 56px)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              margin: 0,
              color: "var(--fg-primary)"
            }}
          >
            The operating system for modern coaches.
          </h1>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.5,
              color: "var(--fg-secondary)",
              maxWidth: 520,
              margin: "0 auto"
            }}
          >
            A priority queue every morning, evidence behind every decision,
            a calm client portal underneath. Strength · Running · Cycling ·
            HYROX · Functional · Team sports · General fitness.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              flexWrap: "wrap",
              marginTop: 8
            }}
          >
            <Link
              href="/sign-up"
              style={{
                padding: "14px 24px",
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 600,
                color: "#fff",
                background: "var(--accent-primary)",
                textDecoration: "none"
              }}
            >
              Create coach account
            </Link>
            <Link
              href="/sign-in"
              style={{
                padding: "14px 24px",
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 500,
                color: "var(--fg-primary)",
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                textDecoration: "none"
              }}
            >
              Sign in
            </Link>
          </div>
          <div
            style={{
              fontSize: 12,
              color: "var(--fg-tertiary)",
              marginTop: 8
            }}
          >
            Try the demo · alex@metron.app · demo1234
          </div>
        </div>
      </section>

      {/* Feature row */}
      <section
        style={{
          padding: "32px 24px 64px",
          maxWidth: 1200,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box"
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16
          }}
        >
          {FEATURES.map((f) => (
            <div
              key={f.title}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 14,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 6
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  letterSpacing: "0.16em",
                  textTransform: "none",
                  color: "var(--fg-tertiary)"
                }}
              >
                {f.kicker}
              </div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--fg-primary)", letterSpacing: "-0.01em" }}>
                {f.title}
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.45, color: "var(--fg-secondary)" }}>
                {f.body}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border-subtle)",
          padding: "20px 24px",
          maxWidth: 1200,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "var(--fg-tertiary)"
        }}
      >
        <div>© Metron · Coaching OS</div>
        <div>Built for strength, endurance, and everything in between.</div>
      </footer>
    </main>
  );
}

const FEATURES = [
  {
    kicker: "Decision loop",
    title: "Priority queue every morning",
    body: "Surfaces who needs attention, why, and what to do next — automatically derived from check-ins and workout logs."
  },
  {
    kicker: "Six pillars",
    title: "Discipline-aware analytics",
    body: "Performance · Load · Adaptation · Body — tuned per discipline. ACWR, PEI, e1RM, TSS, FTP, VDOT live in one model."
  },
  {
    kicker: "Client portal",
    title: "A calm experience for athletes",
    body: "Mobile-first check-ins, set-by-set workout logging, progress sparklines, direct coach inbox. No noise."
  }
];
