"use client";

import { useRouter } from "next/navigation";
import { SegmentedTabs } from "@/components/ui";

type ViewMode = "day" | "week" | "month" | "agenda";

export function ViewSwitcher({ view }: { view: ViewMode }) {
  const router = useRouter();
  return (
    <SegmentedTabs<ViewMode>
      active={view}
      onChange={(id) => {
        router.push(`/coach/calendar?view=${id}`);
      }}
      tabs={[
        { id: "day", label: "Day" },
        { id: "week", label: "Week" },
        { id: "month", label: "Month" },
        { id: "agenda", label: "Agenda" }
      ]}
      size="sm"
    />
  );
}
