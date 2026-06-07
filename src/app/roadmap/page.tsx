import { listAll } from "@/server/repositories";
import { PageHeader } from "@/components/ui/misc";
import { RoadmapView } from "@/components/roadmap-view";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const rows = await listAll("roadmap");
  rows.sort((a, b) => Number(a.week ?? 0) - Number(b.week ?? 0));

  return (
    <>
      <PageHeader
        title="104-Week Roadmap"
        description="A two-year foundation roadmap with light historical weaving. Learning governs distribution."
      />
      <RoadmapView rows={rows} />
    </>
  );
}
