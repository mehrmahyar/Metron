import { db } from "@/lib/db";
import { consumeInviteToken } from "@/lib/auth";
import AcceptInviteForm from "./AcceptInviteForm";
import Link from "next/link";

type SearchParams = { token?: string };

export default async function AcceptInvitePage({
  searchParams
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { token } = await searchParams as SearchParams;
  if (!token) {
    return <InvalidInvite reason="No invite token provided." />;
  }
  const consumed = await consumeInviteToken(token);
  if (!consumed) {
    return <InvalidInvite reason="This invite link is invalid or has expired." />;
  }
  const client = await db.client.findUnique({
    where: { id: consumed.clientId },
    include: { coach: { select: { name: true } }, discipline: true }
  });
  if (!client) {
    return <InvalidInvite reason="Invite is no longer valid." />;
  }
  if (client.userId) {
    return <InvalidInvite reason="This invite has already been used. Please sign in." />;
  }

  return (
    <AcceptInviteForm
      token={token}
      clientId={client.id}
      clientName={client.name}
      coachName={client.coach.name}
      disciplineLabel={client.discipline.short}
    />
  );
}

function InvalidInvite({ reason }: { reason: string }) {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "var(--bg-base)"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 380,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 16,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          textAlign: "center"
        }}
      >
        <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>Invite unavailable</h1>
        <p style={{ fontSize: 13, color: "var(--fg-secondary)", margin: 0 }}>{reason}</p>
        <Link
          href="/sign-in"
          className="btn btn-secondary"
          style={{ padding: 12, justifyContent: "center", textDecoration: "none" }}
        >
          Go to sign in
        </Link>
      </div>
    </main>
  );
}
