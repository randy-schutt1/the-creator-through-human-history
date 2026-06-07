import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ValueBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/misc";
import { truncate } from "@/lib/utils";

type Row = Record<string, unknown>;

export type RelatedSpec = {
  route: string;
  rows: Row[];
  titleField: string;
  subtitleField?: string;
  badgeFields?: string[];
  emptyTitle?: string;
  emptyDescription?: string;
};

export function RelatedList({
  route, rows, titleField, subtitleField, badgeFields = [], emptyTitle, emptyDescription,
}: RelatedSpec) {
  if (!rows.length) {
    return (
      <EmptyState
        title={emptyTitle ?? "Nothing linked yet"}
        description={emptyDescription ?? "Linked records will appear here."}
      />
    );
  }
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {rows.map((r) => (
        <li key={r.id as string}>
          <Link
            href={`${route}/${r.id}`}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">
                {truncate(String(r[titleField] ?? r.externalId ?? "Untitled"), 90)}
              </div>
              {subtitleField && r[subtitleField] ? (
                <div className="truncate text-xs text-muted-foreground">
                  {String(r[subtitleField])}
                </div>
              ) : null}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {badgeFields.map((bf) =>
                r[bf] ? <ValueBadge key={bf} value={String(r[bf])} /> : null
              )}
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
