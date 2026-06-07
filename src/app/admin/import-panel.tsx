"use client";

import * as React from "react";
import { toast } from "sonner";
import { FlaskConical, Database, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { runImportAction } from "./actions";
import type { ImportReport } from "@/server/import/importer";

export function ImportPanel() {
  const [pending, setPending] = React.useState<null | "dry" | "real">(null);
  const [reports, setReports] = React.useState<ImportReport[]>([]);
  const [includeV3, setIncludeV3] = React.useState(true);

  const run = async (dryRun: boolean) => {
    setPending(dryRun ? "dry" : "real");
    const res = await runImportAction({ dryRun, includeV3 });
    setPending(null);
    if (!res.ok) {
      toast.error(res.error ?? "Import failed");
      return;
    }
    setReports(res.reports);
    const t = res.reports.reduce(
      (a, r) => ({
        i: a.i + r.totals.imported,
        u: a.u + r.totals.updated,
        f: a.f + r.totals.failed,
      }),
      { i: 0, u: 0, f: 0 }
    );
    toast[t.f ? "warning" : "success"](
      `${dryRun ? "Dry-run" : "Import"} complete — ${t.i} imported, ${t.u} updated${t.f ? `, ${t.f} failed` : ""}`
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import workbook</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Imports are <span className="font-medium text-foreground">upsert-safe</span> —
          existing rows update by their workbook ID, no duplicates. Run a dry-run first to
          preview the report without writing.
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includeV3}
            onChange={(e) => setIncludeV3(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          Include Version 3 Master Plan enrichment (roadmap + seeded shorts)
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => run(true)} disabled={pending !== null}>
            {pending === "dry" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FlaskConical className="h-4 w-4" />
            )}
            Dry-run
          </Button>
          <Button variant="teal" onClick={() => run(false)} disabled={pending !== null}>
            {pending === "real" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Import to database
          </Button>
        </div>

        {reports.map((r) => (
          <div key={r.fileName} className="rounded-lg border bg-muted/40 p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              {r.dryRun && <Badge tone="review">dry-run</Badge>}
              <span className="truncate">{r.fileName}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {r.totals.imported} imported · {r.totals.updated} updated ·{" "}
                {r.totals.skipped} skipped · {r.totals.failed} failed
              </span>
            </div>
            <div className="max-h-44 overflow-y-auto">
              <table className="w-full text-xs">
                <tbody>
                  {r.sheets.map((s) => (
                    <tr key={s.sheet} className="border-b border-border/50 last:border-0">
                      <td className="py-1 pr-2 font-mono">{s.sheet}</td>
                      <td className="py-1 pr-2 text-right tabular-nums">+{s.imported}</td>
                      <td className="py-1 pr-2 text-right tabular-nums text-muted-foreground">
                        ~{s.updated}
                      </td>
                      <td className="py-1 text-muted-foreground">
                        {s.unknownColumns.length > 0 && (
                          <span className="text-review">
                            unknown: {s.unknownColumns.join(", ")}
                          </span>
                        )}
                        {s.unresolvedRefs.length > 0 && (
                          <span className="ml-2">unresolved refs: {s.unresolvedRefs.length}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
