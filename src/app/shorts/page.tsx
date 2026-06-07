import Link from "next/link";
import { Plus } from "lucide-react";
import { moduleConfig } from "@/lib/modules";
import { listAll } from "@/server/repositories";
import { loadFacets } from "@/server/module-data";
import { PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { TableKanban } from "@/components/module/table-kanban";

export const dynamic = "force-dynamic";

const STAGES = [
  "Idea", "Researching", "Ready to Script", "Scripted", "Ready to Record",
  "Recorded", "Editing", "Ready to Publish", "Published", "Repurpose",
];

export default async function ShortsPage() {
  const cfg = moduleConfig("shorts")!;
  const [rows, facets] = await Promise.all([listAll("shorts"), loadFacets(cfg)]);

  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description}>
        <Button asChild variant="teal">
          <Link href="/shorts/new">
            <Plus className="h-4 w-4" /> New short
          </Link>
        </Button>
      </PageHeader>
      <TableKanban
        config={cfg}
        rows={rows}
        facets={facets.map((f) => ({ columnId: f.field, title: f.title, options: f.options }))}
        statusField="scriptStatus"
        columns={STAGES}
        badgeFields={["platform", "scholarReview"]}
      />
    </>
  );
}
