import { getDisciplines, getPrograms } from "@/lib/data";
import { InviteForm } from "./invite-form";

export const dynamic = "force-dynamic";

export default async function InviteClientPage() {
  const [disciplines, programs] = await Promise.all([getDisciplines(), getPrograms()]);
  return <InviteForm disciplines={disciplines} programs={programs} />;
}
