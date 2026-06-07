import Link from "next/link";
import { Plus } from "lucide-react";
import { moduleConfig } from "@/lib/modules";
import { listAll } from "@/server/repositories";
import { loadFacets } from "@/server/module-data";
import { PageHeader, NoticeBox } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { ModuleTable } from "@/components/module/module-table";

export const dynamic = "force-dynamic";

export default async function ReligionsPage() {
  const cfg = moduleConfig("religionsCultures")!;
  const [rows, facets] = await Promise.all([
    listAll("religionsCultures"),
    loadFacets(cfg),
  ]);

  return (
    <>
      <PageHeader title={cfg.title}>
        <Button asChild variant="teal">
          <Link href="/religions/new">
            <Plus className="h-4 w-4" /> New tradition
          </Link>
        </Button>
      </PageHeader>
      <div className="mb-4">
        <NoticeBox tone="gold">
          Comparative study remains subordinate to Islamic foundations. Record what a source
          states before adding interpretation, and keep Tawhid central.
        </NoticeBox>
      </div>
      <ModuleTable
        config={cfg}
        rows={rows}
        facets={facets.map((f) => ({ columnId: f.field, title: f.title, options: f.options }))}
      />
    </>
  );
}
