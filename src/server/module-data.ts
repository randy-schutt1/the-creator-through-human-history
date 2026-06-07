/**
 * Server-side data loaders that prepare module data for the generic UI:
 * relation option lists, lookup facet values, and relation-label resolution.
 */
import type { ModuleKey } from "@/server/schema";
import { moduleConfig, type ModuleConfig } from "@/lib/modules";
import { listAll, lookupValues, distinctValues } from "@/server/repositories";

export type Option = { id: string; label: string };
export type FormOptions = {
  lookups: Record<string, string[]>;
  relations: Record<string, Option[]>;
};

function labelFor(module: ModuleKey, row: Record<string, unknown>): string {
  const cfg = moduleConfig(module);
  const t = cfg ? (row[cfg.titleField] as string) : undefined;
  return t || (row.externalId as string) || (row.id as string);
}

/** Build select options for every lookup + relation field on a module. */
export async function loadFormOptions(cfg: ModuleConfig): Promise<FormOptions> {
  const lookups: Record<string, string[]> = {};
  const relations: Record<string, Option[]> = {};
  for (const f of cfg.fields) {
    if (f.kind === "lookup" && f.lookup && !(f.lookup in lookups)) {
      lookups[f.lookup] = await lookupValues(f.lookup);
    }
    if (f.kind === "relation" && f.rel) {
      const rows = await listAll(f.rel.module);
      relations[f.name] = rows
        .map((r) => ({ id: r.id as string, label: labelFor(f.rel!.module, r) }))
        .sort((a, b) => a.label.localeCompare(b.label));
    }
  }
  return { lookups, relations };
}

/** Facet option values for the list table (lookup-backed or distinct). */
export async function loadFacets(
  cfg: ModuleConfig
): Promise<{ field: string; title: string; options: string[] }[]> {
  const out: { field: string; title: string; options: string[] }[] = [];
  for (const facet of cfg.facets ?? []) {
    const field = cfg.fields.find((f) => f.name === facet.field);
    const title = field?.label ?? facet.field;
    const options = facet.lookup
      ? await lookupValues(facet.lookup)
      : await distinctValues(cfg.key, facet.field);
    out.push({ field: facet.field, title, options: options.filter(Boolean) });
  }
  return out;
}

/** Resolve a relation field's stored value(s) to display labels. */
export async function resolveRelationLabels(
  module: ModuleKey,
  ids: string[]
): Promise<Map<string, string>> {
  const rows = await listAll(module);
  const map = new Map<string, string>();
  const want = new Set(ids);
  for (const r of rows) {
    if (want.has(r.id as string)) map.set(r.id as string, labelFor(module, r));
  }
  return map;
}
