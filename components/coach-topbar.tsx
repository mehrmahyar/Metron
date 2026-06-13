"use client";

import Link from "next/link";
import { IcSearch, IcBell, IcPlus } from "@/lib/icons";

/**
 * Global coach topbar (V2) — search + notifications + quick add. Sticky at the
 * top of the scrolling main area on desktop. Hidden on mobile (the bottom nav
 * + per-page headers cover navigation there).
 */
export function CoachTopbar() {
  return (
    <div className="coach-topbar">
      <label className="coach-topbar-search">
        <IcSearch size={16} />
        <input placeholder="Search clients, programs…" aria-label="Search" />
      </label>
      <span style={{ flex: 1 }} />
      <button className="coach-topbar-icon" aria-label="Notifications" type="button">
        <IcBell size={19} />
        <span className="coach-topbar-dot" />
      </button>
      <Link href="/coach/clients/new" className="btn btn-primary coach-topbar-add">
        <IcPlus size={15} /> Quick add
      </Link>
    </div>
  );
}
