/**
 * Repository layer — the ONLY path the app uses to touch the database.
 * UI and route code never import the Drizzle client directly (keeps the future
 * Postgres swap to the db + schema modules only).
 */
import { eq, desc, sql, inArray } from "drizzle-orm";
import { getDb, newId, nowIso } from "@/server/db";
import { TABLES, type ModuleKey, lookups, importHistory } from "@/server/schema";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

function table(module: ModuleKey): any {
  return TABLES[module];
}

export async function listAll(module: ModuleKey): Promise<Row[]> {
  const db = getDb();
  const t = table(module);
  const orderCol = t.updatedAt ?? t.id;
  return db.select().from(t).orderBy(desc(orderCol)) as Promise<Row[]>;
}

export async function getById(module: ModuleKey, id: string): Promise<Row | null> {
  const db = getDb();
  const t = table(module);
  const rows = (await db.select().from(t).where(eq(t.id, id)).limit(1)) as Row[];
  return rows[0] ?? null;
}

export async function getByExternalId(
  module: ModuleKey,
  externalId: string
): Promise<Row | null> {
  const db = getDb();
  const t = table(module);
  const rows = (await db
    .select()
    .from(t)
    .where(eq(t.externalId, externalId))
    .limit(1)) as Row[];
  return rows[0] ?? null;
}

export async function listWhere(
  module: ModuleKey,
  column: string,
  value: string
): Promise<Row[]> {
  const db = getDb();
  const t = table(module);
  if (!t[column]) return [];
  return db.select().from(t).where(eq(t[column], value)) as Promise<Row[]>;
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
  const db = getDb();
  const t = table(module);
  return db.select().from(t).where(inArray(t.id, ids)) as Promise<Row[]>;
}

export async function createRow(module: ModuleKey, data: Row): Promise<Row> {
  const db = getDb();
  const t = table(module);
  const row = { ...data, id: data.id ?? newId(), createdAt: nowIso(), updatedAt: nowIso() };
  await db.insert(t).values(row as any);
  return row;
}

export async function updateRow(module: ModuleKey, id: string, data: Row): Promise<void> {
  const db = getDb();
  const t = table(module);
  const { id: _omit, createdAt: _c, ...rest } = data;
  void _omit; void _c;
  await db.update(t).set({ ...rest, updatedAt: nowIso() } as any).where(eq(t.id, id));
}

export async function deleteRow(module: ModuleKey, id: string): Promise<void> {
  const db = getDb();
  const t = table(module);
  await db.delete(t).where(eq(t.id, id));
}

export async function countRows(module: ModuleKey): Promise<number> {
  const db = getDb();
  const t = table(module);
  const r = (await db.select({ n: sql<number>`count(*)` }).from(t)) as { n: number }[];
  return Number(r[0]?.n ?? 0);
}

/** Group-by count for a column (drives dashboard charts + facets). */
export async function countByColumn(
  module: ModuleKey,
  column: string
): Promise<{ name: string; value: number }[]> {
  const db = getDb();
  const t = table(module);
  const col = t[column];
  if (!col) return [];
  const rows = (await db
    .select({ name: col, value: sql<number>`count(*)` })
    .from(t)
    .groupBy(col)) as { name: string | null; value: number }[];
  return rows
    .filter((r) => r.name)
    .map((r) => ({ name: String(r.name), value: Number(r.value) }))
    .sort((a, b) => b.value - a.value);
}

/** Distinct non-empty values of a column (for filter facets when no lookup exists). */
export async function distinctValues(module: ModuleKey, column: string): Promise<string[]> {
  const rows = await countByColumn(module, column);
  return rows.map((r) => r.name);
}

// ── Lookups ───────────────────────────────────────────────────────────────────
export async function lookupValues(category: string): Promise<string[]> {
  const db = getDb();
  const rows = (await db
    .select()
    .from(lookups)
    .where(eq(lookups.category, category))) as Row[];
  return rows
    .filter((r) => r.active !== 0)
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((r) => r.value as string);
}

export async function allLookups(): Promise<Record<string, string[]>> {
  const db = getDb();
  const rows = (await db.select().from(lookups)) as Row[];
  const out: Record<string, string[]> = {};
  for (const r of rows) {
    (out[r.category] ??= []).push(r.value);
  }
  return out;
}

// ── Import history ──────────────────────────────────────────────────────────
export async function importHistoryList(): Promise<Row[]> {
  const db = getDb();
  return db
    .select()
    .from(importHistory)
    .orderBy(desc(importHistory.importedAt)) as Promise<Row[]>;
}

/** Resolve a topic id → its display name (for relation columns). */
export async function topicNameMap(): Promise<Map<string, string>> {
  const rows = await listAll("topics");
  const m = new Map<string, string>();
  for (const r of rows) m.set(r.id, r.topic ?? r.externalId ?? r.id);
  return m;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
