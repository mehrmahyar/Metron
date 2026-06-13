"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, IconPill, SectionLabel, TopHeader } from "@/components/ui";
import { IcCalendar, IcCheck, IcX } from "@/lib/icons";

type ProgramProps = {
  id: string;
  name: string;
  weeks: number;
  disciplineId: string | null;
  disciplineLabel: string | null;
};

type RosterClient = {
  id: string;
  name: string;
  disciplineId: string;
  programName: string;
  squatE1RM: number;
  benchE1RM: number;
  deadliftE1RM: number;
};

const loadOptions = [
  { id: "current", t: "Use current e1RMs", s: "Pulls latest from each client's logs" },
  { id: "test", t: "Schedule a lift test", s: "Adds test day before block starts" },
  { id: "manual", t: "Set manually per client", s: "Override starting weights" }
] as const;

const dayLetters = ["M", "T", "W", "T", "F", "S", "S"];

export function AssignView({ program, roster }: { program: ProgramProps; roster: RosterClient[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [trainingDays, setTrainingDays] = useState<Set<number>>(new Set([0, 2, 4]));
  const [loadRef, setLoadRef] = useState<string>("current");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function toggleClient(id: string) {
    setSelected((curr) => {
      const next = new Set(curr);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleDay(i: number) {
    setTrainingDays((curr) => {
      const next = new Set(curr);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  async function submit() {
    if (selected.size === 0) {
      setError("Pick at least one client.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/programs/${program.id}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientIds: Array.from(selected),
          trainingDays: Array.from(trainingDays),
          loadRef
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not assign program.");
        return;
      }
      setDone(true);
      setTimeout(() => {
        router.push(`/coach/programs/${program.id}`);
        router.refresh();
      }, 1200);
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <>
        <TopHeader title="Assigned" sub={`${selected.size} client${selected.size === 1 ? "" : "s"} now on this program.`} />
        <div style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 99,
            background: "color-mix(in srgb, var(--status-good) 18%, transparent)",
            color: "var(--status-good)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <IcCheck size={28} />
          </div>
          <div style={{ fontSize: 13, color: "var(--fg-secondary)" }}>Returning to program…</div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopHeader
        crumbs={
          <>
            <Link href={`/coach/programs/${program.id}`} style={{ color: "inherit", textDecoration: "none" }}>
              {program.name}
            </Link>
            {" / Assign"}
          </>
        }
        right={
          <IconPill href={`/coach/programs/${program.id}`}>
            <IcX size={18} />
          </IconPill>
        }
      />

      <div style={{ padding: "0 20px 14px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
          Assign {program.name}
        </div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 4 }}>
          {program.weeks} weeks{program.disciplineLabel ? ` · ${program.disciplineLabel}` : ""}
        </div>
      </div>

      <SectionLabel>Select clients · {selected.size} picked</SectionLabel>
      <div style={{ padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 6 }}>
        {roster.length === 0 ? (
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", textAlign: "center", padding: 16 }}>
            No matching clients. Add a client first or change the program&apos;s discipline.
          </div>
        ) : (
          roster.map((c) => {
            const active = selected.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleClient(c.id)}
                style={{
                  all: "unset",
                  background: "var(--bg-surface)",
                  border: active ? "1.5px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
                  borderRadius: 10,
                  padding: "10px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer"
                }}
              >
                <Avatar name={c.name} size={32} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                  <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                    {c.disciplineId}{c.programName ? ` · current: ${c.programName}` : " · no program"}
                  </div>
                </div>
                <div style={{
                  width: 22, height: 22, borderRadius: 99,
                  background: active ? "var(--accent-primary)" : "transparent",
                  border: active ? "none" : "1.5px solid var(--border-default)",
                  color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}>
                  {active && <IcCheck size={12} />}
                </div>
              </button>
            );
          })
        )}
      </div>

      <SectionLabel>Schedule</SectionLabel>
      <div style={{ padding: "0 16px 14px" }}>
        <div className="card" style={{ padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>Starts</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>
                {nextMondayLabel()}
              </div>
            </div>
            <IconPill><IcCalendar size={16} /></IconPill>
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginBottom: 8, textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>
            Training days · {trainingDays.size} / week
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {dayLetters.map((d, i) => {
              const on = trainingDays.has(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleDay(i)}
                  style={{
                    all: "unset",
                    flex: 1, aspectRatio: 1, borderRadius: 8,
                    background: on ? "var(--accent-primary)" : "var(--bg-inset)",
                    color: on ? "white" : "var(--fg-tertiary)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 600, cursor: "pointer"
                  }}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <SectionLabel>Load reference</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {loadOptions.map((o) => {
          const on = loadRef === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => setLoadRef(o.id)}
              style={{
                all: "unset",
                background: "var(--bg-surface)",
                border: on ? "1.5px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
                borderRadius: 10, padding: 12,
                display: "flex", alignItems: "center", gap: 10, cursor: "pointer"
              }}
            >
              <div style={{
                width: 18, height: 18, borderRadius: 99,
                border: `1.5px solid ${on ? "var(--accent-primary)" : "var(--border-default)"}`,
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                {on && <div style={{ width: 8, height: 8, borderRadius: 99, background: "var(--accent-primary)" }} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{o.t}</div>
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 1 }}>{o.s}</div>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div style={{ padding: "0 16px 14px" }}>
          <div role="alert" style={{
            padding: "10px 12px",
            borderRadius: 10,
            background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
            color: "var(--status-risk)",
            fontSize: 12
          }}>{error}</div>
        </div>
      )}

      <div style={{ padding: "0 16px 16px", display: "flex", gap: 8 }}>
        <Link
          href={`/coach/programs/${program.id}`}
          className="btn btn-secondary"
          style={{ flex: 1, textDecoration: "none", justifyContent: "center" }}
        >
          Back
        </Link>
        <button
          type="button"
          onClick={submit}
          disabled={submitting || selected.size === 0}
          className="btn btn-primary"
          style={{ flex: 1.5, opacity: submitting || selected.size === 0 ? 0.6 : 1 }}
        >
          {submitting ? "Assigning…" : `Assign to ${selected.size || "0"}`}
        </button>
      </div>

      <div style={{ height: 80 }} />
    </>
  );
}

function nextMondayLabel(): string {
  const d = new Date();
  const diff = (8 - d.getDay()) % 7 || 7;
  const next = new Date(d.getTime() + diff * 24 * 60 * 60 * 1000);
  return `${next.toLocaleDateString(undefined, { weekday: "short" })} · ${next.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}
