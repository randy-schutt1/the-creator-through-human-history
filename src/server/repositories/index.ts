/**
 * Repository layer — the ONLY path the app uses to touch the database.
 * UI and route code never import the backend client directly (keeps the
 * Supabase wiring confined to the db + schema modules).
 *
 * Rows cross this boundary in **camelCase** (app shape). Translation to/from the
 * snake_case Supabase columns happens here via the column maps in @/server/schema.
 */
import { getBackend } from "@/server/db";
import { newId, nowIso } from "@/server/db";
import { TABLE_META, REVERSE_COLUMNS, type ModuleKey } from "@/server/schema";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

// ── camel ↔ snake mapping ─────────────────────────────────────────────────────
function cols(tableKey: string): Record<string, string> {
  const meta = TABLE_META[tableKey];
  if (!meta) throw new Error(`Unknown table: ${tableKey}`);
  return meta.columns;
}
/** App field (camel) → DB column (snake); unknown keys pass through unchanged. */
function dbCol(tableKey: string, field: string): string {
  return cols(tableKey)[field] ?? field;
}
/** camelCase record → snake_case DB row. */
function toDb(tableKey: string, obj: Row): Row {
  const c = cols(tableKey);
  const out: Row = {};
  for (const [k, v] of Object.entries(obj)) out[c[k] ?? k] = v;
  return out;
}
/** snake_case DB row → camelCase app record. */
function fromDb(tableKey: string, row: Row): Row {
  const rev = REVERSE_COLUMNS[tableKey] ?? {};
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) out[rev[k] ?? k] = v;
  return out;
}

// ── Core reads ────────────────────────────────────────────────────────────────
export async function listAll(module: ModuleKey): Promise<Row[]> {
  const c = cols(module);
  const orderCol = c.updatedAt ?? c.id;
  const rows = await getBackend().all(module, { col: orderCol, ascending: false });
  return rows.map((r) => fromDb(module, r));
}

export async function getById(module: ModuleKey, id: string): Promise<Row | null> {
  const row = await getBackend().byId(module, id);
  return row ? fromDb(module, row) : null;
}

export async function getByExternalId(
  module: ModuleKey,
  externalId: string
): Promise<Row | null> {
  const rows = await getBackend().where(module, dbCol(module, "externalId"), externalId);
  return rows[0] ? fromDb(module, rows[0]) : null;
}

export async function listWhere(
  module: ModuleKey,
  column: string,
  value: string
): Promise<Row[]> {
  if (!cols(module)[column]) return [];
  const rows = await getBackend().where(module, dbCol(module, column), value);
  return rows.map((r) => fromDb(module, r));
}

/** Rows whose JSON-array column contains the given id (e.g. entities.relatedTopicIds). */
export async function listWhereJsonContains(
  module: ModuleKey,
  column: string,
  id: string
): Promise<Row[]> {
  const rows = await listAll(module);
  return rows.filter((r) => {
    const raw = r[column];
    if (!raw) return false;
    try {
      return (JSON.parse(raw) as string[]).includes(id);
    } catch {
      return false;
    }
  });
}

export async function getManyByIds(module: ModuleKey, ids: string[]): Promise<Row[]> {
  if (!ids.length) return [];
  const rows = await getBackend().whereIn(module, "id", ids);
  return rows.map((r) => fromDb(module, r));
}

// ── Writes ────────────────────────────────────────────────────────────────────
export async function createRow(module: ModuleKey, data: Row): Promise<Row> {
  const row = { ...data, id: data.id ?? newId(), createdAt: nowIso(), updatedAt: nowIso() };
  await getBackend().insert(module, [toDb(module, row)]);
  return row;
}

export async function updateRow(module: ModuleKey, id: string, data: Row): Promise<void> {
  const { id: _omit, createdAt: _c, ...rest } = data;
  void _omit;
  void _c;
  await getBackend().updateById(module, id, toDb(module, { ...rest, updatedAt: nowIso() }));
}

export async function deleteRow(module: ModuleKey, id: string): Promise<void> {
  await getBackend().deleteById(module, id);
}

// ── Raw helpers used by the importer & backup (no timestamp injection) ─────────
/** Insert a record whose id/timestamps are already set (importer pass). */
export async function insertRecord(tableKey: string, record: Row): Promise<void> {
  await getBackend().insert(tableKey, [toDb(tableKey, record)]);
}
/** Update by id with a pre-built patch (camelCase). */
export async function updateRecord(tableKey: string, id: string, patch: Row): Promise<void> {
  await getBackend().updateById(tableKey, id, toDb(tableKey, patch));
}
/** All rows of any physical table as camelCase records (used by backup/export). */
export async function tableRows(tableKey: string): Promise<Row[]> {
  const rows = await getBackend().all(tableKey);
  return rows.map((r) => fromDb(tableKey, r));
}
/** Replace a table's contents wholesale (used by JSON restore). */
export async function replaceAll(tableKey: string, rows: Row[]): Promise<void> {
  const backend = getBackend();
  await backend.deleteAll(tableKey);
  if (rows.length) await backend.insert(tableKey, rows.map((r) => toDb(tableKey, r)));
}

// ── Counts / aggregates ───────────────────────────────────────────────────────
export async function countRows(module: ModuleKey): Promise<number> {
  return getBackend().count(module);
}

/** Group-by count for a column (drives dashboard charts + facets). */
export async function countByColumn(
  module: ModuleKey,
  column: string
): Promise<{ name: string; value: number }[]> {
  if (!cols(module)[column]) return [];
  const rows = await listAll(module);
  const counts = new Map<string, number>();
  for (const r of rows) {
    const v = r[column];
    if (v == null || v === "") continue;
    const name = String(v);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/** Distinct non-empty values of a column (for filter facets when no lookup exists). */
export async function distinctValues(module: ModuleKey, column: string): Promise<string[]> {
  const rows = await countByColumn(module, column);
  return rows.map((r) => r.name);
}

// ── Full-text search ──────────────────────────────────────────────────────────
/**
 * FTS over a module's `search_vector` column. Returns camelCase rows, or `null`
 * when the backend has no FTS (in-memory tests) or the query errors — callers
 * then fall back to word-match.
 */
export async function ftsSearch(module: ModuleKey, query: string): Promise<Row[] | null> {
  const backend = getBackend();
  if (!backend.textSearch) return null;
  try {
    const rows = await backend.textSearch(module, query);
    return rows.map((r) => fromDb(module, r));
  } catch {
    return null;
  }
}

// ── Lookups ───────────────────────────────────────────────────────────────────
export async function lookupValues(category: string): Promise<string[]> {
  const rows = await getBackend().where("lookups", dbCol("lookups", "category"), category);
  return rows
    .map((r) => fromDb("lookups", r))
    .filter((r) => r.active !== 0)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((r) => r.value as string);
}

export async function allLookups(): Promise<Record<string, string[]>> {
  const rows = (await getBackend().all("lookups")).map((r) => fromDb("lookups", r));
  const out: Record<string, string[]> = {};
  for (const r of rows) {
    (out[r.category] ??= []).push(r.value);
  }
  return out;
}

// ── Import history ──────────────────────────────────────────────────────────
export async function importHistoryList(): Promise<Row[]> {
  const rows = await getBackend().all("importHistory", {
    col: dbCol("importHistory", "importedAt"),
    ascending: false,
  });
  return rows.map((r) => fromDb("importHistory", r));
}

/** Resolve a topic id → its display name (for relation columns). */
export async function topicNameMap(): Promise<Map<string, string>> {
  const rows = await listAll("topics");
  const m = new Map<string, string>();
  for (const r of rows) m.set(r.id, r.topic ?? r.externalId ?? r.id);
  return m;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
