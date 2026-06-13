import { TopHeader } from "@/components/ui";

export default function IntegrationsSettingsPage() {
  return (
    <>
      <TopHeader back backHref="/coach/settings" title="Integrations" sub="" />
      <div style={{ padding: "24px 16px", position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            background: "rgba(255,255,255,0.4)",
            borderRadius: 16,
          }}
        >
          <div
            style={{
              background: "var(--bg-primary)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "16px 24px",
              textAlign: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}
          >
            <div style={{ fontSize: 20, marginBottom: 4 }}>🚧</div>
            <div style={{ fontWeight: 600, fontSize: 15, color: "var(--fg-primary)" }}>
              Under Construction
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 4 }}>
              Integrations will be available in a future release.
            </div>
          </div>
        </div>

        <div style={{ filter: "blur(3px)", pointerEvents: "none", userSelect: "none" }}>
          <div className="card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>Strava</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Auto-import runs and rides from athletes</div>
          </div>
          <div className="card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>Garmin Connect</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Heart rate, sleep, and training load sync</div>
          </div>
          <div className="card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>WHOOP</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Recovery, strain, and sleep scores</div>
          </div>
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>Apple Health</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>Steps, workouts, and health metrics</div>
          </div>
        </div>
      </div>
    </>
  );
}
