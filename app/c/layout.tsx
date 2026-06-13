import { ClientShell } from "@/components/client-shell";
import { requireClientOrRedirect } from "@/lib/role-gate";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await requireClientOrRedirect();
  return (
    <ClientShell user={{ name: session.name ?? null, email: session.email }}>
      {children}
    </ClientShell>
  );
}
