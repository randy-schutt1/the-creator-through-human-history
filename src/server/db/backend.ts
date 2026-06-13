/**
 * Storage backend abstraction.
 *
 * The repository layer talks to a tiny `Backend` interface (snake_case rows,
 * keyed by table id). Two implementations exist:
 *
 *  - {@link SupabaseBackend}  production / dev — supabase-js against the `tcthh`
 *    schema, server-side only, using the service-role key (bypasses RLS).
 *  - {@link InMemoryBackend}  tests — an offline in-memory store with the same
 *    semantics, so the suite never needs a database or network.
 *
 * All snake↔camel translation happens one level up in the repository; this
 * layer only ever sees physical column names.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { TABLE_META } from "@/server/schema";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Row = Record<string, any>;

/** A supabase-js client bound to a non-default schema (generics relaxed). */
export type AnyClient = SupabaseClient<any, any, any, any, any>;

export type OrderBy = { col: string; ascending: boolean };

export interface Backend {
  all(tableKey: string, orderBy?: OrderBy): Promise<Row[]>;
  byId(tableKey: string, id: string): Promise<Row | null>;
  where(tableKey: string, col: string, val: string): Promise<Row[]>;
  whereIn(tableKey: string, col: string, vals: string[]): Promise<Row[]>;
  count(tableKey: string): Promise<number>;
  insert(tableKey: string, rows: Row[]): Promise<void>;
  updateById(tableKey: string, id: string, patch: Row): Promise<void>;
  deleteById(tableKey: string, id: string): Promise<void>;
  deleteAll(tableKey: string): Promise<void>;
  /**
   * Optional full-text search over a table's generated `search_vector` column
   * (websearch query). Present only where the DB supports it (Supabase); the
   * in-memory backend omits it so callers fall back to word-match.
   */
  textSearch?(tableKey: string, query: string): Promise<Row[]>;
}

function physical(tableKey: string): string {
  const meta = TABLE_META[tableKey];
  if (!meta) throw new Error(`Unknown table key: ${tableKey}`);
  return meta.table;
}

// ── Supabase (production / dev) ───────────────────────────────────────────────
export class SupabaseBackend implements Backend {
  constructor(private client: AnyClient) {}

  private t(tableKey: string) {
    return this.client.from(physical(tableKey));
  }

  async all(tableKey: string, orderBy?: OrderBy): Promise<Row[]> {
    let q = this.t(tableKey).select("*");
    if (orderBy) q = q.order(orderBy.col, { ascending: orderBy.ascending });
    const { data, error } = await q;
    if (error) throw new Error(`${tableKey}.all: ${error.message}`);
    return data ?? [];
  }

  async byId(tableKey: string, id: string): Promise<Row | null> {
    const { data, error } = await this.t(tableKey).select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(`${tableKey}.byId: ${error.message}`);
    return data ?? null;
  }

  async where(tableKey: string, col: string, val: string): Promise<Row[]> {
    const { data, error } = await this.t(tableKey).select("*").eq(col, val);
    if (error) throw new Error(`${tableKey}.where: ${error.message}`);
    return data ?? [];
  }

  async whereIn(tableKey: string, col: string, vals: string[]): Promise<Row[]> {
    if (!vals.length) return [];
    const { data, error } = await this.t(tableKey).select("*").in(col, vals);
    if (error) throw new Error(`${tableKey}.whereIn: ${error.message}`);
    return data ?? [];
  }

  async count(tableKey: string): Promise<number> {
    const { count, error } = await this.t(tableKey).select("*", { count: "exact", head: true });
    if (error) throw new Error(`${tableKey}.count: ${error.message}`);
    return count ?? 0;
  }

  async insert(tableKey: string, rows: Row[]): Promise<void> {
    if (!rows.length) return;
    const { error } = await this.t(tableKey).insert(rows);
    if (error) throw new Error(`${tableKey}.insert: ${error.message}`);
  }

  async updateById(tableKey: string, id: string, patch: Row): Promise<void> {
    const { error } = await this.t(tableKey).update(patch).eq("id", id);
    if (error) throw new Error(`${tableKey}.update: ${error.message}`);
  }

  async deleteById(tableKey: string, id: string): Promise<void> {
    const { error } = await this.t(tableKey).delete().eq("id", id);
    if (error) throw new Error(`${tableKey}.delete: ${error.message}`);
  }

  async deleteAll(tableKey: string): Promise<void> {
    // PostgREST requires a filter on delete; match every (non-empty) id.
    const { error } = await this.t(tableKey).delete().neq("id", "__none__");
    if (error) throw new Error(`${tableKey}.deleteAll: ${error.message}`);
  }

  async textSearch(tableKey: string, query: string): Promise<Row[]> {
    const { data, error } = await this.t(tableKey)
      .select("*")
      .textSearch("search_vector", query, { type: "websearch" })
      .limit(60);
    if (error) throw new Error(`${tableKey}.textSearch: ${error.message}`);
    return data ?? [];
  }
}

// ── In-memory (tests) ─────────────────────────────────────────────────────────
export class InMemoryBackend implements Backend {
  private store = new Map<string, Row[]>();

  private rows(tableKey: string): Row[] {
    physical(tableKey); // validate key
    let r = this.store.get(tableKey);
    if (!r) {
      r = [];
      this.store.set(tableKey, r);
    }
    return r;
  }

  clear(): void {
    this.store.clear();
  }

  async all(tableKey: string, orderBy?: OrderBy): Promise<Row[]> {
    const rows = this.rows(tableKey).map((r) => ({ ...r }));
    if (orderBy) {
      const { col, ascending } = orderBy;
      rows.sort((a, b) => {
        const av = a[col] ?? "";
        const bv = b[col] ?? "";
        if (av === bv) return 0;
        const cmp = av < bv ? -1 : 1;
        return ascending ? cmp : -cmp;
      });
    }
    return rows;
  }

  async byId(tableKey: string, id: string): Promise<Row | null> {
    const found = this.rows(tableKey).find((r) => r.id === id);
    return found ? { ...found } : null;
  }

  async where(tableKey: string, col: string, val: string): Promise<Row[]> {
    return this.rows(tableKey).filter((r) => r[col] === val).map((r) => ({ ...r }));
  }

  async whereIn(tableKey: string, col: string, vals: string[]): Promise<Row[]> {
    const set = new Set(vals);
    return this.rows(tableKey).filter((r) => set.has(r[col])).map((r) => ({ ...r }));
  }

  async count(tableKey: string): Promise<number> {
    return this.rows(tableKey).length;
  }

  async insert(tableKey: string, rows: Row[]): Promise<void> {
    const t = this.rows(tableKey);
    for (const r of rows) t.push({ ...r });
  }

  async updateById(tableKey: string, id: string, patch: Row): Promise<void> {
    const t = this.rows(tableKey);
    const i = t.findIndex((r) => r.id === id);
    if (i >= 0) t[i] = { ...t[i], ...patch };
  }

  async deleteById(tableKey: string, id: string): Promise<void> {
    const t = this.rows(tableKey);
    const i = t.findIndex((r) => r.id === id);
    if (i >= 0) t.splice(i, 1);
  }

  async deleteAll(tableKey: string): Promise<void> {
    this.store.set(tableKey, []);
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
