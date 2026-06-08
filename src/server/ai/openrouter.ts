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
const BASE = "https://openrouter.ai/api/v1";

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

export function isConfigured(): boolean {
  return !!process.env.OPENROUTER_API_KEY;
}

export function maskedKey(): string | null {
  const k = process.env.OPENROUTER_API_KEY;
  if (!k) return null;
  return k.length > 12 ? `${k.slice(0, 7)}…${k.slice(-4)}` : "set";
}

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://the-creator-through-human-history.vercel.app",
    "X-Title": "The Creator Through Human History",
  };
}

/** Live model catalog, filtered to the supported providers and grouped by provider. */
export async function listModels(): Promise<{ groups: { slug: string; label: string; models: OrModel[] }[]; total: number }> {
  if (!isConfigured()) return { groups: [], total: 0 };
  const res = await fetch(`${BASE}/models`, { headers: headers(), cache: "no-store" });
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

/** Single-turn chat completion used by the test console. Returns assistant text. */
export async function chat(model: string, message: string): Promise<string> {
  if (!isConfigured()) throw new Error("OpenRouter is not configured.");
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: headers(),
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
