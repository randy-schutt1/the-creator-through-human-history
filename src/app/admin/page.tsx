import { DatabaseBackup } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/ui/misc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ImportPanel } from "./import-panel";
import { BackupPanel } from "./backup-panel";
import { importHistoryList } from "@/server/repositories";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const history = await importHistoryList();

  return (
    <>
      <PageHeader
        title="Import & Backup"
        description="Seed the database from the workbooks, review import history, and export safe backups. Original source files are never modified."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <ImportPanel />
        <BackupPanel />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Import history</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <EmptyState
              icon={DatabaseBackup}
              title="No imports yet"
              description="Run an import above to populate the database from the workbook."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>When</TableHead>
                  <TableHead>File</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead className="text-right">Imported</TableHead>
                  <TableHead className="text-right">Updated</TableHead>
                  <TableHead className="text-right">Skipped</TableHead>
                  <TableHead className="text-right">Errors</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((h) => (
                  <TableRow key={h.id}>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(h.importedAt)}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-sm">
                      {h.fileName}
                    </TableCell>
                    <TableCell>
                      {h.dryRun ? (
                        <Badge tone="review">dry-run</Badge>
                      ) : (
                        <Badge tone="verified">applied</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{h.importedCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.updatedCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{h.skippedCount}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {h.errorCount > 0 ? (
                        <span className="text-blocked">{h.errorCount}</span>
                      ) : (
                        h.errorCount
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
