"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, IconPill } from "@/components/ui";
import { IcCheck, IcChevL, IcPlus, IcCopy } from "@/lib/icons";

type Step = 0 | 1 | 2;

type StarterTemplate = { id: string; name: string; weeks: number; sessions: number; disciplineId: string | null };

const STARTERS: StarterTemplate[] = [
  { id: "starter-novice-5x5", name: "Novice 5×5 Linear", weeks: 8, sessions: 24, disciplineId: "strength" },
  { id: "starter-ppl", name: "Push / Pull / Legs Hypertrophy", weeks: 12, sessions: 72, disciplineId: "strength" },
  { id: "starter-upper-lower", name: "Upper / Lower Split", weeks: 8, sessions: 32, disciplineId: "strength" },
  { id: "starter-base-running", name: "Running base — 5k/10k", weeks: 8, sessions: 32, disciplineId: "running" },
  { id: "starter-cycling-base", name: "Cycling base — FTP build", weeks: 12, sessions: 48, disciplineId: "cycling" },
  { id: "starter-general", name: "Foundation — General fitness", weeks: 6, sessions: 18, disciplineId: "general" }
];

const DISCIPLINE_OPTIONS = [
  { id: "strength", label: "Strength" },
  { id: "running", label: "Running" },
  { id: "cycling", label: "Cycling" },
  { id: "hyrox", label: "HYROX" },
  { id: "functional", label: "Functional" },
  { id: "team", label: "Team" },
  { id: "general", label: "General" }
];

type ClientDraft = { name: string; email: string; disciplineId: string };

export default function CoachOnboarding() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [bio, setBio] = useState("");
  const [niches, setNiches] = useState<string[]>(["strength"]);
  const [picked, setPicked] = useState<string | null>("starter-novice-5x5");
  const [clients, setClients] = useState<ClientDraft[]>([
    { name: "", email: "", disciplineId: "strength" }
  ]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, startSubmit] = useTransition();
  const [invites, setInvites] = useState<Array<{ name: string; link: string }> | null>(null);

  function toggleNiche(id: string) {
    setNiches((curr) =>
      curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]
    );
  }

  function updateClient(i: number, patch: Partial<ClientDraft>) {
    setClients((curr) => curr.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  }

  async function finish() {
    setError(null);
    startSubmit(async () => {
      try {
        const validClients = clients.filter((c) => c.name.trim().length > 0);
        const res = await fetch("/api/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            businessName: businessName.trim(),
            bio: bio.trim(),
            niches,
            starterId: picked,
            clients: validClients
          })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not save onboarding.");
          return;
        }
        if (Array.isArray(data.invites) && data.invites.length > 0) {
          setInvites(data.invites);
          // Stay on screen so the coach can copy the links; finish via "Done"
        } else {
          router.push("/coach");
          router.refresh();
        }
      } catch {
        setError("Network error.");
      }
    });
  }

  if (invites) {
    return (
      <main style={{ minHeight: "100dvh", background: "var(--bg-base)", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>
            Share these invite links
          </h1>
          <p style={{ fontSize: 13, color: "var(--fg-secondary)", margin: 0 }}>
            Each link is good for 7 days. The client will set their own password when they accept.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {invites.map((inv) => (
              <InviteRow key={inv.link} name={inv.name} link={inv.link} />
            ))}
          </div>
          <Link
            href="/coach"
            className="btn btn-primary"
            style={{ padding: 14, textDecoration: "none", justifyContent: "center", marginTop: 10 }}
          >
            Done → Open Metron
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100dvh", background: "var(--bg-base)", display: "flex", flexDirection: "column", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 460, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {step > 0 ? (
            <button
              onClick={() => setStep((step - 1) as Step)}
              aria-label="Back"
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
            >
              <IconPill><IcChevL size={18} /></IconPill>
            </button>
          ) : (
            <Link href="/sign-in" style={{ fontSize: 12, color: "var(--fg-tertiary)", textDecoration: "none" }}>
              ← Sign out
            </Link>
          )}
          <div style={{ fontSize: 11, color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: "0.16em", fontWeight: 500 }}>
            Step {step + 1} of 3
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 99,
                background: i <= step ? "var(--accent-primary)" : "var(--bg-inset)"
              }}
            />
          ))}
        </div>

        {step === 0 && (
          <Section title="Your coach profile" sub="What clients see in their inbox.">
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar name={name || "?"} size={64} color="#5B5BB3" />
                <div style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>
                  Avatar uploads coming soon. We use your initials for now.
                </div>
              </div>
              <Field label="Display name">
                <input value={name} onChange={(e) => setName(e.target.value)} style={inputStyle()} placeholder="Your name" />
              </Field>
              <Field label="Business name (optional)">
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} style={inputStyle()} placeholder="e.g. North Bay S&C" />
              </Field>
              <Field label="Short bio">
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} style={{ ...inputStyle(), resize: "none" }} placeholder="Strength coach. 8 years. Squat 200, bench 140." />
              </Field>
              <Field label="What disciplines do you coach? (pick any)">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {DISCIPLINE_OPTIONS.map((d) => {
                    const active = niches.includes(d.id);
                    return (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => toggleNiche(d.id)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 99,
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: "pointer",
                          border: active ? "1px solid var(--accent-primary)" : "1px solid var(--border-default)",
                          background: active ? "color-mix(in srgb, var(--accent-primary) 14%, transparent)" : "var(--bg-surface)",
                          color: active ? "var(--accent-primary)" : "var(--fg-secondary)"
                        }}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </Field>
            </div>
          </Section>
        )}

        {step === 1 && (
          <Section title="Add your first clients" sub="Each one gets an invite link you can copy and share. Skip to do this later.">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {clients.map((c, i) => (
                <div key={i} className="card" style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14 }}>
                  <Field label={`Client ${i + 1} · name`}>
                    <input
                      value={c.name}
                      onChange={(e) => updateClient(i, { name: e.target.value })}
                      placeholder="Full name"
                      style={inputStyle()}
                    />
                  </Field>
                  <Field label="Email (optional)">
                    <input
                      value={c.email}
                      onChange={(e) => updateClient(i, { email: e.target.value })}
                      placeholder="client@example.com"
                      type="email"
                      style={inputStyle()}
                    />
                  </Field>
                  <Field label="Discipline">
                    <select
                      value={c.disciplineId}
                      onChange={(e) => updateClient(i, { disciplineId: e.target.value })}
                      style={inputStyle()}
                    >
                      {DISCIPLINE_OPTIONS.map((d) => (
                        <option key={d.id} value={d.id}>{d.label}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setClients([...clients, { name: "", email: "", disciplineId: niches[0] || "strength" }])}
                style={{
                  padding: 12,
                  borderRadius: 10,
                  background: "var(--bg-inset)",
                  border: "1.5px dashed var(--border-default)",
                  color: "var(--fg-secondary)",
                  fontSize: 13,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  cursor: "pointer"
                }}
              >
                <IcPlus size={14} /> Add another
              </button>
            </div>
          </Section>
        )}

        {step === 2 && (
          <Section title="Pick a starter program" sub="Use a built-in template now. Edit or build new ones later.">
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {STARTERS.map((t) => {
                const active = picked === t.id;
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setPicked(active ? null : t.id)}
                    style={{
                      background: "var(--bg-surface)",
                      border: active ? "1.5px solid var(--accent-primary)" : "1px solid var(--border-subtle)",
                      borderRadius: 12,
                      padding: 14,
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 99,
                        border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-default)"}`,
                        background: active ? "var(--accent-primary)" : "transparent",
                        color: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0
                      }}
                    >
                      {active && <IcCheck size={12} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
                      <div className="tab-num" style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                        {t.weeks} weeks · {t.sessions} sessions{t.disciplineId ? ` · ${t.disciplineId}` : ""}
                      </div>
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setPicked(null)}
                style={{
                  padding: 10,
                  borderRadius: 10,
                  background: "transparent",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--fg-tertiary)",
                  fontSize: 12,
                  cursor: "pointer"
                }}
              >
                Skip — I&apos;ll create my own programs
              </button>
            </div>
          </Section>
        )}

        {error && (
          <div
            role="alert"
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              background: "color-mix(in srgb, var(--status-risk) 14%, transparent)",
              color: "var(--status-risk)",
              fontSize: 12
            }}
          >
            {error}
          </div>
        )}

        <div style={{ marginTop: "auto", display: "flex", gap: 8 }}>
          {step > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1, padding: 14 }}
              onClick={() => setStep((step - 1) as Step)}
            >
              Back
            </button>
          )}
          {step < 2 ? (
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 2, padding: 14, justifyContent: "center" }}
              onClick={() => {
                if (step === 0 && !name.trim()) {
                  setError("Please add a display name.");
                  return;
                }
                setError(null);
                setStep((step + 1) as Step);
              }}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              className="btn btn-primary"
              style={{ flex: 2, padding: 14, justifyContent: "center", opacity: submitting ? 0.7 : 1 }}
              onClick={finish}
            >
              {submitting ? "Setting up…" : "Finish setup → Open Metron"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function InviteRow({ name, link }: { name: string; link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8, padding: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{name}</div>
      <div style={{ display: "flex", gap: 6 }}>
        <input
          readOnly
          value={link}
          style={{
            ...inputStyle(),
            fontSize: 11,
            color: "var(--fg-secondary)"
          }}
          onFocus={(e) => e.currentTarget.select()}
        />
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "8px 12px", fontSize: 12, gap: 4 }}
          onClick={() => {
            navigator.clipboard.writeText(link);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          <IcCopy size={12} /> {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>{title}</h1>
        <p style={{ fontSize: 13, color: "var(--fg-secondary)", margin: "4px 0 0" }}>{sub}</p>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 11, fontWeight: 500, color: "var(--fg-secondary)", textTransform: "none", letterSpacing: 0, }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    padding: "10px 12px",
    background: "var(--bg-inset)",
    border: "1px solid transparent",
    borderRadius: 10,
    fontSize: 14,
    color: "var(--fg-primary)",
    outline: "none",
    fontFamily: "inherit",
    width: "100%"
  };
}
