"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import type { ModuleConfig } from "@/lib/modules";
import { DataTable, type FacetFilter } from "@/components/data-table";
import { ValueBadge } from "@/components/ui/badge";
import { truncate } from "@/lib/utils";

type Row = Record<string, unknown>;

export function ModuleTable({
  config,
  rows,
  facets,
}: {
  config: ModuleConfig;
  rows: Row[];
  facets: FacetFilter[];
}) {
  const badgeFields = new Set(
    config.fields.filter((f) => f.badge).map((f) => f.name)
  );

  const columns = React.useMemo<ColumnDef<Row, unknown>[]>(() => {
    return config.columns.map((name) => {
      const field = config.fields.find((f) => f.name === name);
      const header =
        name === "externalId" ? "ID" : field?.label ?? name;
      return {
        accessorKey: name,
        header,
        filterFn: (row, id, val) => String(row.getValue(id) ?? "") === val,
        cell: ({ getValue }) => {
          const v = getValue() as string | number | null;
          if (v == null || v === "") return <span className="text-muted-foreground">—</span>;
          if (name === "externalId")
            return <span className="font-mono text-xs text-muted-foreground">{String(v)}</span>;
          if (badgeFields.has(name)) return <ValueBadge value={String(v)} />;
          if (name === config.titleField)
            return <span className="font-medium">{truncate(String(v), 70)}</span>;
          return <span className="text-sm">{truncate(String(v), 60)}</span>;
        },
      };
    });
  }, [config, badgeFields]);

  const facetFilters: FacetFilter[] = facets.map((f) => ({
    columnId: f.columnId,
    title: f.title,
    options: f.options,
  }));

  return (
    <DataTable
      columns={columns}
      data={rows}
      searchPlaceholder={`Search ${config.title.toLowerCase()}…`}
      globalKeys={config.searchKeys as (keyof Row)[]}
      facets={facetFilters}
      getHref={(r) => `${config.route}/${(r as Row).id}`}
      emptyTitle={`No ${config.title.toLowerCase()} yet`}
      emptyDescription="Create one or import the workbook to populate this view."
    />
  );
}
