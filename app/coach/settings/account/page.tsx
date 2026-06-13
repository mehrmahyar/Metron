import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AccountView } from "./account-view";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in");

  return <AccountView email={session.email} />;
}
