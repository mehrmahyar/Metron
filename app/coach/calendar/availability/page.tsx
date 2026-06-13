"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { IcPlus, IcX } from "@/lib/icons";

type Block = { start: string; end: string };
type DayConfig = { enabled: boolean; blocks: Block[] };

const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const emptyConfig: DayConfig[] = Array.from({ length: 7 }, () => ({
  enabled: false,
  blocks: []
}));

function minsToHHMM(m: number) {
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}
function hhmmToMins(s: string): number {
  const [h, m] = s.split(":").map((p) => Number(p));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export default function AvailabilityPage() {
  const router = useRouter();
  const [config, setConfig] = useState<DayConfig[]>(emptyConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const res = await fetch("/api/calendar/availability", { cache: "no-store" });
        if (!res.ok) throw new Error("load failed");
        const rows: Array<{ weekday: number; start: number; end: number }> = await res.json();
        if (cancel) return;
        const next: DayConfig[] = Array.from({ length: 7 }, () => ({
          enabled: false,
          blocks: [] as Block[]
        }));
        for (const r of rows) {
          if (r.weekday < 0 || r.weekday > 6) continue;
          next[r.weekday].enabled = true;
          next[r.weekday].blocks.push({ start: minsToHHMM(r.start), end: minsToHHMM(r.end) });
        }
        setConfig(next);
      } catch (e) {
        setErr("Could not load availability");
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, []);

  const toggleDay = (i: number) => {
    setConfig((c) =>
      c.map((d, idx) =>
        idx === i
          ? {
              ...d,
              enabled: !d.enabled,
              blocks:
                !d.enabled && d.blocks.length === 0
                  ? [{ start: "09:00", end: "17:00" }]
                  : d.blocks
            }
          : d
      )
    );
  };

  const updateBlock = (di: number, bi: number, field: "start" | "end", v: string) => {
    setConfig((c) =>
      c.map((d, idx) =>
        idx === di
          ? { ...d, blocks: d.blocks.map((b, j) => (j === bi ? { ...b, [field]: v } : b)) }
          : d
      )
    );
  };

  const addBlock = (di: number) => {
    setConfig((c) =>
      c.map((d, idx) =>
        idx === di ? { ...d, blocks: [...d.blocks, { start: "09:00", end: "12:00" }] } : d
      )
    );
  };

  const removeBlock = (di: number, bi: number) => {
    setConfig((c) =>
      c.map((d, idx) =>
        idx === di ? { ...d, blocks: d.blocks.filter((_, j) => j !== bi) } : d
      )
    );
  };

  const onSave = async () => {
    setSaving(true);
    setErr(null);
    try {
      const payload: Array<{ weekday: number; start: number; end: number }> = [];
      config.forEach((d, i) => {
        if (!d.enabled) return;
        for (const b of d.blocks) {
          const s = hhmmToMins(b.start);
          const e = hhmmToMins(b.end);
          if (e > s) payload.push({ weekday: i, start: s, end: e });
        }
      });
      const res = await fetch("/api/calendar/availability", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ blocks: payload })
      });
      if (!res.ok) throw new Error("save failed");
      router.push("/coach/calendar/services");
      router.refresh();
    } catch (e) {
      setErr("Could not save");
      setSaving(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    padding: "6px 8px",
    borderRadius: 6,
    border: "1px solid var(--border-subtle)",
    background: "var(--bg-surface)",
    fontFamily: "var(--font-mono)",
    fontSize: 12,
    color: "var(--fg-primary)",
    width: 80,
    outline: "none"
  };

  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar/services"
        title="Availability"
        sub="Bookable hours"
      />

      {loading ? (
        <div style={{ padding: 32, textAlign: "center", color: "var(--fg-tertiary)", fontSize: 13 }}>
          Loading…
        </div>
      ) : (
        <>
          <div
            style={{
              padding: "0 16px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 10
            }}
          >
            {config.map((day, di) => (
              <div
                key={di}
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 12,
                  padding: 14,
                  opacity: day.enabled ? 1 : 0.6
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: day.enabled && day.blocks.length > 0 ? 10 : 0
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => toggleDay(di)}
                      aria-pressed={day.enabled}
                      style={{
                        width: 36,
                        height: 22,
                        borderRadius: 99,
                        background: day.enabled ? "var(--accent-primary)" : "var(--bg-inset)",
                        border: "1px solid var(--border-subtle)",
                        position: "relative",
                        padding: 0,
                        cursor: "pointer"
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          top: 2,
                          left: day.enabled ? 16 : 2,
                          width: 16,
                          height: 16,
                          borderRadius: 99,
                          background: "white",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
                          transition: "left 120ms"
                        }}
                      />
                    </button>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{dayLabels[di]}</div>
                  </div>
                  {day.enabled && (
                    <button
                      type="button"
                      onClick={() => addBlock(di)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "4px 8px",
                        borderRadius: 6,
                        background: "var(--bg-inset)",
                        border: "none",
                        fontSize: 11,
                        color: "var(--fg-secondary)",
                        fontFamily: "inherit",
                        cursor: "pointer"
                      }}
                    >
                      <IcPlus size={12} /> Add
                    </button>
                  )}
                </div>
                {day.enabled &&
                  day.blocks.map((b, bi) => (
                    <div
                      key={bi}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginTop: bi === 0 ? 0 : 8
                      }}
                    >
                      <input
                        style={inputStyle}
                        value={b.start}
                        onChange={(e) => updateBlock(di, bi, "start", e.target.value)}
                      />
                      <span style={{ color: "var(--fg-tertiary)" }}>—</span>
                      <input
                        style={inputStyle}
                        value={b.end}
                        onChange={(e) => updateBlock(di, bi, "end", e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => removeBlock(di, bi)}
                        aria-label="Remove block"
                        style={{
                          marginLeft: "auto",
                          width: 24,
                          height: 24,
                          borderRadius: 6,
                          background: "var(--bg-inset)",
                          border: "none",
                          color: "var(--fg-tertiary)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer"
                        }}
                      >
                        <IcX size={12} />
                      </button>
                    </div>
                  ))}
                {day.enabled && day.blocks.length === 0 && (
                  <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 8 }}>
                    No blocks yet
                  </div>
                )}
              </div>
            ))}
          </div>

          {err && (
            <div
              style={{
                padding: "0 16px 12px",
                fontSize: 12,
                color: "var(--status-risk, #b03a3a)"
              }}
            >
              {err}
            </div>
          )}

          <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => router.push("/coach/calendar/services")}
              style={{
                flex: 1,
                padding: "12px 14px",
                borderRadius: 10,
                background: "var(--bg-inset)",
                border: "none",
                color: "var(--fg-primary)",
                fontFamily: "inherit",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              style={{
                flex: 1.4,
                padding: "12px 14px",
                borderRadius: 10,
                background: "var(--fg-primary)",
                border: "none",
                color: "white",
                fontFamily: "inherit",
                fontSize: 14,
                fontWeight: 500,
                cursor: saving ? "wait" : "pointer",
                opacity: saving ? 0.7 : 1
              }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </>
      )}

      <div style={{ height: 80 }} />
    </>
  );
}
