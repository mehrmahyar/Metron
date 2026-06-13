import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getProgramDetail,
  getClients,
  getExercises,
  getDisciplines
} from "@/lib/data";
import { ProgramBuilder } from "@/components/program-builder";

export const dynamic = "force-dynamic";

export default async function ProgramBuilderPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) redirect("/sign-in");

  const detail = await getProgramDetail(id, session.coachId);
  if (!detail) notFound();

  // Roster for the assign picker (filtered to the program's discipline when set,
  // so the coach only sees clients the program is built for); exercise library
  // for the add-exercise autocomplete; disciplines for the short label.
  const [clients, exerciseLib, disciplines] = await Promise.all([
    getClients(detail.disciplineId ? { disciplineId: detail.disciplineId } : undefined),
    getExercises(detail.disciplineId ? { disciplineId: detail.disciplineId } : undefined),
    getDisciplines()
  ]);

  const discipline = detail.disciplineId
    ? disciplines.find((d) => d.id === detail.disciplineId) ?? null
    : null;

  return (
    <ProgramBuilder
      program={detail}
      clients={clients.map((c) => ({
        id: c.id,
        name: c.name,
        disciplineId: c.disciplineId ?? "strength",
        programName: c.programName
      }))}
      exerciseLib={exerciseLib.map((e) => ({ id: e.id, name: e.name, muscle: e.muscle }))}
      disciplineLabel={discipline?.short ?? null}
    />
  );
}
