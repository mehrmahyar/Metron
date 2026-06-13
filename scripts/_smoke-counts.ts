import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const rows: [string, number][] = [
    ["coaches", await db.coach.count()],
    ["clients", await db.client.count()],
    ["disciplines", await db.discipline.count()],
    ["programs", await db.program.count()],
    ["programWeeks", await db.programWeek.count()],
    ["programBlocks", await db.programBlock.count()],
    ["programExercises", await db.programExercise.count()],
    ["assignments", await db.clientProgramAssignment.count()],
    ["workoutLogs", await db.workoutLog.count()],
    ["checkins", await db.checkin.count()],
    ["threads", await db.thread.count()],
    ["messages", await db.message.count()],
    ["exerciseLib", await db.exerciseLib.count()],
  ];
  for (const [k, v] of rows) console.log(`${k.padEnd(18)} ${v}`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
