/**
 * Tiny key-value app settings (e.g. the default AI model). Non-secret config
 * lives here in `tcthh.app_settings`; secrets stay in env, never the DB.
 *
 * Uses the supabase client directly (key-value upsert), with an in-memory
 * fallback when there are no credentials (tests / pure-local dev).
 */
import { getClient } from "@/server/db";

const memory = new Map<string, string>();

function inMemoryMode(): boolean {
  return process.env.NODE_ENV === "test" || !process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export async function getSetting(key: string): Promise<string | null> {
  if (inMemoryMode()) return memory.get(key) ?? null;
  const { data, error } = await getClient()
    .from("app_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (error) throw new Error(`getSetting(${key}): ${error.message}`);
  return (data?.value as string | undefined) ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  if (inMemoryMode()) {
    memory.set(key, value);
    return;
  }
  const { error } = await getClient()
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(`setSetting(${key}): ${error.message}`);
}

export async function deleteSetting(key: string): Promise<void> {
  if (inMemoryMode()) {
    memory.delete(key);
    return;
  }
  const { error } = await getClient().from("app_settings").delete().eq("key", key);
  if (error) throw new Error(`deleteSetting(${key}): ${error.message}`);
}

export const SETTING_KEYS = {
  aiDefaultModel: "ai.defaultModel",
  aiOpenrouterKey: "ai.openrouterKey",
} as const;
