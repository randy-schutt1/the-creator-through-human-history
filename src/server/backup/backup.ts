/**
 * Backup / export service. JSON backup is the canonical full snapshot;
 * CSV-per-module and restore are added in Phase 6.
 */
import { getDb, newId, nowIso } from "@/server/db";
import { TABLES, type ModuleKey, lookups, importHistory } from "@/server/schema";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type JsonBackup = {
  format: "tcthh-backup";
  version: 1;
  exportedAt: string;
  tables: Record<string, any[]>;
};

const ALL_MODULES = Object.keys(TABLES) as ModuleKey[];

export async function exportAllJson(): Promise<JsonBackup> {
  const db = getDb();
  const tables: Record<string, any[]> = {};
  for (const m of ALL_MODULES) {
    tables[m] = (await db.select().from(TABLES[m] as any)) as any[];
  }
  tables["importHistory"] = (await db.select().from(importHistory)) as any[];
  return {
    format: "tcthh-backup",
    version: 1,
    exportedAt: nowIso(),
    tables,
  };
}

export function toCsv(rows: any[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v: any) => {
    if (v == null) return "";
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = cols.join(",");
  const body = rows.map((r) => cols.map((c) => esc(r[c])).join(",")).join("\n");
  return head + "\n" + body;
}

export async function moduleCsv(module: ModuleKey): Promise<string> {
  const db = getDb();
  const rows = (await db.select().from(TABLES[module] as any)) as any[];
  return toCsv(rows);
}

/**
 * Restore from a JSON backup. Replaces each table's contents with the snapshot.
 * Guarded by a confirmation token at the call site.
 */
export async function restoreFromJson(backup: JsonBackup): Promise<{ restored: number }> {
  if (backup.format !== "tcthh-backup") throw new Error("Not a valid TCTHH backup file.");
  const db = getDb();
  let restored = 0;
  for (const m of ALL_MODULES) {
    const t = TABLES[m] as any;
    const rows = backup.tables[m] ?? [];
    await db.delete(t);
    for (const r of rows) {
      await db.insert(t).values(r as any);
      restored++;
    }
  }
  // import_history is informational; append a marker rather than wiping it.
  await db.insert(importHistory).values({
    id: newId(),
    fileName: "(restore from JSON backup)",
    importedAt: nowIso(),
    dryRun: 0,
    importedCount: restored,
    updatedCount: 0,
    skippedCount: 0,
    errorCount: 0,
    reportJson: JSON.stringify({ restoredFrom: backup.exportedAt }),
  });
  return { restored };
}

void lookups;
/* eslint-enable @typescript-eslint/no-explicit-any */
