"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavTab } from "@/components/ui";
import {
  IcBookOpen,
  IcCalendar,
  IcCard,
  IcClipboard,
  IcDumbbell,
  IcFileText,
  IcHome,
  IcLogout,
  IcMessage,
  IcSun,
  IcTrendUp,
  IcUsers
} from "@/lib/icons";

type Role = "coach" | "client";

type Props = {
  role: Role;
  user: { name: string | null; email: string };
  roleLabel: string;
  /**
   * Optional activity strip below the greeting:
   * coach: total active clients / flagged count
   * athlete: not used (athletes get a quieter sidebar)
   */
  activeCount?: number;
  flaggedCount?: number;
};


// Tab definitions live in the client component so the parent shells
// (server components) don't need to pass icon function references
// across the server→client boundary (which Next.js disallows).
// Order per V2 philosophy: Home → Roster → Programs → Exercises → Calendar → Inbox → Reports → Business
const COACH_TABS: NavTab[] = [
  { id: "home", label: "Home", href: "/coach", icon: IcSun },
  { id: "clients", label: "Roster", href: "/coach/clients", icon: IcUsers },
  { id: "programs", label: "Programs", href: "/coach/programs", icon: IcBookOpen },
  { id: "exercises", label: "Exercises", href: "/coach/exercises", icon: IcDumbbell },
  { id: "calendar", label: "Calendar", href: "/coach/calendar", icon: IcCalendar },
  { id: "inbox", label: "Inbox", href: "/coach/inbox", icon: IcMessage },
  { id: "reports", label: "Reports", href: "/coach/reports", icon: IcFileText },
  { id: "business", label: "Business", href: "/coach/business", icon: IcCard }
];

const CLIENT_TABS: NavTab[] = [
  { id: "home", label: "Home", href: "/c", icon: IcHome },
  { id: "workout", label: "Workout", href: "/c/workout", icon: IcDumbbell },
  { id: "progress", label: "Progress", href: "/c/progress", icon: IcTrendUp },
  { id: "checkin", label: "Check-In", href: "/c/check-in", icon: IcClipboard },
  { id: "inbox", label: "Inbox", href: "/c/inbox", icon: IcMessage }
];

/**
 * AppSidebar — the desktop/tablet vertical version of BottomNav.
 * Pure client component; reads the pathname directly via usePathname()
 * and owns its tab definitions so the parent server-rendered shells
 * don't need to serialize icon component references.
 * Visual tokens mirror BottomNav so the design system stays consistent.
 */
export function AppSidebar({ role, user, roleLabel, activeCount, flaggedCount }: Props) {
  const path = usePathname() ?? "";
  const tabs = role === "coach" ? COACH_TABS : CLIENT_TABS;
  const active = resolveActive(path, role);
  const showActivity = role === "coach" && typeof activeCount === "number";

  const userInitials =
    (user.name ?? "")
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar-head">
        <span className="app-sidebar-logo" aria-hidden>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 18 L9 8 L12 14 L15 6 L20 18" />
          </svg>
        </span>
        <span className="app-sidebar-brand">Metron</span>
      </div>

      <nav className="app-sidebar-nav">
        {tabs.map(({ id, label, href, icon: Icon }) => {
          const on = active === id;
          return (
            <Link key={id} href={href} className={`app-sidebar-item ${on ? "active" : ""}`}>
              {on && <span className="app-sidebar-item-bar" aria-hidden />}
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="app-sidebar-foot">
        <div className="app-sidebar-user">
          <span className="app-sidebar-avatar">{userInitials}</span>
          <div className="app-sidebar-user-text">
            <div className="app-sidebar-user-name">{user.name || "You"}</div>
            <div className="app-sidebar-user-meta">
              {showActivity
                ? `${activeCount} active${flaggedCount && flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ""}`
                : roleLabel}
            </div>
          </div>
          <form action="/api/auth/sign-out" method="POST" style={{ display: "flex" }}>
            <button type="submit" className="app-sidebar-signout-icon" title="Sign out" aria-label="Sign out">
              <IcLogout size={16} />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

function resolveActive(path: string, role: Role): string {
  if (role === "coach") {
    if (path.startsWith("/coach/clients")) return "clients";
    if (path.startsWith("/coach/calendar")) return "calendar";
    if (path.startsWith("/coach/exercises")) return "exercises";
    if (path.startsWith("/coach/programs")) return "programs";
    if (path.startsWith("/coach/inbox")) return "inbox";
    if (path.startsWith("/coach/business")) return "business";
    if (path.startsWith("/coach/reports")) return "reports";
    return "home";
  }
  // client
  if (path.startsWith("/c/workout")) return "workout";
  if (path.startsWith("/c/progress")) return "progress";
  if (path.startsWith("/c/check-in")) return "checkin";
  if (path.startsWith("/c/inbox")) return "inbox";
  return "home";
}
