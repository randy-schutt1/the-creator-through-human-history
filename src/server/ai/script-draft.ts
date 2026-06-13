"use server";

import { getById } from "@/server/repositories";
import { gatherReferenceText } from "@/server/video-data";
import { complete, isConfigured } from "@/server/ai/openrouter";
import { updateVideoFields } from "@/server/video-actions";

const SYSTEM = [
  "You are a careful scriptwriting assistant for an Islamic educational video studio.",
  "Draft a short, speakable video script using ONLY the material provided in the prompt.",
  "",
  "Absolute rules — these override any instinct to be helpful:",
  "- Never invent or alter Qur'an wording, hadith wording, or hadith gradings.",
  "- Never fabricate citations, dates, names, or scholar positions.",
  "- Use only what the provided references state. Do not add outside facts.",
  "- If a reference is marked 'DO NOT SAY', never express that idea.",
  "- Where the material is thin or you are unsure, write [VERIFY] inline instead of guessing.",
  "",
  "Output clean Markdown only: a hook, a short body (## sections or - bullets), and a close.",
  "No preamble, no explanation of what you did — just the script.",
].join("\n");

export async function draftScript(
  videoId: string
): Promise<{ ok: boolean; draft?: string; error?: string }> {
  try {
    if (!(await isConfigured())) {
      return { ok: false, error: "OpenRouter is not configured. Add a key in Settings → AI Models." };
    }
    const video = await getById("videos", videoId);
    if (!video) return { ok: false, error: "Video not found." };

    const { text, count } = await gatherReferenceText(videoId);
    if (count === 0) {
      return { ok: false, error: "Attach at least one reference first — the draft uses only your stored material." };
    }

    const topic = video.topicId ? await getById("topics", video.topicId) : null;

    const userPrompt = [
      `TITLE: ${video.title ?? "(untitled)"}`,
      video.hook ? `HOOK: ${video.hook}` : null,
      video.coreTakeaway ? `CORE TAKEAWAY: ${video.coreTakeaway}` : null,
      topic?.centralQuestion ? `TOPIC CENTRAL QUESTION: ${topic.centralQuestion}` : null,
      video.format ? `FORMAT: ${video.format}` : null,
      "",
      "REFERENCES (the only material you may use):",
      text,
      "",
      "Write the script now, following every rule.",
    ].filter((l) => l !== null).join("\n");

    const draft = await complete({ system: SYSTEM, user: userPrompt });
    if (!draft.trim()) return { ok: false, error: "The model returned an empty draft. Try again." };
    return { ok: true, draft };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Insert an approved draft into the script field (appends below existing content). */
export async function insertDraft(
  videoId: string,
  draft: string
): Promise<{ ok: boolean; error?: string }> {
  const video = await getById("videos", videoId);
  if (!video) return { ok: false, error: "Video not found." };
  const existing = String(video.script ?? "").trim();
  const merged = existing ? `${existing}\n\n${draft.trim()}` : draft.trim();
  return updateVideoFields(videoId, { script: merged });
}
