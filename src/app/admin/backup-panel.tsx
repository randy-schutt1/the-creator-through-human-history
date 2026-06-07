"use client";

import * as React from "react";
import { toast } from "sonner";
import { FileJson, FileSpreadsheet, ShieldCheck, Upload, Loader2, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NoticeBox } from "@/components/ui/misc";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter, DialogClose, DialogTrigger,
} from "@/components/ui/dialog";
import { restoreAction } from "./actions";

export function BackupPanel() {
  const [file, setFile] = React.useState<File | null>(null);
  const [pending, setPending] = React.useState(false);

  const onRestore = async () => {
    if (!file) return;
    setPending(true);
    try {
      const text = await file.text();
      const res = await restoreAction(text);
      if (!res.ok) toast.error(res.error ?? "Restore failed");
      else toast.success(`Restored ${res.restored} rows from backup`);
    } finally {
      setPending(false);
      setFile(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backup &amp; export</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Data is local-first. Export a full snapshot before any large change. Backups never
          touch the original workbooks in <code className="text-xs">reference/</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="teal">
            <a href="/api/backup/json" download>
              <FileJson className="h-4 w-4" /> JSON backup
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/api/export/csv" download>
              <FileSpreadsheet className="h-4 w-4" /> CSV (zip)
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href="/api/export/xlsx" download>
              <FileDown className="h-4 w-4" /> XLSX backup
            </a>
          </Button>
        </div>

        <div className="rounded-lg border p-3">
          <div className="mb-2 text-sm font-medium">Restore from JSON backup</div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm file:mr-2 file:rounded-md file:border file:border-input file:bg-background file:px-2 file:py-1 file:text-sm"
            />
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={!file || pending}>
                  {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  Restore
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Replace all data with this backup?</DialogTitle>
                  <DialogDescription>
                    Restoring <strong>replaces every record</strong> in the database with the
                    contents of the selected backup file. This cannot be undone. Make sure you have
                    a current export first.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="destructive" onClick={onRestore}>
                      Replace all data
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <NoticeBox tone="teal">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Reset locally by deleting <code className="text-xs">data/pglite/</code> and running{" "}
            <code className="text-xs">pnpm db:migrate &amp;&amp; pnpm db:seed</code>.
          </span>
        </NoticeBox>
        <div className="text-xs text-muted-foreground">
          CLI: <code>pnpm backup:json</code> · <code>pnpm export:csv</code>
        </div>
      </CardContent>
    </Card>
  );
}
