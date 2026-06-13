import { getPrograms } from "@/lib/data";
import { ProgramsView } from "./programs-view";

export const dynamic = "force-dynamic";

export default async function ProgramsListPage() {
  const all = (await getPrograms()).filter((p) => !p.archived);
  // Templates = system built-ins + the coach's own saved templates.
  // "Mine" = working programs that aren't templates.
  const templates = all.filter((p) => p.builtIn || p.isTemplate);
  const mine = all.filter((p) => !p.builtIn && !p.isTemplate);
  return <ProgramsView mine={mine} templates={templates} />;
}
