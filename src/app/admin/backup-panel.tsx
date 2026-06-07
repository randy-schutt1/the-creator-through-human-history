"use client";

import { Download, FileJson, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NoticeBox } from "@/components/ui/misc";

export function BackupPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup & export</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Data is local-first. Export a full snapshot before any large change. Backups never
          touch the original workbooks in <code className="text-xs">reference/</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="teal">
            <a href="/api/backup/json" download>
              <FileJson className="h-4 w-4" /> Download JSON backup
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/api/export/csv" download>
              <FileSpreadsheet className="h-4 w-4" /> Export CSV (zip)
            </a>
          </Button>
        </div>
        <NoticeBox tone="teal">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Restore replaces all data — it always asks for confirmation first.
          </span>
        </NoticeBox>
        <div className="text-xs text-muted-foreground">
          <Download className="mr-1 inline h-3 w-3" />
          CLI equivalents: <code>pnpm backup:json</code> · <code>pnpm export:csv</code>
        </div>
      </CardContent>
    </Card>
  );
}
