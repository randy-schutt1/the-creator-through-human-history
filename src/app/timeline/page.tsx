import Link from "next/link";
import { Plus } from "lucide-react";
import { listAll } from "@/server/repositories";
import { PageHeader, NoticeBox } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { TimelineView } from "@/components/timeline-view";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
  const rows = await listAll("timeline");
  // Order chronologically by the workbook's order index.
  rows.sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0));

  return (
    <>
      <PageHeader
        title="Timeline"
        description="Prophetic and historical chronology, with revelation kept visibly distinct from context."
      >
        <Button asChild variant="teal">
          <Link href="/timeline/new">
            <Plus className="h-4 w-4" /> New event
          </Link>
        </Button>
      </PageHeader>
      <div className="mb-4">
        <NoticeBox tone="teal">
          Approximate dates are shown honestly as approximations. Do not force Qur&apos;anic
          narratives into uncertain archaeological or civilizational mappings.
        </NoticeBox>
      </div>
      <TimelineView rows={rows} />
    </>
  );
}
