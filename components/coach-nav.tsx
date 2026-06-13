"use client";
import { usePathname } from "next/navigation";
import { BottomNav, type NavTab } from "@/components/ui";
import { IcBookOpen, IcCalendar, IcMessage, IcSun, IcUsers } from "@/lib/icons";

// Bottom nav (mobile) — reduced from sidebar's 8 to the top 5 most-used.
// Order matches V2 philosophy: Home, Roster, Programs, Calendar, Inbox.
const tabs: NavTab[] = [
  { id: "home", label: "Home", href: "/coach", icon: IcSun },
  { id: "clients", label: "Roster", href: "/coach/clients", icon: IcUsers },
  { id: "programs", label: "Programs", href: "/coach/programs", icon: IcBookOpen },
  { id: "calendar", label: "Calendar", href: "/coach/calendar", icon: IcCalendar },
  { id: "inbox", label: "Inbox", href: "/coach/inbox", icon: IcMessage }
];

export function CoachNav() {
  const path = usePathname() ?? "";
  let active = "home";
  if (path.startsWith("/coach/clients")) active = "clients";
  else if (path.startsWith("/coach/calendar")) active = "calendar";
  else if (path.startsWith("/coach/programs") || path.startsWith("/coach/exercises"))
    active = "programs";
  else if (path.startsWith("/coach/business")) active = "business";
  else if (path.startsWith("/coach/inbox")) active = "inbox";
  else if (path.startsWith("/coach/reports")) active = "reports";
  return <BottomNav tabs={tabs} active={active} />;
}
