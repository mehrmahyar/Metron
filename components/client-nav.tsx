"use client";
import { usePathname } from "next/navigation";
import { BottomNav, type NavTab } from "@/components/ui";
import { IcClipboard, IcDumbbell, IcHome, IcMessage, IcTrendUp } from "@/lib/icons";

const tabs: NavTab[] = [
  { id: "home", label: "Home", href: "/c", icon: IcHome },
  { id: "workout", label: "Workout", href: "/c/workout", icon: IcDumbbell },
  { id: "progress", label: "Progress", href: "/c/progress", icon: IcTrendUp },
  { id: "checkin", label: "Check-In", href: "/c/check-in", icon: IcClipboard },
  { id: "inbox", label: "Inbox", href: "/c/inbox", icon: IcMessage }
];

export function ClientNav() {
  const path = usePathname() ?? "";
  let active = "home";
  if (path.startsWith("/c/workout")) active = "workout";
  else if (path.startsWith("/c/progress")) active = "progress";
  else if (path.startsWith("/c/check-in")) active = "checkin";
  else if (path.startsWith("/c/inbox")) active = "inbox";
  return <BottomNav tabs={tabs} active={active} />;
}
