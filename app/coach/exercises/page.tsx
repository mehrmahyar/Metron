import { getExercises } from "@/lib/data";
import { ExercisesView } from "./exercises-view";

export const dynamic = "force-dynamic";

export default async function ExerciseLibraryPage() {
  const exercises = await getExercises();
  return <ExercisesView exercises={exercises} />;
}
