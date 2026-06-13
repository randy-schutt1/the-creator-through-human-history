"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { GripVertical } from "lucide-react";
import type { ModuleKey } from "@/server/schema";
import { ValueBadge } from "@/components/ui/badge";
import { truncate } from "@/lib/utils";
import { saveRecord } from "@/server/record-actions";

type Row = Record<string, unknown>;

export function Kanban({
  module,
  statusField,
  columns,
  items,
  titleField,
  route,
  badgeFields = [],
  onMove,
}: {
  module: ModuleKey;
  statusField: string;
  columns: string[];
  items: Row[];
  titleField: string;
  route: string;
  badgeFields?: string[];
  /**
   * Optional mover. Defaults to saveRecord, which rebuilds the whole record —
   * fine for full-form modules but DESTRUCTIVE for partial stage moves. Pass a
   * partial-update mover (e.g. setVideoStage) to update only the status column.
   */
  onMove?: (id: string, status: string) => Promise<{ ok: boolean; error?: string }>;
}) {
  const router = useRouter();
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [optimistic, setOptimistic] = React.useState<Record<string, string>>({});

  const statusOf = (r: Row) => optimistic[r.id as string] ?? (r[statusField] as string) ?? columns[0];

  const move = async (id: string, status: string) => {
    setOptimistic((o) => ({ ...o, [id]: status }));
    const res = onMove
      ? await onMove(id, status)
      : await saveRecord(module, id, { [statusField]: status });
    if (!res.ok) {
      toast.error(res.error ?? "Could not move card");
      setOptimistic((o) => {
        const n = { ...o };
        delete n[id];
        return n;
      });
      return;
    }
    toast.success(`Moved to ${status}`);
    router.refresh();
  };

  const grouped = (col: string) => items.filter((r) => statusOf(r) === col);
  const uncolumned = items.filter((r) => !columns.includes(statusOf(r)));

  return (
    <div className="flex gap-3 overflow-x-auto pb-3">
      {columns.map((col) => {
        const cards = grouped(col);
        return (
          <div
            key={col}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragId) move(dragId, col);
              setDragId(null);
            }}
            className="flex max-h-[70vh] w-72 shrink-0 flex-col rounded-xl border bg-muted/30"
          >
            <div className="flex items-center justify-between border-b px-3 py-2">
              <span className="text-sm font-medium">{col}</span>
              <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">
                {cards.length}
              </span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-2">
              {cards.map((r) => (
                <div
                  key={r.id as string}
                  draggable
                  onDragStart={() => setDragId(r.id as string)}
                  className="group rounded-lg border bg-card p-2.5 shadow-sm"
                >
                  <div className="flex items-start gap-1.5">
                    <GripVertical className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100" />
                    <Link href={`${route}/${r.id}`} className="text-sm font-medium hover:text-teal">
                      {truncate(String(r[titleField] ?? "Untitled"), 90)}
                    </Link>
                  </div>
                  {badgeFields.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1 pl-5">
                      {badgeFields.map((bf) =>
                        r[bf] ? <ValueBadge key={bf} value={String(r[bf])} /> : null
                      )}
                    </div>
                  )}
                </div>
              ))}
              {cards.length === 0 && (
                <p className="px-1 py-6 text-center text-xs text-muted-foreground">Empty</p>
              )}
            </div>
          </div>
        );
      })}
      {uncolumned.length > 0 && (
        <div className="w-72 shrink-0 rounded-xl border border-dashed bg-muted/20 p-2">
          <div className="px-1 pb-2 text-sm font-medium text-muted-foreground">Unassigned</div>
          {uncolumned.map((r) => (
            <div key={r.id as string} className="mb-2 rounded-lg border bg-card p-2.5">
              <Link href={`${route}/${r.id}`} className="text-sm font-medium hover:text-teal">
                {truncate(String(r[titleField] ?? "Untitled"), 90)}
              </Link>
              <div className="mt-1 text-xs text-muted-foreground">
                Status: {String(r[statusField] ?? "—")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
