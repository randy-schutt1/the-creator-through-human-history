/**
 * Database client — the ONE place the SQLite/libsql dialect is bound.
 *
 * Swapping to PostgreSQL later means changing this file (driver + drizzle import)
 * and the schema dialect import — not the repositories or UI (DL-001, DL-002, DL-006).
 *
 * Note: this module is server-only by usage (repositories, server actions, CLI
 * scripts). We intentionally do NOT import the `server-only` package so the same
 * code runs under plain `tsx` for migrations/seed/import.
 */
import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "@/server/schema";
import path from "node:path";

function resolveUrl(): string {
  const raw = process.env.DATABASE_URL ?? "./data/app.db";
  if (raw.startsWith("file:") || raw.includes("://")) return raw;
  // Relative path → absolute file: URL rooted at the project cwd.
  return "file:" + path.resolve(process.cwd(), raw);
}

type DB = LibSQLDatabase<typeof schema> & { $client: Client };

const globalForDb = globalThis as unknown as { __tcthhClient?: Client; __tcthhDb?: DB };

export function getClient(): Client {
  if (!globalForDb.__tcthhClient) {
    globalForDb.__tcthhClient = createClient({ url: resolveUrl() });
  }
  return globalForDb.__tcthhClient;
}

export function getDb(): DB {
  if (!globalForDb.__tcthhDb) {
    const db = drizzle(getClient(), { schema }) as DB;
    db.$client = getClient();
    globalForDb.__tcthhDb = db;
  }
  return globalForDb.__tcthhDb;
}

/** Clear the cached client/db (used by tests to rebind to a fresh database). */
export function resetDb(): void {
  try {
    globalForDb.__tcthhClient?.close();
  } catch {
    /* ignore */
  }
  globalForDb.__tcthhClient = undefined;
  globalForDb.__tcthhDb = undefined;
}

export const db = getDb();
export { schema };
export function newId(): string {
  return crypto.randomUUID();
}
export function nowIso(): string {
  return new Date().toISOString();
}
