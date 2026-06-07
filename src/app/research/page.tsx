import Link from "next/link";
import { Plus } from "lucide-react";
import { moduleConfig } from "@/lib/modules";
import { listAll } from "@/server/repositories";
import { loadFacets } from "@/server/module-data";
import { PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { TableKanban } from "@/components/module/table-kanban";

export const dynamic = "force-dynamic";

const STAGES = ["Backlog", "Next Up", "In Research", "Awaiting Scholar", "Complete", "Deferred"];

export default async function ResearchPage() {
  const cfg = moduleConfig("researchQueue")!;
  const [rows, facets] = await Promise.all([listAll("researchQueue"), loadFacets(cfg)]);

  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description}>
        <Button asChild variant="teal">
          <Link href="/research/new">
            <Plus className="h-4 w-4" /> New research question
          </Link>
        </Button>
      </PageHeader>
      <TableKanban
        config={cfg}
        rows={rows}
        facets={facets.map((f) => ({ columnId: f.field, title: f.title, options: f.options }))}
        statusField="status"
        columns={STAGES}
        badgeFields={["priority", "scholarQuestion"]}
      />
    </>
  );
}
