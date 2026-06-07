/**
 * Database client — the ONE place the Postgres driver is bound.
 *
 * - Production / dev: postgres-js against Supabase (DATABASE_URL=postgres://…).
 * - Tests: PGlite (in-memory Postgres) so the suite stays offline and fast while
 *   exercising the exact same dialect (DL-008).
 *
 * All app code goes through the repository layer, never this module directly,
 * so the driver choice stays isolated here.
 */
import { createRequire } from "node:module";
import path from "node:path";
import postgres from "postgres";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import * as schema from "@/server/schema";

// PGlite is lazy-required so it never enters the hosted Postgres bundle.
const require = createRequire(import.meta.url);

type AnyDb = ReturnType<typeof drizzlePg<typeof schema>> & { _driver?: string };

const g = globalThis as unknown as {
  __tcthhDb?: AnyDb;
  __tcthhClient?: unknown;
  __tcthhDriver?: "postgres" | "pglite";
};

function isPostgresUrl(url: string | undefined): boolean {
  return !!url && /^postgres(ql)?:\/\//.test(url);
}

/**
 * Resolve the Postgres connection string. Prefers an explicit DATABASE_URL, then
 * falls back to the variables the native Supabase↔Vercel integration injects
 * (POSTGRES_URL = pooled/transaction; POSTGRES_PRISMA_URL also pooled). When none
 * is present we fall through to PGlite for local/test (DL-008).
 */
function resolvePostgresUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

function build(): { db: AnyDb; client: unknown; driver: "postgres" | "pglite" } {
  const url = resolvePostgresUrl();
  if (isPostgresUrl(url)) {
    // `prepare: false` is required for Supabase's transaction pooler (port 6543).
    // Supabase requires TLS; `require` uses SSL without strict CA verification,
    // which is correct for the pooler endpoint. (postgres-js only ever connects
    // to Supabase here — local dev/tests use PGlite.)
    const sslEnv = process.env.PGSSL; // allow override (e.g. "disable")
    const client = postgres(url as string, {
      prepare: false,
      ssl: sslEnv === "disable" ? false : "require",
      max: Number(process.env.PG_POOL_MAX ?? 5),
      idle_timeout: 20,
      connection: { application_name: "tcthh" },
    });
    return { db: drizzlePg(client, { schema }) as AnyDb, client, driver: "postgres" };
  }
  // PGlite is in-memory for tests and persistent on disk for local development.
  const { PGlite } = require("@electric-sql/pglite");
  const { drizzle: drizzlePglite } = require("drizzle-orm/pglite");
  const dataDir =
    process.env.NODE_ENV === "test"
      ? "memory://"
      : path.resolve(process.cwd(), process.env.PGLITE_DATA_DIR ?? "./data/pglite");
  const client = new PGlite(dataDir);
  return { db: drizzlePglite(client, { schema }) as unknown as AnyDb, client, driver: "pglite" };
}

export function getDb(): AnyDb {
  if (!g.__tcthhDb) {
    const { db, client, driver } = build();
    g.__tcthhDb = db;
    g.__tcthhClient = client;
    g.__tcthhDriver = driver;
  }
  return g.__tcthhDb;
}

export function getDriver(): "postgres" | "pglite" {
  getDb();
  return g.__tcthhDriver!;
}

/** Underlying client (postgres-js Sql or PGlite) — used by migrators. */
export function getRawClient(): unknown {
  getDb();
  return g.__tcthhClient;
}

/** Close the active driver so one-shot CLI commands can exit cleanly. */
export async function closeDb(): Promise<void> {
  const client = g.__tcthhClient as
    | { end?: () => Promise<void> | void; close?: () => Promise<void> | void }
    | undefined;
  if (client?.end) await client.end();
  else if (client?.close) await client.close();
  g.__tcthhDb = undefined;
  g.__tcthhClient = undefined;
  g.__tcthhDriver = undefined;
}

/** Clear the cached client/db (used by tests to rebind to a fresh database). */
export function resetDb(): void {
  try {
    const c = g.__tcthhClient as { end?: () => void; close?: () => void } | undefined;
    c?.end?.();
    c?.close?.();
  } catch {
    /* ignore */
  }
  g.__tcthhDb = undefined;
  g.__tcthhClient = undefined;
  g.__tcthhDriver = undefined;
}

export { schema };

export function newId(): string {
  return crypto.randomUUID();
}
export function nowIso(): string {
  return new Date().toISOString();
}
