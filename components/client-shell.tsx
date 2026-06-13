import type { ReactNode } from "react";
import { AppShell } from "./app-shell";
import { AppSidebar } from "./app-sidebar";
import { ClientNav } from "./client-nav";

export function ClientShell({
  children,
  user
}: {
  children: ReactNode;
  user: { name: string | null; email: string };
}) {
  return (
    <AppShell
      role="client"
      sidebar={<AppSidebar role="client" user={user} roleLabel="Athlete" />}
      mobileNav={<ClientNav />}
    >
      <div className="screen">{children}</div>
    </AppShell>
  );
}
