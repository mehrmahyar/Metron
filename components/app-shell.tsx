import type { ReactNode } from "react";

/**
 * AppShell — responsive wrapper.
 *
 * - Mobile (<768px): content is full-bleed; the caller's BottomNav pins to
 *   the viewport via `.bottomnav` rules.
 * - Tablet/Desktop (≥768px): the V2 layout — sidebar + main sit inside a
 *   rounded, shadowed panel floating on an inset background; main scrolls
 *   internally beneath an optional sticky global topbar.
 */
export function AppShell({
  children,
  sidebar,
  mobileNav,
  topbar,
  role
}: {
  children: ReactNode;
  sidebar: ReactNode;
  mobileNav: ReactNode;
  topbar?: ReactNode;
  role: "coach" | "client";
}) {
  return (
    <div className="app-shell" data-role={role}>
      <div className="app-shell-panel">
        <div className="app-shell-sidebar">{sidebar}</div>
        <main className="app-shell-main">
          {topbar && <div className="app-shell-topbar">{topbar}</div>}
          <div className="app-shell-scroll">
            <div className="app-shell-screen">{children}</div>
          </div>
        </main>
      </div>
      <div className="app-shell-mobile-nav">{mobileNav}</div>
    </div>
  );
}
