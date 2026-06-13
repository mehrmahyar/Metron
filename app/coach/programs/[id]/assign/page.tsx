import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AssignView } from "./assign-view";

export const dynamic = "force-dynamic";

export default async function AssignProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session?.coachId) redirect("/sign-in");

  const program = await db.program.findFirst({
    where: { id, coachId: session.coachId },
    include: { discipline: true }
  });
  if (!program) notFound();

  const roster = await db.client.findMany({
    where: {
      coachId: session.coachId,
      ...(program.disciplineId ? { disciplineId: program.disciplineId } : {})
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      disciplineId: true,
      programName: true,
      squatE1RM: true,
      benchE1RM: true,
      deadliftE1RM: true
    }
  });

  return (
    <AssignView
      program={{
        id: program.id,
        name: program.name,
        weeks: program.weeks,
        disciplineId: program.disciplineId,
        disciplineLabel: program.discipline?.short ?? null
      }}
      roster={roster.map((c) => ({
        id: c.id,
        name: c.name,
        disciplineId: c.disciplineId,
        programName: c.programName,
        squatE1RM: c.squatE1RM,
        benchE1RM: c.benchE1RM,
        deadliftE1RM: c.deadliftE1RM
      }))}
    />
  );
}
