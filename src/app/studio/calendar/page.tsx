import { listAll } from "@/server/repositories";
import { PageHeader } from "@/components/ui/misc";
import { CalendarView, type CalVideo } from "@/components/studio/calendar-view";

export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await listAll("videos");
  const videos: CalVideo[] = rows.map((r) => ({
    id: r.id as string,
    title: (r.title as string) || (r.externalId as string) || "Untitled",
    format: (r.format as string) ?? null,
    stage: (r.stage as string) ?? null,
    recordDate: r.recordDate ? String(r.recordDate).slice(0, 10) : null,
    publishDate: r.publishDate ? String(r.publishDate).slice(0, 10) : null,
  }));

  return (
    <>
      <PageHeader
        title="Studio Calendar"
        description="Plan recordings and publishing. Drag a video to reschedule; click a day to add one."
      />
      <CalendarView videos={videos} />
    </>
  );
}
