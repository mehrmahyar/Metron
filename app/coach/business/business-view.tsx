"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, Tag, TopHeader } from "@/components/ui";
import {
  IcCard,
  IcUsers,
  IcRefresh,
  IcAlert,
  IcPlus,
  IcMore,
  IcTrendUp,
  IcUser
} from "@/lib/icons";
import {
  formatMoney,
  INTERVAL_SHORT,
  INTERVAL_LABEL,
  STATUS_META,
  renewLabel,
  daysUntil,
  isLiveStatus,
  type SubStatus
} from "@/lib/billing";

// ── prop types (mirror the server page) ───────────────────────────
type SubRow = {
  id: string;
  clientId: string;
  clientName: string;
  planId: string;
  planName: string;
  planColor: string;
  status: string;
  interval: string;
  priceCents: number;
  currency: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  sessionsTotal: number | null;
  sessionsUsed: number;
};
type PlanRow = {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  interval: string;
  sessionsIncluded: number | null;
  color: string;
  active: boolean;
  subscribers: number;
};
type Props = {
  businessName: string;
  currency: string;
  metrics: {
    mrrCents: number;
    activeMembers: number;
    renewingSoon: number;
    pastDue: number;
    collectedMonthCents: number;
  };
  subs: SubRow[];
  plans: PlanRow[];
  unassignedClients: { id: string; name: string }[];
};

export function BusinessView({
  businessName,
  currency,
  metrics,
  subs,
  plans,
  unassignedClients
}: Props) {
  // Sort renewals: live & soonest-to-renew (overdue first) at the top; paused /
  // canceled / expired drop to the bottom.
  const sortedSubs = useMemo(() => {
    return [...subs].sort((a, b) => {
      const aLive = isLiveStatus(a.status);
      const bLive = isLiveStatus(b.status);
      if (aLive !== bLive) return aLive ? -1 : 1;
      if (aLive) return daysUntil(a.currentPeriodEnd) - daysUntil(b.currentPeriodEnd);
      return a.clientName.localeCompare(b.clientName);
    });
  }, [subs]);

  return (
    <>
      <TopHeader
        crumbs="Business"
        title="Business"
        sub={businessName}
        right={
          <Link
            href="/coach/clients/new"
            className="btn btn-primary"
            style={{ height: 36, padding: "0 14px", fontSize: 13, textDecoration: "none", gap: 6 }}
          >
            <IcPlus size={15} /> Invite client
          </Link>
        }
      />

      {/* ── Metrics ───────────────────────────────────────── */}
      <div style={{ padding: "0 16px 16px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 10
          }}
        >
          <Metric
            tone="var(--accent-primary)"
            icon={<IcCard size={15} />}
            label="Monthly recurring"
            value={formatMoney(metrics.mrrCents, currency)}
            caption={`${formatMoney(metrics.mrrCents * 12, currency)} / yr run-rate`}
          />
          <Metric
            tone="var(--status-good)"
            icon={<IcUsers size={15} />}
            label="Active members"
            value={String(metrics.activeMembers)}
            caption="paying clients"
          />
          <Metric
            tone="var(--status-warn)"
            icon={<IcRefresh size={15} />}
            label="Renewing ≤ 14 days"
            value={String(metrics.renewingSoon)}
            caption="reach out / confirm"
          />
          <Metric
            tone={metrics.pastDue > 0 ? "var(--status-risk)" : "var(--fg-tertiary)"}
            icon={<IcAlert size={15} />}
            label="Past due"
            value={String(metrics.pastDue)}
            caption={metrics.pastDue > 0 ? "needs attention" : "all settled"}
          />
        </div>
      </div>

      {/* ── Renewals & remaining ──────────────────────────── */}
      <SectionLabel
        title="Renewals & remaining"
        hint={`${subs.length} subscription${subs.length === 1 ? "" : "s"}`}
      />
      <div style={{ padding: "0 16px 8px", display: "flex", flexDirection: "column", gap: 10 }}>
        {sortedSubs.length === 0 && (
          <Empty>No subscriptions yet. Assign a plan to a client below.</Empty>
        )}
        {sortedSubs.map((s) => (
          <RenewalRow key={s.id} sub={s} />
        ))}
      </div>

      {/* ── Plans ─────────────────────────────────────────── */}
      <PlansSection plans={plans} currency={currency} />

      {/* ── Grow ──────────────────────────────────────────── */}
      <GrowSection unassignedClients={unassignedClients} plans={plans.filter((p) => p.active)} />

      <div style={{ height: 80 }} />
    </>
  );
}

// ───────────────────────── Metric card ─────────────────────────
function Metric({
  tone,
  icon,
  label,
  value,
  caption
}: {
  tone: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="metric-card" style={{ ["--tone" as string]: tone }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          className="metric-icon"
          style={{ background: `color-mix(in srgb, ${tone} 15%, transparent)`, color: tone }}
        >
          {icon}
        </span>
        <span style={{ fontSize: 11.5, color: "var(--fg-secondary)", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4 }}>
        <span className="tab-num" style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>
          {value}
        </span>
        <span style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>{caption}</span>
      </div>
    </div>
  );
}

// ───────────────────────── Renewal row ─────────────────────────
function RenewalRow({ sub }: { sub: SubRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const meta = STATUS_META[(sub.status as SubStatus)] ?? STATUS_META.active;
  const d = daysUntil(sub.currentPeriodEnd);
  const urgent = isLiveStatus(sub.status) && (sub.status === "past_due" || d <= 7);
  const renewTone = sub.status === "past_due" || d < 0 ? "var(--status-risk)" : d <= 7 ? "var(--status-warn)" : "var(--fg-secondary)";

  const remaining = sub.sessionsTotal != null ? Math.max(0, sub.sessionsTotal - sub.sessionsUsed) : null;
  const lowSessions = remaining != null && sub.sessionsTotal! > 0 && remaining <= Math.ceil(sub.sessionsTotal! * 0.25);

  async function act(action: string) {
    setBusy(true);
    try {
      await fetch(`/api/subscriptions/${sub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      router.refresh();
    } finally {
      setBusy(false);
      setMenuOpen(false);
    }
  }

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderLeft: `3px solid ${urgent ? renewTone : sub.planColor}`,
        borderRadius: 12,
        boxShadow: "var(--shadow-xs)",
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 10
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar name={sub.clientName} size={34} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{sub.clientName}</span>
            <Tag tone={meta.tone}>{meta.label}</Tag>
            {sub.cancelAtPeriodEnd && <Tag tone="warn">Cancels at renewal</Tag>}
          </div>
          <div style={{ fontSize: 12, color: "var(--fg-tertiary)", marginTop: 2 }}>
            {sub.planName} ·{" "}
            <span className="tab-num">
              {formatMoney(sub.priceCents, sub.currency)}
              {INTERVAL_SHORT[sub.interval as keyof typeof INTERVAL_SHORT] ?? ""}
            </span>
          </div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div className="tab-num" style={{ fontSize: 12, fontWeight: 600, color: renewTone }}>
            {renewLabel(sub.currentPeriodEnd)}
          </div>
          <div className="tab-num" style={{ fontSize: 10, color: "var(--fg-tertiary)" }}>
            {new Date(sub.currentPeriodEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </div>
        </div>
      </div>

      {/* sessions remaining bar */}
      {remaining != null && sub.sessionsTotal! > 0 && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
            <span style={{ color: lowSessions ? "var(--status-warn)" : "var(--fg-secondary)", fontWeight: 500 }}>
              {remaining} of {sub.sessionsTotal} sessions left
            </span>
            <span className="tab-num" style={{ color: "var(--fg-tertiary)" }}>
              {sub.sessionsUsed} used
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 99, background: "var(--bg-inset)", overflow: "hidden" }}>
            <div
              style={{
                width: `${(sub.sessionsUsed / sub.sessionsTotal!) * 100}%`,
                height: "100%",
                background: lowSessions ? "var(--status-warn)" : "var(--accent-primary)",
                transition: "width var(--transition-slow, 220ms ease)"
              }}
            />
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, alignItems: "center", position: "relative" }}>
        <button
          className="btn btn-primary"
          disabled={busy}
          onClick={() => act("renew")}
          style={actionText}
        >
          <IcRefresh size={14} /> Renew
        </button>
        {sub.status === "past_due" && (
          <button
            className="btn btn-secondary"
            disabled={busy}
            onClick={() => act("mark_paid")}
            style={actionText}
          >
            Mark paid
          </button>
        )}
        {/* spacer keeps the overflow controls pinned right, uniform on every row */}
        <span style={{ flex: 1 }} />
        <Link
          href={`/coach/clients/${sub.clientId}`}
          className="btn btn-secondary"
          aria-label="View profile"
          style={{ ...actionIcon, textDecoration: "none" }}
        >
          <IcUser size={15} />
        </Link>
        <button
          className="btn btn-secondary"
          aria-label="More"
          onClick={() => setMenuOpen((o) => !o)}
          style={actionIcon}
        >
          <IcMore size={15} />
        </button>
        {menuOpen && (
          <>
            <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
            <div
              style={{
                position: "absolute",
                right: 0,
                bottom: "calc(100% + 6px)",
                zIndex: 41,
                minWidth: 190,
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 10,
                boxShadow: "var(--shadow-md)",
                padding: 4,
                display: "flex",
                flexDirection: "column"
              }}
            >
              {sub.sessionsTotal != null && (
                <MenuItem onClick={() => act("log_session")} disabled={busy}>Log a session</MenuItem>
              )}
              {sub.status === "paused" ? (
                <MenuItem onClick={() => act("resume")} disabled={busy}>Resume</MenuItem>
              ) : (
                <MenuItem onClick={() => act("pause")} disabled={busy}>Pause</MenuItem>
              )}
              {sub.cancelAtPeriodEnd ? (
                <MenuItem onClick={() => act("uncancel")} disabled={busy}>Keep subscription</MenuItem>
              ) : (
                <MenuItem onClick={() => act("cancel")} disabled={busy}>Cancel at renewal</MenuItem>
              )}
              <MenuItem onClick={() => act("cancel_now")} disabled={busy} danger>End now</MenuItem>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── Plans section ─────────────────────────
function PlansSection({ plans, currency }: { plans: PlanRow[]; currency: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  async function toggle(p: PlanRow) {
    await fetch(`/api/plans/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !p.active })
    });
    router.refresh();
  }
  async function remove(p: PlanRow) {
    const res = await fetch(`/api/plans/${p.id}`, { method: "DELETE" });
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      alert(b?.error ?? "Could not delete plan.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <SectionLabel
        title="Plans"
        hint={
          <button
            onClick={() => setAdding((a) => !a)}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent-primary)",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
              display: "inline-flex",
              alignItems: "center",
              gap: 4
            }}
          >
            <IcPlus size={13} /> New plan
          </button>
        }
      />
      <div style={{ padding: "0 16px 8px" }}>
        {adding && <NewPlanForm currency={currency} onDone={() => setAdding(false)} />}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 10
          }}
        >
          {plans.map((p) => (
            <div
              key={p.id}
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderTop: `3px solid ${p.active ? p.color : "var(--border-default)"}`,
                borderRadius: 12,
                boxShadow: "var(--shadow-xs)",
                padding: 14,
                opacity: p.active ? 1 : 0.6,
                display: "flex",
                flexDirection: "column",
                gap: 8
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em" }}>{p.name}</div>
                {!p.active && <Tag tone="muted">Archived</Tag>}
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                <span className="tab-num" style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
                  {formatMoney(p.priceCents, p.currency)}
                </span>
                <span style={{ fontSize: 12, color: "var(--fg-tertiary)" }}>
                  {INTERVAL_SHORT[p.interval as keyof typeof INTERVAL_SHORT] ||
                    INTERVAL_LABEL[p.interval as keyof typeof INTERVAL_LABEL]}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "var(--fg-tertiary)" }}>
                {p.sessionsIncluded != null ? `${p.sessionsIncluded} sessions · ` : "Unlimited · "}
                {p.subscribers} subscriber{p.subscribers === 1 ? "" : "s"}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                <button
                  onClick={() => toggle(p)}
                  className="btn btn-secondary"
                  style={{ flex: 1, height: 34, padding: "0 10px", fontSize: 12 }}
                >
                  {p.active ? "Archive" : "Reactivate"}
                </button>
                <button
                  onClick={() => remove(p)}
                  className="btn btn-secondary"
                  style={{ flex: 1, height: 34, padding: "0 10px", fontSize: 12, color: "var(--status-risk)" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function NewPlanForm({ currency, onDone }: { currency: string; onDone: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [interval, setInterval] = useState("month");
  const [sessions, setSessions] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          priceCents: Math.round((Number(price) || 0) * 100),
          interval,
          sessionsIncluded: sessions ? Number(sessions) : null
        })
      });
      router.refresh();
      onDone();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        background: "var(--bg-inset)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        display: "flex",
        flexDirection: "column",
        gap: 10
      }}
    >
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Plan name (e.g. Online Coaching)" style={field} />
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
          <span style={{ position: "absolute", left: 12, fontSize: 14, color: "var(--fg-tertiary)" }}>
            {currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$"}
          </span>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="199"
            inputMode="decimal"
            style={{ ...field, paddingLeft: 24 }}
          />
        </div>
        <select value={interval} onChange={(e) => setInterval(e.target.value)} style={{ ...field, flex: 1 }}>
          <option value="week">Weekly</option>
          <option value="month">Monthly</option>
          <option value="quarter">Quarterly</option>
          <option value="year">Yearly</option>
          <option value="session_pack">Session pack</option>
          <option value="one_time">One-time</option>
        </select>
      </div>
      <input
        value={sessions}
        onChange={(e) => setSessions(e.target.value)}
        placeholder="Sessions included (optional — blank = unlimited)"
        inputMode="numeric"
        style={field}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onDone} className="btn btn-secondary" style={{ flex: 1, height: ACTION_H }}>Cancel</button>
        <button onClick={save} disabled={saving || !name.trim()} className="btn btn-primary" style={{ flex: 1, height: ACTION_H, opacity: saving || !name.trim() ? 0.6 : 1 }}>
          {saving ? "Saving…" : "Create plan"}
        </button>
      </div>
    </div>
  );
}

// ───────────────────────── Grow section ─────────────────────────
function GrowSection({
  unassignedClients,
  plans
}: {
  unassignedClients: { id: string; name: string }[];
  plans: PlanRow[];
}) {
  return (
    <>
      <SectionLabel title="Grow your business" />
      <div style={{ padding: "0 16px 8px", display: "flex", flexDirection: "column", gap: 10 }}>
        <Link
          href="/coach/clients/new"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 14,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 12,
            boxShadow: "var(--shadow-xs)",
            textDecoration: "none",
            color: "inherit"
          }}
        >
          <span
            className="metric-icon"
            style={{ width: 36, height: 36, background: "color-mix(in srgb, var(--accent-primary) 15%, transparent)", color: "var(--accent-primary)" }}
          >
            <IcUsers size={18} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Invite a new client</div>
            <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
              Send an invite link — they set up their own profile.
            </div>
          </div>
          <span style={{ fontSize: 18, color: "var(--fg-tertiary)" }}>›</span>
        </Link>

        {unassignedClients.length > 0 && plans.length > 0 && (
          <div
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              boxShadow: "var(--shadow-xs)",
              padding: 14
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <IcTrendUp size={16} style={{ color: "var(--status-good)" }} />
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {unassignedClients.length} client{unassignedClients.length === 1 ? "" : "s"} without a plan
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {unassignedClients.map((c) => (
                <AssignRow key={c.id} client={c} plans={plans} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function AssignRow({
  client,
  plans
}: {
  client: { id: string; name: string };
  plans: PlanRow[];
}) {
  const router = useRouter();
  const [planId, setPlanId] = useState("");
  const [busy, setBusy] = useState(false);

  async function assign() {
    if (!planId) return;
    setBusy(true);
    try {
      await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId: client.id, planId })
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Avatar name={client.name} size={26} />
      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {client.name}
      </span>
      <select value={planId} onChange={(e) => setPlanId(e.target.value)} style={{ ...field, flex: "0 0 150px", height: 36, padding: "0 10px", fontSize: 12 }}>
        <option value="">Choose plan…</option>
        {plans.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <button
        onClick={assign}
        disabled={!planId || busy}
        className="btn btn-primary"
        style={{ flex: "0 0 84px", height: 36, padding: 0, fontSize: 12, opacity: !planId || busy ? 0.5 : 1 }}
      >
        Assign
      </button>
    </div>
  );
}

// ───────────────────────── shared bits ─────────────────────────
function SectionLabel({ title, hint }: { title: string; hint?: React.ReactNode }) {
  return (
    <div
      className="section-label"
      style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
    >
      <span>{title}</span>
      {hint != null && (
        <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 500, fontSize: 12, color: "var(--fg-tertiary)" }}>
          {hint}
        </span>
      )}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: 32,
        color: "var(--fg-tertiary)",
        fontSize: 13,
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 12
      }}
    >
      {children}
    </div>
  );
}

function MenuItem({
  children,
  onClick,
  disabled,
  danger
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        textAlign: "left",
        padding: "9px 10px",
        borderRadius: 7,
        border: "none",
        background: "transparent",
        color: danger ? "var(--status-risk)" : "var(--fg-primary)",
        fontSize: 13,
        fontWeight: 500,
        fontFamily: "inherit",
        cursor: disabled ? "default" : "pointer"
      }}
    >
      {children}
    </button>
  );
}

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  background: "var(--bg-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: 10,
  fontSize: 14,
  color: "var(--fg-primary)",
  outline: "none",
  fontFamily: "inherit"
};

// Shared button sizing so every action across the page lines up: text actions
// share one capped width (so a lone primary never spans the whole card), icon
// actions are uniform squares, and both share the same height.
const ACTION_H = 38;
const actionText: React.CSSProperties = {
  flex: "0 1 140px",
  minWidth: 0,
  height: ACTION_H,
  padding: "0 14px",
  fontSize: 13
};
const actionIcon: React.CSSProperties = {
  flex: `0 0 ${ACTION_H}px`,
  width: ACTION_H,
  height: ACTION_H,
  padding: 0,
  fontSize: 13
};
