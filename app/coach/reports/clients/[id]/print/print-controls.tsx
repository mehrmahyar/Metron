"use client";

export function PrintControls() {
  return (
    <div className="no-print-only" style={{
      display: "flex",
      gap: 8,
      marginBottom: 16,
      paddingBottom: 12,
      borderBottom: "1px solid var(--border-subtle)"
    }}>
      <button
        type="button"
        onClick={() => window.print()}
        className="btn btn-primary"
        style={{ padding: "8px 14px", fontSize: 12 }}
      >
        Print / Save as PDF
      </button>
      <button
        type="button"
        onClick={() => window.history.back()}
        className="btn btn-secondary"
        style={{ padding: "8px 14px", fontSize: 12 }}
      >
        Back
      </button>
    </div>
  );
}
