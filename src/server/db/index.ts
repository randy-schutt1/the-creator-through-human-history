/**
 * Database access — the ONE place the storage backend is bound.
 *
 * - Production / dev: supabase-js against the Supabase `tcthh` schema, using the
 *   service-role key. This is server-only code (Server Components, Server Actions,
 *   route handlers, CLI scripts); the service-role key must never reach the browser.
 * - Tests: an in-memory backend (no DB, no network) with identical semantics.
 *
 * All app code goes through the repository layer, never this module directly,
 * so the backend choice stays isolated here.
 */
import { createClient } from "@supabase/supabase-js";
import { Backend, SupabaseBackend, InMemoryBackend, type AnyClient } from "@/server/db/backend";

const g = globalThis as unknown as {
  __tcthhBackend?: Backend;
  __tcthhClient?: AnyClient;
};

function isTest(): boolean {
  return process.env.NODE_ENV === "test" || process.env.TCTHH_BACKEND === "memory";
}

function supabaseUrl(): string | undefined {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
}

/** The supabase-js client (server-only). Throws if credentials are missing. */
export function getClient(): AnyClient {
  if (!g.__tcthhClient) {
    const url = supabaseUrl();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY " +
          "in your environment (.env.local locally, project env vars on Vercel)."
      );
    }
    g.__tcthhClient = createClient(url, key, {
      db: { schema: "tcthh" },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return g.__tcthhClient!;
}

/** The active storage backend (supabase in prod/dev, in-memory in tests). */
export function getBackend(): Backend {
  if (!g.__tcthhBackend) {
    g.__tcthhBackend = isTest() ? new InMemoryBackend() : new SupabaseBackend(getClient());
  }
  return g.__tcthhBackend;
}

/** Clear cached backend/client (used by tests to start from a clean store). */
export function resetDb(): void {
  if (g.__tcthhBackend instanceof InMemoryBackend) g.__tcthhBackend.clear();
  g.__tcthhBackend = undefined;
  g.__tcthhClient = undefined;
}

/** No-op kept for API compatibility with CLI scripts that close the DB. */
export async function closeDb(): Promise<void> {
  g.__tcthhBackend = undefined;
  g.__tcthhClient = undefined;
}

export function newId(): string {
  return crypto.randomUUID();
}
export function nowIso(): string {
  return new Date().toISOString();
}
