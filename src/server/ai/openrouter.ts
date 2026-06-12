/**
 * OpenRouter client (server-only).
 *
 * One key (OPENROUTER_API_KEY) unlocks models across every major provider. We
 * surface the catalog filtered to the providers the platform cares about and a
 * minimal chat call used by the Settings test console.
 *
 * Guardrails (see docs/FUTURE_ROADMAP.md): any model output is an assistive draft
 * for a human to verify — never a source of Qur'an text, hadith gradings, or
 * citations, and never auto-published.
 */
import { getSetting, SETTING_KEYS } from "@/server/settings";

const BASE = "https://openrouter.ai/api/v1";

/**
 * Resolve the API key: a key saved in-app (tcthh.app_settings) takes precedence,
 * falling back to the OPENROUTER_API_KEY env var if present.
 */
export async function getApiKey(): Promise<string | null> {
  const stored = await getSetting(SETTING_KEYS.aiOpenrouterKey);
  return stored || process.env.OPENROUTER_API_KEY || null;
}

/** OpenRouter id prefixes for the providers the user asked to reach. */
export const PROVIDERS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  "x-ai": "xAI (Grok)",
  google: "Google",
  deepseek: "DeepSeek",
  qwen: "Qwen",
  mistralai: "Mistral",
};

export type OrModel = {
  id: string;
  name: string;
  providerSlug: string;
  providerLabel: string;
  contextLength: number | null;
};

export async function isConfigured(): Promise<boolean> {
  return !!(await getApiKey());
}

/** Whether the active key came from the env var (vs the in-app field). */
export async function keySource(): Promise<"app" | "env" | null> {
  const stored = await getSetting(SETTING_KEYS.aiOpenrouterKey);
  if (stored) return "app";
  if (process.env.OPENROUTER_API_KEY) return "env";
  return null;
}

export async function maskedKey(): Promise<string | null> {
  const k = await getApiKey();
  if (!k) return null;
  return k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : "set";
}

function headers(key: string): Record<string, string> {
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://the-creator-through-human-history.vercel.app",
    "X-Title": "The Creator Through Human History",
  };
}

/** Live model catalog, filtered to the supported providers and grouped by provider. */
export async function listModels(): Promise<{ groups: { slug: string; label: string; models: OrModel[] }[]; total: number }> {
  const key = await getApiKey();
  if (!key) return { groups: [], total: 0 };
  const res = await fetch(`${BASE}/models`, { headers: headers(key), cache: "no-store" });
  if (!res.ok) throw new Error(`OpenRouter /models failed: ${res.status} ${res.statusText}`);
  const json = (await res.json()) as { data: Array<{ id: string; name?: string; context_length?: number }> };

  const byProvider = new Map<string, OrModel[]>();
  for (const m of json.data ?? []) {
    const slug = m.id.split("/")[0];
    if (!(slug in PROVIDERS)) continue;
    const model: OrModel = {
      id: m.id,
      name: m.name ?? m.id,
      providerSlug: slug,
      providerLabel: PROVIDERS[slug],
      contextLength: m.context_length ?? null,
    };
    (byProvider.get(slug) ?? byProvider.set(slug, []).get(slug)!).push(model);
  }

  const groups = Object.keys(PROVIDERS)
    .filter((slug) => byProvider.has(slug))
    .map((slug) => ({
      slug,
      label: PROVIDERS[slug],
      models: byProvider.get(slug)!.sort((a, b) => a.name.localeCompare(b.name)),
    }));
  const total = groups.reduce((n, g) => n + g.models.length, 0);
  return { groups, total };
}

/** Validate a candidate key by calling OpenRouter (does not persist it). */
export async function validateKey(candidate: string): Promise<{ ok: boolean; error?: string }> {
  if (!candidate.trim()) return { ok: false, error: "Empty key." };
  try {
    const res = await fetch(`${BASE}/key`, { headers: headers(candidate.trim()), cache: "no-store" });
    if (res.ok) return { ok: true };
    if (res.status === 401) return { ok: false, error: "Key rejected by OpenRouter (401)." };
    return { ok: false, error: `OpenRouter returned ${res.status}.` };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/**
 * System + user completion. Resolves the model from the in-app default when not
 * given. Used by the AI script-drafting action.
 */
export async function complete(opts: {
  system: string;
  user: string;
  model?: string;
  temperature?: number;
}): Promise<string> {
  const key = await getApiKey();
  if (!key) throw new Error("OpenRouter is not configured. Add a key in Settings → AI Models.");
  const model =
    opts.model || (await getSetting(SETTING_KEYS.aiDefaultModel)) || "anthropic/claude-3.5-sonnet";
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: headers(key),
    body: JSON.stringify({
      model,
      temperature: opts.temperature ?? 0.4,
      messages: [
        { role: "system", content: opts.system },
        { role: "user", content: opts.user },
      ],
    }),
  });
  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };
  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? `OpenRouter completion failed: ${res.status}`);
  }
  return json.choices?.[0]?.message?.content?.trim() ?? "";
}

/** Single-turn chat completion used by the test console. Returns assistant text. */
export async function chat(model: string, message: string): Promise<string> {
  const key = await getApiKey();
  if (!key) throw new Error("OpenRouter is not configured.");
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: headers(key),
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: message }],
    }),
  });
  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };
  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? `OpenRouter chat failed: ${res.status}`);
  }
  return json.choices?.[0]?.message?.content?.trim() ?? "(empty response)";
}
