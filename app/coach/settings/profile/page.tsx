import { db } from "@/lib/db";
import { requireCoach } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  let session;
  try {
    session = await requireCoach();
  } catch {
    redirect("/sign-in");
  }
  const coach = await db.coach.findUnique({ where: { id: session.coachId } });
  if (!coach) redirect("/onboarding");

  const niches = (coach.niches || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <ProfileForm
      initial={{
        name: coach.name || "",
        businessName: coach.businessName || "",
        bio: coach.bio || "",
        timezone: coach.timezone || "UTC",
        niches
      }}
    />
  );
}
