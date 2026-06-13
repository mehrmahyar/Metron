import { getClients, getDisciplines } from "@/lib/data";
import { ClientsView } from "./clients-view";

export const dynamic = "force-dynamic";

type View = "list" | "cards";

export default async function ClientsPage({
  searchParams
}: {
  searchParams?: Promise<{ view?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const [clients, disciplines] = await Promise.all([getClients(), getDisciplines()]);
  const initialView: View = sp?.view === "cards" ? "cards" : "list";
  return (
    <ClientsView clients={clients} disciplines={disciplines} initialView={initialView} />
  );
}
