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
import { newId, nowIso } from "@/server/db";
import { TABLES, type ModuleKey } from "@/server/schema";
import { listAll, insertRecord, updateRecord } from "@/server/repositories";
import {
  SHEET_MAPS, VIDEO_SHEET_MAPS, REFERENCE_ONLY_SHEETS,
  type SheetMap, type VideoSheetMap,
} from "@/server/import/mapping";
import {
  buildVideoFromShort, buildVideoFromIdea, buildVideoFromLongform,
  indexVideosBySourceExt, vidSequencer, importProvenance,
} from "@/server/import/video-merge";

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
    ...VIDEO_SHEET_MAPS.map((m) => m.sheet),
    ...REFERENCE_ONLY_SHEETS,
  ]);
  for (const name of wb.SheetNames) {
    if (!knownSheets.has(name)) report.unrecognizedSheets.push(name);
  }

  // Pre-load existing keys so upsert can detect inserts vs updates.
  const existing: Record<string, Map<string, string>> = {};
  for (const key of Object.keys(TABLES)) existing[key] = new Map();
  for (const map of SHEET_MAPS) {
    const rows = (await listAll(map.module)) as RowObj[];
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
      const isInsert = "createdAt" in p.record; // createdAt is only set for new rows
      if (isInsert) {
        await insertRecord(p.map.module, p.record);
      } else {
        await updateRecord(p.map.module, p.record.id as string, p.record);
      }
    }
  }

  // ── VIDEO SHEETS: merge ideas/shorts/longform into `videos` (DL-009) ─────────
  // Runs after the generic write so this-run topics are resolvable both via the
  // in-memory id maps and (on a full import) from the DB.
  const videoReports = await importVideoSheets(wb, { dryRun, topicExtToId: idMaps["topics"] });
  for (const vr of videoReports) report.sheets.push(vr);

  // Totals.
  for (const s of report.sheets) {
    report.totals.imported += s.imported;
    report.totals.updated += s.updated;
    report.totals.skipped += s.skipped;
    report.totals.failed += s.failed;
  }

  // Persist import history (dry-runs are recorded too, for the audit trail).
  await insertRecord("importHistory", {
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

  return report;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type VideoSrcRow = Record<string, any> & { externalId: string };

/**
 * Merge the workbook's Content Ideas / Shorts / Long-Form sheets into the
 * unified `videos` table (DL-009): a short merges with its linked idea, ideas
 * not referenced by any short become standalone videos, and long-form rows map
 * related shorts to the new video ids. Idempotent — reconciled by source
 * external id embedded in `videos.migratedFrom`, so it updates the rows the
 * one-time migration created rather than duplicating them.
 */
async function importVideoSheets(
  wb: XLSX.WorkBook,
  opts: { dryRun: boolean; topicExtToId: Map<string, string> }
): Promise<SheetReport[]> {
  const { dryRun } = opts;

  // Topic resolver: this-run ids overlaid on existing DB topics (robust for a
  // video-only re-import where the topics sheet isn't present).
  const topicExtToId = new Map<string, string>();
  for (const t of await listAll("topics")) {
    if (t.externalId) topicExtToId.set(String(t.externalId), t.id as string);
  }
  for (const [ext, id] of opts.topicExtToId) topicExtToId.set(ext, id);

  // Existing videos → reconciliation index + id sequencer.
  const existingVideos = await listAll("videos");
  const extIndex = indexVideosBySourceExt(existingVideos);
  const nextExt = vidSequencer(existingVideos);

  const reportByKind: Record<string, SheetReport> = {};
  for (const map of VIDEO_SHEET_MAPS) {
    reportByKind[map.kind] = {
      sheet: map.sheet, module: "videos",
      imported: 0, updated: 0, skipped: 0, failed: 0,
      missingHeaders: [], unknownColumns: [], unresolvedRefs: [], notes: [],
    };
  }

  // Read a video sheet into camelCase source rows (header→field, int coercion).
  const read = (map: VideoSheetMap): VideoSrcRow[] => {
    const ws = wb.Sheets[map.sheet];
    const sr = reportByKind[map.kind];
    if (!ws) { sr.notes.push("Sheet not found — skipped."); return []; }
    const { headers, rows } = readSheet(ws, map);
    const expected = [map.idHeader!, ...map.columns.map((c) => c.header)];
    const headerSet = new Set(headers.filter(Boolean));
    sr.missingHeaders = expected.filter((h) => !headerSet.has(h));
    sr.unknownColumns = headers.filter((h) => h && !expected.includes(h));
    const out: VideoSrcRow[] = [];
    for (const row of rows) {
      const ext = cellStr(row[map.idHeader!]);
      if (!ext) { sr.skipped++; continue; }
      const obj: Record<string, any> = { externalId: ext };
      for (const col of map.columns) {
        const raw = cellStr(row[col.header]);
        obj[col.field] = col.int
          ? (raw == null ? null : Number(String(raw).replace(/[^0-9.-]/g, "")))
          : raw;
      }
      out.push(obj as VideoSrcRow);
    }
    return out;
  };

  const ideaMap = VIDEO_SHEET_MAPS.find((m) => m.kind === "idea")!;
  const shortMap = VIDEO_SHEET_MAPS.find((m) => m.kind === "short")!;
  const lfMap = VIDEO_SHEET_MAPS.find((m) => m.kind === "longform")!;
  const ideas = read(ideaMap);
  const shorts = read(shortMap);
  const longform = read(lfMap);

  const ideaByExt = new Map<string, VideoSrcRow>();
  for (const i of ideas) ideaByExt.set(i.externalId, i);

  // Resolve topicId external → internal (mutates rows; logs unresolved).
  const resolveTopic = (row: VideoSrcRow, sr: SheetReport) => {
    const ext = row.topicId == null ? null : String(row.topicId);
    if (!ext) { row.topicId = null; return; }
    const id = topicExtToId.get(ext);
    if (id) row.topicId = id;
    else { row.topicId = null; sr.unresolvedRefs.push(`topicId:${ext}`); }
  };
  for (const i of ideas) resolveTopic(i, reportByKind.idea);
  for (const s of shorts) resolveTopic(s, reportByKind.short);
  for (const l of longform) resolveTopic(l, reportByKind.longform);

  // Upsert a video: reconcile by any source ext key; preserve identity on update.
  const upsert = async (
    sr: SheetReport,
    matchExts: (string | undefined | null)[],
    content: Record<string, any>,
    provenance: string
  ): Promise<string> => {
    const existingId = matchExts.map((e) => (e ? extIndex.get(e) : undefined)).find(Boolean);
    if (existingId) {
      if (!dryRun) await updateRecord("videos", existingId, { ...content, updatedAt: nowIso() });
      sr.updated++;
      for (const e of matchExts) if (e) extIndex.set(e, existingId); // keep map current
      return existingId;
    }
    const id = newId();
    const record = {
      id, externalId: nextExt(), migratedFrom: provenance,
      createdAt: nowIso(), updatedAt: nowIso(), ...content,
    };
    if (!dryRun) await insertRecord("videos", record);
    for (const e of matchExts) if (e) extIndex.set(e, id);
    sr.imported++;
    return id;
  };

  const referencedIdeaExts = new Set(shorts.map((s) => s.ideaId).filter(Boolean).map(String));
  const shortExtToVideoId = new Map<string, string>();

  // Shorts (merged with their linked idea).
  for (const s of shorts) {
    try {
      const ideaExt = s.ideaId == null ? null : String(s.ideaId);
      const idea = ideaExt ? ideaByExt.get(ideaExt) : null;
      const vid = await upsert(
        reportByKind.short,
        [s.externalId, idea?.externalId],
        buildVideoFromShort(s, idea),
        importProvenance({ short: s.externalId, idea: idea?.externalId })
      );
      shortExtToVideoId.set(s.externalId, vid);
    } catch (e) {
      reportByKind.short.failed++;
      reportByKind.short.notes.push(`Row ${s.externalId}: ${(e as Error).message}`);
    }
  }

  // Standalone ideas (not referenced by any short).
  for (const idea of ideas) {
    if (referencedIdeaExts.has(idea.externalId)) continue;
    try {
      await upsert(
        reportByKind.idea,
        [idea.externalId],
        buildVideoFromIdea(idea),
        importProvenance({ idea: idea.externalId })
      );
    } catch (e) {
      reportByKind.idea.failed++;
      reportByKind.idea.notes.push(`Row ${idea.externalId}: ${(e as Error).message}`);
    }
  }

  // Long-form (related shorts remapped to the new video ids).
  for (const lf of longform) {
    try {
      const raw = lf.relatedShortIds == null ? "" : String(lf.relatedShortIds);
      const refs = raw ? splitRefs(raw) : [];
      const mapped: string[] = [];
      for (const r of refs) {
        const vid = shortExtToVideoId.get(r) ?? extIndex.get(r);
        if (vid) mapped.push(vid);
        else reportByKind.longform.unresolvedRefs.push(`relatedShortIds:${r}`);
      }
      await upsert(
        reportByKind.longform,
        [lf.externalId],
        buildVideoFromLongform(lf, mapped.length ? JSON.stringify(mapped) : null),
        importProvenance({ longform: lf.externalId })
      );
    } catch (e) {
      reportByKind.longform.failed++;
      reportByKind.longform.notes.push(`Row ${lf.externalId}: ${(e as Error).message}`);
    }
  }

  return VIDEO_SHEET_MAPS.map((m) => reportByKind[m.kind]);
}
/* eslint-enable @typescript-eslint/no-explicit-any */
