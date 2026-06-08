"use server";

import { revalidatePath } from "next/cache";
import { chat, validateKey } from "@/server/ai/openrouter";
import { setSetting, deleteSetting, SETTING_KEYS } from "@/server/settings";

export async function saveApiKeyAction(
  key: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const trimmed = key.trim();
    if (!trimmed) return { ok: false, error: "Paste a key first." };
    const check = await validateKey(trimmed);
    if (!check.ok) return { ok: false, error: check.error ?? "Key rejected." };
    await setSetting(SETTING_KEYS.aiOpenrouterKey, trimmed);
    revalidatePath("/settings/ai");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function removeApiKeyAction(): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteSetting(SETTING_KEYS.aiOpenrouterKey);
    revalidatePath("/settings/ai");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function testChatAction(
  model: string,
  message: string
): Promise<{ ok: boolean; text?: string; error?: string }> {
  try {
    if (!model) return { ok: false, error: "Pick a model first." };
    if (!message.trim()) return { ok: false, error: "Enter a message." };
    const text = await chat(model, message.trim());
    return { ok: true, text };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function saveDefaultModelAction(
  model: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!model) return { ok: false, error: "No model selected." };
    await setSetting(SETTING_KEYS.aiDefaultModel, model);
    revalidatePath("/settings/ai");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
