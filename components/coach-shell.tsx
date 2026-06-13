import type { ReactNode } from "react";
import { AppShell } from "./app-shell";
import { AppSidebar } from "./app-sidebar";
import { CoachNav } from "./coach-nav";
import { CoachTopbar } from "./coach-topbar";

export function CoachShell({
  children,
  user,
  activeCount,
  flaggedCount
}: {
  children: ReactNode;
  user: { name: string | null; email: string };
  activeCount?: number;
  flaggedCount?: number;
}) {
  return (
    <AppShell
      role="coach"
      sidebar={
        <AppSidebar
          role="coach"
          user={user}
          roleLabel="Coach"
          activeCount={activeCount}
          flaggedCount={flaggedCount}
        />
      }
      mobileNav={<CoachNav />}
      topbar={<CoachTopbar />}
    >
      <div className="screen">{children}</div>
    </AppShell>
  );
}
