import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 32,
        textAlign: "center",
        background: "var(--bg-base)"
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "var(--fg-tertiary)",
          textTransform: "none",
          letterSpacing: "0.16em",
          fontWeight: 500
        }}
      >
        404
      </div>
      <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>
        We couldn&rsquo;t find that page.
      </h1>
      <p style={{ color: "var(--fg-secondary)", fontSize: 14, maxWidth: 360, margin: 0 }}>
        The link may be stale, or you may not have access. Try the home surfaces.
      </p>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <Link href="/coach" className="btn btn-primary" style={{ textDecoration: "none" }}>
          Coach home
        </Link>
        <Link href="/c" className="btn btn-secondary" style={{ textDecoration: "none" }}>
          Client portal
        </Link>
      </div>
    </main>
  );
}
