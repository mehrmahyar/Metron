import { IconPill, SectionLabel, TopHeader } from "@/components/ui";
import { IcArchive, IcDownload, IcFileText } from "@/lib/icons";

const exports = [
  { name: "Sarah Jones — Week 4 progress", type: "PDF", size: "1.2 MB", date: "Today · 09:14", path: "sarah-jones-w4.pdf" },
  { name: "Roster report — May 12-18", type: "PDF", size: "2.4 MB", date: "Today · 08:30", path: "roster-may-12-18.pdf" },
  { name: "All check-ins CSV — Q2", type: "CSV", size: "84 KB", date: "Yesterday", path: "checkins-q2.csv" },
  { name: "Marcus Lee — 8w block summary", type: "PDF", size: "1.1 MB", date: "May 16", path: "marcus-lee-block.pdf" },
  { name: "Roster export — all clients", type: "CSV", size: "32 KB", date: "May 12", path: "roster.csv" },
  { name: "Tom Reilly — Week 4 progress", type: "PDF", size: "1.1 MB", date: "May 10", path: "tom-reilly-w4.pdf" }
];

export default function ExportsPage() {
  return (
    <>
      <TopHeader
        back
        backHref="/coach/reports"
        crumbs={<>Reports / Exports</>}
        title="Exports"
        sub={`${exports.length} files · all dates`}
        right={<IconPill><IcArchive size={16} /></IconPill>}
      />

      <SectionLabel>Recent</SectionLabel>
      <div style={{ padding: "0 16px 20px" }}>
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {exports.map((ex, i, arr) => (
            <div
              key={ex.path}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                borderBottom: i < arr.length - 1 ? "1px solid var(--border-subtle)" : "none"
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: "var(--bg-inset)",
                  color: "var(--fg-secondary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <IcFileText size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{ex.name}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                  {ex.type} · {ex.size} · {ex.date}
                </div>
              </div>
              <button
                aria-label="Download"
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 99,
                  background: "var(--bg-inset)",
                  color: "var(--fg-primary)",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <IcDownload size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 16px 20px" }}>
        <button className="btn btn-secondary" style={{ width: "100%", padding: 14 }}>Generate new export</button>
      </div>
    </>
  );
}
