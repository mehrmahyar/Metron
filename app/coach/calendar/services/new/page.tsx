import { TopHeader } from "@/components/ui";
import { ServiceForm } from "../service-form";

export default function NewServicePage() {
  return (
    <>
      <TopHeader
        back
        backHref="/coach/calendar/services"
        crumbs="Calendar / Services / New"
        title="New service"
        sub=""
      />
      <ServiceForm mode="new" />
      <div style={{ height: 80 }} />
    </>
  );
}
