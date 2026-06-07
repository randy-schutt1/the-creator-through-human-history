import { DashboardView } from "@/components/dashboard/dashboard-view";
import { PageHeader } from "@/components/ui/misc";
import { loadDashboard } from "@/server/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await loadDashboard();
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="A calm command center for studying the Creator, governing claims, and turning verified understanding into teaching."
      />
      <DashboardView data={data} />
    </>
  );
}
