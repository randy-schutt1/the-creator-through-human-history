"use client";

import { Table2, KanbanSquare } from "lucide-react";
import type { ModuleConfig } from "@/lib/modules";
import type { ModuleKey } from "@/server/schema";
import type { FacetFilter } from "@/components/data-table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ModuleTable } from "@/components/module/module-table";
import { Kanban } from "@/components/kanban";

type Row = Record<string, unknown>;

export function TableKanban({
  config,
  rows,
  facets,
  statusField,
  columns,
  badgeFields,
}: {
  config: ModuleConfig;
  rows: Row[];
  facets: FacetFilter[];
  statusField: string;
  columns: string[];
  badgeFields?: string[];
}) {
  return (
    <Tabs defaultValue="table">
      <TabsList>
        <TabsTrigger value="table" className="gap-1.5">
          <Table2 className="h-4 w-4" /> Table
        </TabsTrigger>
        <TabsTrigger value="board" className="gap-1.5">
          <KanbanSquare className="h-4 w-4" /> Board
        </TabsTrigger>
      </TabsList>
      <TabsContent value="table">
        <ModuleTable config={config} rows={rows} facets={facets} />
      </TabsContent>
      <TabsContent value="board">
        <Kanban
          module={config.key as ModuleKey}
          statusField={statusField}
          columns={columns}
          items={rows}
          titleField={config.titleField}
          route={config.route}
          badgeFields={badgeFields}
        />
      </TabsContent>
    </Tabs>
  );
}
