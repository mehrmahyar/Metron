import Link from "next/link";
import { Avatar, TopHeader } from "@/components/ui";

export default function ClientInbox() {
  return (
    <>
      <TopHeader title="Inbox" sub="Messages with Alex" />

      <div style={{ padding: "0 16px 20px" }}>
        <Link href="/c/inbox/coach" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
            <Avatar name="Alex Chen" size={44} color="#5B5BB3" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Alex Chen</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>2h</div>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>Coach</div>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--fg-secondary)",
                  marginTop: 6,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                Great work on Friday — that 180 felt clean. Let&rsquo;s take it easier today…
              </div>
            </div>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: 99,
                background: "var(--accent-primary)",
                color: "white",
                fontSize: 11,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
              className="tab-num"
            >
              2
            </span>
          </div>
        </Link>
      </div>

      <div className="section-label">Tips</div>
      <div style={{ padding: "0 16px 20px" }}>
        <div className="card">
          <div style={{ fontSize: 13, color: "var(--fg-secondary)", lineHeight: 1.55 }}>
            Need help? Tap Alex to send a quick message. Your check-in goes through here too — replies usually land within a day.
          </div>
        </div>
      </div>
    </>
  );
}
