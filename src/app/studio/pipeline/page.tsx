import { listAll, lookupValues } from "@/server/repositories";
import { PageHeader } from "@/components/ui/misc";
import { PipelineView } from "@/components/studio/pipeline-view";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [rows, formats, priorities, pillars] = await Promise.all([
    listAll("videos"),
    lookupValues("Video Format"),
    lookupValues("Priority"),
    lookupValues("Pillar"),
  ]);

  const items = rows.map((r) => ({
    id: r.id,
    title: (r.title as string) || (r.externalId as string) || "Untitled",
    stage: r.stage ?? "Idea",
    format: r.format ?? null,
    priority: r.priority ?? null,
    pillar: r.pillar ?? null,
  }));

  return (
    <>
      <PageHeader
        title="Pipeline"
        description="Every video by production stage. Drag a card to advance it — only the stage changes."
      />
      <PipelineView items={items} formats={formats} priorities={priorities} pillars={pillars} />
    </>
  );
}
