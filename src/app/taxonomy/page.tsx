import Link from "next/link";
import { Plus, FolderTree, ChevronRight } from "lucide-react";
import { listAll } from "@/server/repositories";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type Row = Record<string, unknown>;

export default async function TaxonomyPage() {
  const rows = (await listAll("taxonomy")) as Row[];

  // Group into Domain → Category → entries.
  const domains = new Map<string, Map<string, Row[]>>();
  for (const r of rows) {
    const d = String(r.level1Domain ?? "Uncategorized");
    const c = String(r.level2Category ?? "—");
    if (!domains.has(d)) domains.set(d, new Map());
    const cat = domains.get(d)!;
    if (!cat.has(c)) cat.set(c, []);
    cat.get(c)!.push(r);
  }

  return (
    <>
      <PageHeader
        title="Taxonomy"
        description="The governing classification for doctrine, history, comparative study, and methodology."
      >
        <Button asChild variant="teal">
          <Link href="/taxonomy/new">
            <Plus className="h-4 w-4" /> New entry
          </Link>
        </Button>
      </PageHeader>

      {rows.length === 0 ? (
        <EmptyState icon={FolderTree} title="No taxonomy yet" description="Import the workbook or add an entry." />
      ) : (
        <div className="space-y-5">
          {[...domains.entries()].map(([domain, cats]) => (
            <div key={domain} className="rounded-xl border bg-card">
              <div className="flex items-center gap-2 border-b px-4 py-3">
                <FolderTree className="h-4 w-4 text-teal" />
                <h2 className="font-serif text-lg font-semibold">{domain}</h2>
                <Badge tone="neutral" className="ml-auto">
                  {[...cats.values()].reduce((n, e) => n + e.length, 0)}
                </Badge>
              </div>
              <div className="divide-y">
                {[...cats.entries()].map(([cat, entries]) => (
                  <div key={cat} className="px-4 py-3">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {cat}
                    </div>
                    <ul className="space-y-1">
                      {entries.map((e) => (
                        <li key={e.id as string}>
                          <Link
                            href={`/taxonomy/${e.id}`}
                            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent/40"
                          >
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="font-medium">{String(e.level3TopicFamily ?? "—")}</span>
                            {e.defaultHistoricalSeed ? (
                              <Badge tone="neutral" className="ml-auto">
                                Seed: {String(e.defaultHistoricalSeed)}
                              </Badge>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
