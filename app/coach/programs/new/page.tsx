import { getDisciplines, getPrograms } from "@/lib/data";
import { NewProgramForm } from "./new-program-form";

export const dynamic = "force-dynamic";

export default async function NewProgramPage() {
  const [disciplines, allPrograms] = await Promise.all([getDisciplines(), getPrograms()]);
  // The gallery shows system built-ins plus the coach's own saved templates.
  const templates = allPrograms.filter((p) => (p.builtIn || p.isTemplate) && !p.archived);
  return <NewProgramForm disciplines={disciplines} templates={templates} />;
}
