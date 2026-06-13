import Link from "next/link";
import { TopHeader } from "@/components/ui";
import { IcChevR } from "@/lib/icons";

const past = [
  { date: "Sat May 16", name: "Squat day", duration: "57 min", volume: "8,420 kg", note: "Felt good — 3RM PR" },
  { date: "Thu May 14", name: "Upper", duration: "48 min", volume: "5,180 kg", note: "Easy session, RPE 6" },
  { date: "Tue May 12", name: "Squat day", duration: "62 min", volume: "8,140 kg", note: "Squat sets felt heavy" },
  { date: "Sat May 9", name: "Squat day", duration: "55 min", volume: "8,000 kg", note: "" },
  { date: "Thu May 7", name: "Upper", duration: "50 min", volume: "5,020 kg", note: "" },
  { date: "Tue May 5", name: "Squat day", duration: "58 min", volume: "7,820 kg", note: "" },
  { date: "Sat May 2", name: "Squat day", duration: "60 min", volume: "7,600 kg", note: "Heavy day" }
];

export default function WorkoutHistory() {
  return (
    <>
      <TopHeader back backHref="/c/workout" title="Workout history" sub={`${past.length} sessions · last 30 days`} />

      <div style={{ padding: "0 16px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {past.map((s, i) => (
          <Link
            key={i}
            href="/c/workout"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44 }}>
                <div style={{ fontSize: 10, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: 0, }}>
                  {s.date.split(" ")[0]} {s.date.split(" ")[1]}
                </div>
                <div className="tab-num" style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>{s.date.split(" ")[2]}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                  {s.duration} · {s.volume}
                </div>
                {s.note && <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4, fontStyle: "italic" }}>&ldquo;{s.note}&rdquo;</div>}
              </div>
              <IcChevR size={16} style={{ color: "var(--fg-tertiary)" }} />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
