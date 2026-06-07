import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Pencil } from "lucide-react";
import type { ModuleKey } from "@/server/schema";
import { moduleConfig, type Field } from "@/lib/modules";
import { getById } from "@/server/repositories";
import { resolveRelationLabels } from "@/server/module-data";
import { PageHeader, Field as FieldRow } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBadge } from "@/components/ui/badge";
import { DeleteButton } from "@/components/module/delete-button";
import { formatDate } from "@/lib/utils";

type Row = Record<string, unknown>;

async function relationCells(cfg: NonNullable<ReturnType<typeof moduleConfig>>, record: Row) {
  const out = new Map<string, React.ReactNode>();
  for (const f of cfg.fields) {
    if (f.kind !== "relation" || !f.rel) continue;
    const mod = f.rel.module;
    if (f.rel.multi) {
      let ids: string[] = [];
      try {
        ids = record[f.name] ? (JSON.parse(record[f.name] as string) as string[]) : [];
      } catch {
        ids = [];
      }
      if (!ids.length) {
        out.set(f.name, <span className="text-muted-foreground">—</span>);
        continue;
      }
      const labels = await resolveRelationLabels(mod, ids);
      out.set(
        f.name,
        <div className="flex flex-wrap gap-1.5">
          {ids.map((id) => (
            <Link
              key={id}
              href={`${moduleConfig(mod)?.route}/${id}`}
              className="rounded-md border bg-card px-2 py-0.5 text-sm hover:border-teal/40"
            >
              {labels.get(id) ?? id}
            </Link>
          ))}
        </div>
      );
    } else {
      const id = record[f.name] as string | null;
      if (!id) {
        out.set(f.name, <span className="text-muted-foreground">—</span>);
        continue;
      }
      const labels = await resolveRelationLabels(mod, [id]);
      out.set(
        f.name,
        <Link href={`${moduleConfig(mod)?.route}/${id}`} className="text-teal hover:underline">
          {labels.get(id) ?? id}
        </Link>
      );
    }
  }
  return out;
}

function renderValue(f: Field, record: Row, rels: Map<string, React.ReactNode>): React.ReactNode {
  if (f.kind === "relation") return rels.get(f.name);
  const v = record[f.name] as string | number | null;
  if (v == null || v === "") return <span className="text-muted-foreground">—</span>;
  if (f.badge) return <ValueBadge value={String(v)} />;
  if (f.kind === "url")
    return (
      <a href={String(v)} target="_blank" rel="noreferrer" className="break-all text-teal hover:underline">
        {String(v)}
      </a>
    );
  if (f.kind === "arabic")
    return <span className="arabic block text-lg">{String(v)}</span>;
  if (f.kind === "textarea")
    return <span className="whitespace-pre-wrap">{String(v)}</span>;
  return <span>{String(v)}</span>;
}

export async function DetailPage({
  module,
  id,
  extra,
}: {
  module: ModuleKey;
  id: string;
  extra?: React.ReactNode;
}) {
  const cfg = moduleConfig(module);
  if (!cfg) return notFound();
  const record = (await getById(module, id)) as Row | null;
  if (!record) return notFound();

  const rels = await relationCells(cfg, record);
  const title = (record[cfg.titleField] as string) || (record.externalId as string) || "Untitled";
  const subtitle = cfg.subtitleField ? (record[cfg.subtitleField] as string) : undefined;

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-2">
        <Link href={cfg.route}>
          <ChevronLeft className="h-4 w-4" /> {cfg.title}
        </Link>
      </Button>
      <PageHeader title={title} description={subtitle} arabic={cfg.arabic}>
        <Button asChild variant="outline" size="sm">
          <Link href={`${cfg.route}/${id}/edit`}>
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        </Button>
        <DeleteButton module={module} id={id} redirectTo={cfg.route} label={cfg.singular} />
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
            {record.externalId ? (
              <FieldRow label="Workbook ID">
                <span className="font-mono text-xs">{String(record.externalId)}</span>
              </FieldRow>
            ) : null}
            {cfg.fields.map((f) => (
              <FieldRow
                key={f.name}
                label={f.label}
                className={f.span2 || f.kind === "relation" ? "sm:col-span-2" : ""}
              >
                {renderValue(f, record, rels)}
              </FieldRow>
            ))}
          </dl>
        </CardContent>
      </Card>

      {extra ? <div className="mt-6">{extra}</div> : null}

      <p className="mt-4 text-xs text-muted-foreground">
        Created {formatDate(record.createdAt as string)} · Updated{" "}
        {formatDate(record.updatedAt as string)}
      </p>
    </>
  );
}
