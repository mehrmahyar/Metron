import { SectionLabel, TopHeader } from "@/components/ui";
import { AppearancePicker } from "./appearance-picker";

export const dynamic = "force-dynamic";

export default function AppearanceSettingsPage() {
  return (
    <>
      <TopHeader back backHref="/coach/settings" title="Appearance" sub="Light theme · Sport · Bevel-clean" />
      <SectionLabel>Theme</SectionLabel>
      <div style={{ padding: "0 16px 16px" }}>
        <AppearancePicker />
      </div>
    </>
  );
}
