import { notFound, redirect } from "next/navigation";
import { TopHeader } from "@/components/ui";
import { ProfileTabs } from "@/components/profile-tabs";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { NotesView } from "./notes-view";

export const dynamic = "force-dynamic";

export default async function CoachClientNotesPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/sign-in");

  const client = await db.client.findUnique({ where: { id } });
  if (!client) notFound();
  if (session.role === "COACH" && session.coachId !== client.coachId) {
    notFound();
  }

  const notes = await db.note.findMany({
    where: { clientId: client.id },
    orderBy: { createdAt: "desc" }
  });

  return (
    <>
      <TopHeader
        back
        backHref={`/coach/clients/${client.id}`}
        crumbs={`Clients / ${client.name}`}
      />

      <div style={{ padding: "0 20px 12px" }}>
        <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em" }}>
          Coach notes
        </div>
        <div style={{ fontSize: 12, color: "var(--fg-secondary)", marginTop: 2 }}>
          Private · only you see these
        </div>
      </div>

      <ProfileTabs id={client.id} active="notes" />

      <NotesView
        clientId={client.id}
        clientGoal={client.goal}
        clientFirstName={client.name.split(" ")[0]}
        initialNotes={notes.map((n) => ({
          id: n.id,
          body: n.body,
          createdAt: n.createdAt.toISOString()
        }))}
      />
    </>
  );
}
