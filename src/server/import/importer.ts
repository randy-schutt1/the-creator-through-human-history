/**
 * Deterministic workbook importer (build prompt §9).
 *
 *  - Detects each sheet by exact name, validates headers.
 *  - Two passes: (1) upsert every row by its workbook key, building
 *    externalId → internal-uuid maps; (2) resolve relation columns.
 *  - Upsert (no duplicate imports), dry-run mode, unknown-column logging.
 *  - Produces a structured ImportReport persisted to import_history.
 */
import * as XLSX from "xlsx";
import fs from "node:fs";
import { eq, and } from "drizzle-orm";
import { getDb, newId, nowIso } from "@/server/db";
import { TABLES, type ModuleKey, importHistory } from "@/server/schema";
import { SHEET_MAPS, REFERENCE_ONLY_SHEETS, type SheetMap } from "@/server/import/mapping";

export type SheetReport = {
  sheet: string;
  module: ModuleKey;
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  missingHeaders: string[];
  unknownColumns: string[];
  unresolvedRefs: string[];
  notes: string[];
};

export type ImportReport = {
  fileName: string;
  importedAt: string;
  dryRun: boolean;
  totals: { imported: number; updated: number; skipped: number; failed: number };
  sheets: SheetReport[];
  unrecognizedSheets: string[];
};

type RowObj = Record<string, unknown>;

function cellStr(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

/** Read a sheet into header + row objects, locating the real header row. */
function readSheet(
  ws: XLSX.WorkSheet,
  map: SheetMap
): { headers: string[]; rows: RowObj[] } {
  const grid: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    blankrows: false,
    defval: null,
    raw: false,
  });
  const expected = new Set(
    [map.idHeader, ...map.columns.map((c) => c.header)].filter(Boolean) as string[]
  );
  // Header row = first row that contains at least one expected header.
  let headerIdx = grid.findIndex((row) =>
    row.some((cell) => cell != null && expected.has(String(cell).trim()))
  );
  if (headerIdx === -1) headerIdx = 0;
  const headers = (grid[headerIdx] ?? []).map((c) => (c == null ? "" : String(c).trim()));
  const rows: RowObj[] = [];
  for (let i = headerIdx + 1; i < grid.length; i++) {
    const raw = grid[i];
    if (!raw || raw.every((c) => c == null || String(c).trim() === "")) continue;
    const obj: RowObj = {};
    headers.forEach((h, j) => {
      if (h) obj[h] = raw[j];
    });
    rows.push(obj);
  }
  return { headers, rows };
}

function splitRefs(value: string): string[] {
  return value
    .split(/[,;/]|\s{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function importWorkbook(
  filePath: string,
  opts: { dryRun?: boolean } = {}
): Promise<ImportReport> {
  const dryRun = !!opts.dryRun;
  const db = getDb();
  const wb = XLSX.read(fs.readFileSync(filePath), { type: "buffer", cellDates: false });
  const fileName = filePath.split("/").pop() ?? filePath;

  const report: ImportReport = {
    fileName,
    importedAt: nowIso(),
    dryRun,
    totals: { imported: 0, updated: 0, skipped: 0, failed: 0 },
    sheets: [],
    unrecognizedSheets: [],
  };

  // externalId → internal uuid, per module (built in pass 1, used in pass 2).
  const idMaps: Record<string, Map<string, string>> = {};
  for (const key of Object.keys(TABLES)) idMaps[key] = new Map();

  // Track unrecognized sheets.
  const knownSheets = new Set([
    ...SHEET_MAPS.map((m) => m.sheet),
    ...REFERENCE_ONLY_SHEETS,
  ]);
  for (const name of wb.SheetNames) {
    if (!knownSheets.has(name)) report.unrecognizedSheets.push(name);
  }

  // Pre-load existing keys so upsert can detect inserts vs updates.
  const existing: Record<string, Map<string, string>> = {};
  for (const key of Object.keys(TABLES)) existing[key] = new Map();
  for (const map of SHEET_MAPS) {
    const table = TABLES[map.module] as unknown as Record<string, unknown>;
    const rows = (await db.select().from(table as never)) as RowObj[];
    for (const r of rows) {
      if (map.module === "lookups") {
        existing[map.module].set(`${r.category}::${r.value}`, r.id as string);
      } else if (r.externalId) {
        existing[map.module].set(String(r.externalId), r.id as string);
      }
    }
  }

  type Pending = {
    map: SheetMap;
    id: string;
    record: RowObj;
    relCols: { field: string; table: ModuleKey; multi: boolean; raw: string }[];
    sheetReport: SheetReport;
  };
  const pending: Pending[] = [];

  // ── PASS 1: upsert scalar fields, build id maps ─────────────────────────────
  for (const map of SHEET_MAPS) {
    const ws = wb.Sheets[map.sheet];
    const sr: SheetReport = {
      sheet: map.sheet,
      module: map.module,
      imported: 0, updated: 0, skipped: 0, failed: 0,
      missingHeaders: [], unknownColumns: [], unresolvedRefs: [], notes: [],
    };
    if (!ws) {
      sr.notes.push("Sheet not found in workbook — skipped.");
      report.sheets.push(sr);
      continue;
    }
    const { headers, rows } = readSheet(ws, map);

    // Header validation.
    const expected = [map.idHeader, ...map.columns.map((c) => c.header)].filter(
      Boolean
    ) as string[];
    const headerSet = new Set(headers.filter(Boolean));
    sr.missingHeaders = expected.filter((h) => !headerSet.has(h));
    sr.unknownColumns = headers.filter((h) => h && !expected.includes(h));

    for (const row of rows) {
      try {
        // Resolve the workbook key.
        let externalId: string | null = null;
        let lookupKey: string | null = null;
        if (map.keyStrategy === "externalId") {
          externalId = cellStr(row[map.idHeader!]);
          if (!externalId) {
            sr.skipped++;
            continue;
          }
        } else if (map.keyStrategy === "roadmapWeek") {
          const wk = cellStr(row["Week"]);
          if (!wk) {
            sr.skipped++;
            continue;
          }
          externalId = `WK-${String(wk).padStart(3, "0")}`;
        } else if (map.keyStrategy === "lookup") {
          const cat = cellStr(row["Category"]);
          const val = cellStr(row["Value"]);
          if (!cat || !val) {
            sr.skipped++;
            continue;
          }
          lookupKey = `${cat}::${val}`;
        }

        const keyForExisting = lookupKey ?? externalId!;
        const existingId = existing[map.module].get(keyForExisting);
        const id = existingId ?? newId();
        const isUpdate = !!existingId;

        // Build scalar record (relations deferred to pass 2).
        const record: RowObj = { id, updatedAt: nowIso() };
        if (!isUpdate) record.createdAt = nowIso();
        if (externalId) record.externalId = externalId;
        const relCols: Pending["relCols"] = [];

        for (const col of map.columns) {
          const raw = cellStr(row[col.header]);
          if (col.rel) {
            if (raw) relCols.push({ field: col.field, table: col.rel.table, multi: !!col.rel.multi, raw });
            continue;
          }
          if (col.int) {
            const n = raw == null ? null : Number(String(raw).replace(/[^0-9.-]/g, ""));
            record[col.field] = Number.isFinite(n as number) ? n : null;
          } else {
            record[col.field] = raw;
          }
        }

        // Register id map for relation resolution by external id.
        if (externalId) idMaps[map.module].set(externalId, id);
        if (lookupKey) idMaps[map.module].set(lookupKey, id);

        if (isUpdate) sr.updated++;
        else sr.imported++;

        pending.push({ map, id, record, relCols, sheetReport: sr });
        // Also update the existing map so duplicate rows in-file upsert, not double-insert.
        existing[map.module].set(keyForExisting, id);
      } catch (e) {
        sr.failed++;
        sr.notes.push(`Row error: ${(e as Error).message}`);
      }
    }
    report.sheets.push(sr);
  }

  // ── PASS 2: resolve relations ──────────────────────────────────────────────
  for (const p of pending) {
    for (const rc of p.relCols) {
      const fromMap = idMaps[rc.table];
      if (rc.multi) {
        const refs = splitRefs(rc.raw);
        const resolved: string[] = [];
        for (const ref of refs) {
          const uuid = fromMap.get(ref);
          if (uuid) resolved.push(uuid);
          else p.sheetReport.unresolvedRefs.push(`${rc.field}:${ref}`);
        }
        p.record[rc.field] = resolved.length ? JSON.stringify(resolved) : null;
      } else {
        const uuid = fromMap.get(rc.raw);
        if (uuid) p.record[rc.field] = uuid;
        else {
          p.record[rc.field] = null;
          p.sheetReport.unresolvedRefs.push(`${rc.field}:${rc.raw}`);
        }
      }
    }
  }

  // ── WRITE (skipped entirely in dry-run) ─────────────────────────────────────
  if (!dryRun) {
    for (const p of pending) {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const table = TABLES[p.map.module] as any;
      const isInsert = "createdAt" in p.record; // createdAt is only set for new rows
      if (isInsert) {
        await db.insert(table).values(p.record as any);
      } else {
        await db.update(table).set(p.record as any).where(eq(table.id, p.record.id));
      }
      /* eslint-enable @typescript-eslint/no-explicit-any */
    }
  }

  // Totals.
  for (const s of report.sheets) {
    report.totals.imported += s.imported;
    report.totals.updated += s.updated;
    report.totals.skipped += s.skipped;
    report.totals.failed += s.failed;
  }

  // Persist import history (dry-runs are recorded too, for the audit trail).
  await db.insert(importHistory).values({
    id: newId(),
    fileName,
    importedAt: report.importedAt,
    dryRun: dryRun ? 1 : 0,
    importedCount: report.totals.imported,
    updatedCount: report.totals.updated,
    skippedCount: report.totals.skipped,
    errorCount: report.totals.failed,
    reportJson: JSON.stringify(report),
  });

  void and;
  return report;
}
