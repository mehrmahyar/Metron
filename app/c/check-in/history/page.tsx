import { TopHeader } from "@/components/ui";

const history = [
  { week: "May 12 – May 18", avg: 3.2, pain: true, reply: "Let's deload lowers this week. Knee should settle.", date: "Sun" },
  { week: "May 5 – May 11", avg: 3.6, pain: false, reply: "Great consistency — squat looking sharp.", date: "Sun" },
  { week: "Apr 28 – May 4", avg: 3.4, pain: false, reply: "Sleep dipped — try to bank an extra hour this week.", date: "Sun" },
  { week: "Apr 21 – Apr 27", avg: 3.8, pain: false, reply: "Solid week. Keep going.", date: "Sun" }
];

export default function CheckinHistory() {
  return (
    <>
      <TopHeader back backHref="/c/check-in" title="Past check-ins" sub={`${history.length} weeks of weekly reflection`} />

      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
        {history.map((h, i) => (
          <div key={i} className="card" style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>{h.week}</div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Submitted {h.date}</div>
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 12 }}>
              <span className="tab-num mono" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
                {h.avg.toFixed(1)}
                <span style={{ fontSize: 11, color: "var(--fg-tertiary)", marginLeft: 2 }}>/ 5</span>
              </span>
              <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>wellbeing avg</span>
              {h.pain && <span className="badge warn">Pain note</span>}
            </div>
            <div
              style={{
                marginTop: 10,
                padding: "10px 12px",
                background: "var(--bg-inset)",
                borderRadius: 8,
                fontSize: 12,
                color: "var(--fg-secondary)",
                lineHeight: 1.5,
                fontStyle: "italic"
              }}
            >
              Coach reply: &ldquo;{h.reply}&rdquo;
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
