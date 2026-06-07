/**
 * Backup / export service. JSON backup is the canonical full snapshot;
 * CSV-per-module and restore round out the set.
 *
 * Rows are camelCase (the repository's app shape) — the JSON backup format is
 * camelCase and unchanged from the Drizzle era.
 */
import { newId, nowIso } from "@/server/db";
import { TABLES, type ModuleKey } from "@/server/schema";
import { tableRows, replaceAll, insertRecord } from "@/server/repositories";

/* eslint-disable @typescript-eslint/no-explicit-any */

export type JsonBackup = {
  format: "tcthh-backup";
  version: 1;
  exportedAt: string;
  tables: Record<string, any[]>;
};

const ALL_MODULES = Object.keys(TABLES) as ModuleKey[];

export async function exportAllJson(): Promise<JsonBackup> {
  const tables: Record<string, any[]> = {};
  for (const m of ALL_MODULES) {
    tables[m] = await tableRows(m);
  }
  tables["importHistory"] = await tableRows("importHistory");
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
  return toCsv(await tableRows(module));
}

/**
 * Restore from a JSON backup. Replaces each table's contents with the snapshot.
 * Guarded by a confirmation token at the call site.
 */
export async function restoreFromJson(backup: JsonBackup): Promise<{ restored: number }> {
  if (backup.format !== "tcthh-backup") throw new Error("Not a valid TCTHH backup file.");
  let restored = 0;
  for (const m of ALL_MODULES) {
    const rows = backup.tables[m] ?? [];
    await replaceAll(m, rows);
    restored += rows.length;
  }
  // import_history is informational; append a marker rather than wiping it.
  await insertRecord("importHistory", {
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
/* eslint-enable @typescript-eslint/no-explicit-any */
