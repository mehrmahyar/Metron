"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SectionLabel, TopHeader } from "@/components/ui";
import { IcCheck, IcChevR, IcMail, IcSend } from "@/lib/icons";
import type { Discipline, Program } from "@/lib/types";

export function InviteForm({
  disciplines,
  programs
}: {
  disciplines: Discipline[];
  programs: Program[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState("");
  const [disciplineId, setDisciplineId] = useState<string>(
    disciplines.find((d) => d.id === "strength")?.id ?? disciplines[0]?.id ?? ""
  );
  const [programId, setProgramId] = useState<string>("");
  const [note, setNote] = useState(
    "Looking forward to working with you. Tap the link to set up your account."
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [createdClientId, setCreatedClientId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const discipline = disciplines.find((d) => d.id === disciplineId);

  // Suggested programs: discipline-matched first, then generic (null discipline)
  const suggestedPrograms = useMemo(() => {
    return programs.filter(
      (p) => !p.disciplineId || p.disciplineId === disciplineId
    );
  }, [programs, disciplineId]);
  const program = suggestedPrograms.find((p) => p.id === programId);

  const canSend = name.trim().length > 1 && !!disciplineId;

  async function handleSend() {
    if (!canSend || saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          goal: goal.trim() || undefined,
          disciplineId,
          programId: programId || undefined
        })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? `Save failed (${res.status})`);
      }
      const created = await res.json();
      setSent(true);
      setCreatedClientId(created.id);
      setInviteLink(created.inviteLink ?? null);
      // Stay on screen so the coach can copy the invite link
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not invite client");
      setSaving(false);
    }
  }

  if (sent && inviteLink && createdClientId) {
    return (
      <>
        <TopHeader
          back
          backHref="/coach/clients"
          crumbs={<span>Clients / Invite</span>}
          title="Client added"
          sub="Expires in 7 days"
        />
        <div style={{ padding: "0 16px 16px" }}>
          <div className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{name.trim()}</div>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                readOnly
                value={inviteLink}
                onFocus={(e) => e.currentTarget.select()}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  background: "var(--bg-inset)",
                  border: "none",
                  borderRadius: 8,
                  fontSize: 11,
                  color: "var(--fg-secondary)",
                  outline: "none"
                }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: "8px 12px", fontSize: 12 }}
                onClick={() => {
                  navigator.clipboard.writeText(inviteLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
              Send via WhatsApp, SMS, or email. They&apos;ll set their own password on accept.
            </div>
          </div>
        </div>
        <div style={{ padding: "16px 16px 28px", display: "flex", flexDirection: "column", gap: 8 }}>
          <Link
            href={`/coach/clients/${createdClientId}`}
            className="btn btn-primary"
            style={{ textDecoration: "none", justifyContent: "center" }}
          >
            Open client profile
          </Link>
          <Link
            href="/coach/clients"
            style={{
              textAlign: "center",
              marginTop: 4,
              fontSize: 12,
              color: "var(--fg-tertiary)",
              textDecoration: "none"
            }}
          >
            Back to clients
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <TopHeader
        back
        backHref="/coach/clients"
        crumbs={<span>Clients / Invite</span>}
        title="Invite client"
        sub="They onboard themselves"
      />

      <SectionLabel>Who are they?</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
          <Field label="Name" value={name} onChange={setName} placeholder="e.g. Sarah Jones" />
          <Field label="Email" value={email} onChange={setEmail} placeholder="sarah@example.com (optional)" type="email" />
          <Field label="Goal" value={goal} onChange={setGoal} placeholder="e.g. Half-marathon under 1:50" last />
        </div>
      </div>

      <SectionLabel>Discipline</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {disciplines.map((d) => {
            const active = d.id === disciplineId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDisciplineId(d.id);
                  setProgramId(""); // reset since discipline changed
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 12px",
                  borderRadius: 99,
                  border: `1.5px solid ${active ? d.color : "var(--border-subtle)"}`,
                  background: active ? `${d.color}1A` : "var(--bg-surface)",
                  color: active ? d.color : "var(--fg-secondary)",
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer"
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 99,
                    background: d.color
                  }}
                />
                {d.short}
              </button>
            );
          })}
        </div>
        {discipline && (
          <div
            style={{
              marginTop: 10,
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--bg-inset)",
              fontSize: 12,
              color: "var(--fg-secondary)",
              lineHeight: 1.5
            }}
          >
            <div style={{ color: "var(--fg-primary)", fontWeight: 500, marginBottom: 4 }}>
              {discipline.name}
            </div>
            {discipline.description} Pillars: {discipline.pillars.map((p) => p.label).join(" · ")}.
          </div>
        )}
      </div>

      <SectionLabel>
        Starting program <span style={{ color: "var(--fg-tertiary)", textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>· optional</span>
      </SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
          <button
            type="button"
            onClick={() => setPickerOpen((v) => !v)}
            style={{
              all: "unset",
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "14px 14px",
              cursor: "pointer",
              borderBottom: pickerOpen ? "1px solid var(--border-subtle)" : "none"
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10,
                  textTransform: "none",
                  letterSpacing: 0,
                  color: "var(--fg-tertiary)",
                  fontWeight: 500
                }}
              >
                Program
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  marginTop: 2,
                  letterSpacing: "-0.01em",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                {program ? program.name : "None — assign one later"}
              </div>
              {program && (
                <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                  {program.weeks} weeks · {program.sessions} sessions
                  {program.builtIn ? " · Template" : ""}
                </div>
              )}
            </div>
            <IcChevR
              size={18}
              style={{
                color: "var(--fg-tertiary)",
                transform: pickerOpen ? "rotate(90deg)" : "rotate(0deg)",
                transition: "transform 120ms ease"
              }}
            />
          </button>
          {pickerOpen && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <button
                type="button"
                onClick={() => {
                  setProgramId("");
                  setPickerOpen(false);
                }}
                style={{
                  all: "unset",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 14px",
                  cursor: "pointer",
                  borderBottom: "1px solid var(--border-subtle)"
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--fg-secondary)" }}>
                    None — assign later
                  </div>
                </div>
                {!programId && <IcCheck size={16} style={{ color: "var(--accent-primary)" }} />}
              </button>
              {suggestedPrograms.length === 0 ? (
                <div style={{ padding: 14, fontSize: 12, color: "var(--fg-tertiary)" }}>
                  No {discipline?.short ?? ""} programs yet. Create one in Programs.
                </div>
              ) : (
                suggestedPrograms.map((p, i) => {
                  const active = p.id === programId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProgramId(p.id);
                        setPickerOpen(false);
                      }}
                      style={{
                        all: "unset",
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "10px 14px",
                        cursor: "pointer",
                        borderBottom:
                          i < suggestedPrograms.length - 1
                            ? "1px solid var(--border-subtle)"
                            : "none"
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            letterSpacing: "-0.01em",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis"
                          }}
                        >
                          {p.name}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--fg-tertiary)", marginTop: 2 }}>
                          {p.weeks} wks · {p.sessions} sessions
                          {p.builtIn ? " · Template" : ""}
                          {p.disciplineId === null ? " · Any discipline" : ""}
                        </div>
                      </div>
                      {active && <IcCheck size={16} style={{ color: "var(--accent-primary)" }} />}
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      <SectionLabel>Welcome note</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 12 }}>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a personal note…"
            rows={3}
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              background: "transparent",
              resize: "none",
              fontFamily: "inherit",
              fontSize: 13,
              color: "var(--fg-primary)",
              lineHeight: 1.5
            }}
          />
        </div>
      </div>

      <div style={{ padding: "0 16px 6px" }}>
        <div
          style={{
            background: "var(--bg-inset)",
            borderRadius: "var(--radius-lg)",
            padding: 12,
            display: "flex",
            alignItems: "center",
            gap: 10
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 99,
              background: "var(--bg-surface)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--fg-secondary)",
              border: "1px solid var(--border-subtle)"
            }}
          >
            <IcMail size={14} />
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
            {email.trim()
              ? "We'll send them a setup link."
              : "No email yet — you'll get a shareable invite link."}
          </div>
        </div>
      </div>

      {error && (
        <div
          style={{
            margin: "12px 16px 0",
            padding: "10px 12px",
            borderRadius: 10,
            background: "var(--status-risk-subtle)",
            color: "var(--status-risk)",
            fontSize: 13
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          padding: "16px 16px 28px",
          display: "flex",
          flexDirection: "column",
          gap: 8
        }}
      >
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend || sent || saving}
          className="btn btn-primary"
          style={{
            opacity: !canSend || saving ? 0.5 : 1,
            cursor: !canSend || saving ? "not-allowed" : "pointer"
          }}
        >
          {sent ? (
            <>
              <IcCheck size={16} /> Client added — opening profile…
            </>
          ) : saving ? (
            "Saving…"
          ) : (
            <>
              <IcSend size={16} /> Add client
            </>
          )}
        </button>
        <Link
          href="/coach/clients"
          style={{
            textAlign: "center",
            marginTop: 4,
            fontSize: 12,
            color: "var(--fg-tertiary)",
            textDecoration: "none"
          }}
        >
          Back to clients
        </Link>
      </div>
    </>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  last
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  last?: boolean;
}) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        padding: "12px 14px",
        borderBottom: last ? "none" : "1px solid var(--border-subtle)"
      }}
    >
      <span
        style={{
          fontSize: 10,
          textTransform: "none",
          letterSpacing: 0,
          color: "var(--fg-tertiary)",
          fontWeight: 500
        }}
      >
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        type={type}
        style={{
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "inherit",
          fontSize: 14,
          color: "var(--fg-primary)",
          padding: 0
        }}
      />
    </label>
  );
}
