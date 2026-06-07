import Link from "next/link";
import { Plus } from "lucide-react";
import type { ModuleKey } from "@/server/schema";
import { moduleConfig } from "@/lib/modules";
import { listAll } from "@/server/repositories";
import { loadFacets } from "@/server/module-data";
import { PageHeader } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { ModuleTable } from "@/components/module/module-table";

export async function ListPage({ module }: { module: ModuleKey }) {
  const cfg = moduleConfig(module);
  if (!cfg) return <div>Unknown module.</div>;
  const [rows, facets] = await Promise.all([listAll(module), loadFacets(cfg)]);

  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description} arabic={cfg.arabic}>
        <Button asChild variant="teal">
          <Link href={`${cfg.route}/new`}>
            <Plus className="h-4 w-4" /> New {cfg.singular.toLowerCase()}
          </Link>
        </Button>
      </PageHeader>
      <ModuleTable
        config={cfg}
        rows={rows}
        facets={facets.map((f) => ({
          columnId: f.field,
          title: f.title,
          options: f.options,
        }))}
      />
    </>
  );
}
