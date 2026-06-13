"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SectionLabel, TopHeader } from "@/components/ui";

export function AccountView({ email }: { email: string }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwOk, setPwOk] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwOk(false);
    if (newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirm) {
      setPwError("Confirmation doesn't match.");
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch("/api/coach/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        setPwError(data.error || "Could not change password.");
        return;
      }
      setPwOk(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch {
      setPwError("Network error.");
    } finally {
      setPwSaving(false);
    }
  }

  async function exportData() {
    window.location.href = "/api/coach/export";
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      await fetch("/api/coach/delete", { method: "POST" });
      await fetch("/api/auth/sign-out", { method: "POST" });
      router.push("/sign-in");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <>
      <TopHeader back backHref="/coach/settings" title="Account" sub={email} />

      <SectionLabel>Change password</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <form onSubmit={changePassword} className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
          <Field label="Current password">
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoComplete="current-password" style={inputStyle()} />
          </Field>
          <Field label="New password (8+ characters)">
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} autoComplete="new-password" style={inputStyle()} />
          </Field>
          <Field label="Confirm new password">
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} autoComplete="new-password" style={inputStyle()} />
          </Field>
          {pwError && (
            <div style={{ color: "var(--status-risk)", fontSize: 12 }}>{pwError}</div>
          )}
          {pwOk && (
            <div style={{ color: "var(--status-good)", fontSize: 12 }}>Password updated.</div>
          )}
          <button type="submit" disabled={pwSaving} className="btn btn-primary" style={{ padding: "10px 14px", fontSize: 13, opacity: pwSaving ? 0.7 : 1 }}>
            {pwSaving ? "Saving…" : "Change password"}
          </button>
        </form>
      </div>

      <SectionLabel>Your data</SectionLabel>
      <div style={{ padding: "0 16px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        <button type="button" onClick={exportData} className="btn btn-secondary" style={{ padding: 12, justifyContent: "center" }}>
          Export all account data (JSON)
        </button>
        <button type="button" onClick={signOut} className="btn btn-secondary" style={{ padding: 12, justifyContent: "center" }}>
          Sign out
        </button>
      </div>

      <SectionLabel>Danger zone</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <div className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Delete account</div>
          <div style={{ fontSize: 12, color: "var(--fg-secondary)" }}>
            Removes your access immediately. Your clients lose access too. This is a soft delete — contact support within 30 days to restore.
          </div>
          {!confirmDelete ? (
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn btn-secondary" style={{ padding: 10, color: "var(--status-risk)", borderColor: "var(--status-risk)" }}>
              Delete account…
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={() => setConfirmDelete(false)} className="btn btn-secondary" style={{ flex: 1, padding: 10 }}>
                Cancel
              </button>
              <button type="button" onClick={deleteAccount} disabled={deleting} className="btn btn-primary" style={{ flex: 1, padding: 10, background: "var(--status-risk)", opacity: deleting ? 0.7 : 1 }}>
                {deleting ? "Deleting…" : "Yes, delete"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 60 }} />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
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
