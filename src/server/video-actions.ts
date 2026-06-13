"use server";

import { revalidatePath } from "next/cache";
import { createRow, updateRow, deleteRow, listWhere, getById } from "@/server/repositories";
import { searchReferenceCandidates, kindFor, type RefCandidate } from "@/server/video-data";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Patch = Record<string, any>;

function revalidateVideo(id: string) {
  revalidatePath("/studio/videos");
  revalidatePath(`/studio/videos/${id}`);
  revalidatePath("/studio");
  revalidatePath("/studio/calendar");
  revalidatePath("/studio/pipeline");
}

/** Persist a partial field update from the card (inline edits, script save). */
export async function updateVideoFields(
  id: string,
  patch: Patch
): Promise<{ ok: boolean; error?: string }> {
  try {
    const clean: Patch = {};
    for (const [k, v] of Object.entries(patch)) {
      clean[k] = typeof v === "string" && v.trim() === "" ? null : v;
    }
    await updateRow("videos", id, clean);
    revalidateVideo(id);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Search the five attachable libraries; exclude what's already attached. */
export async function searchReferences(
  videoId: string,
  query: string
): Promise<RefCandidate[]> {
  const attached = await listWhere("videoReferences", "videoId", videoId);
  const exclude = new Set(attached.map((r) => `${r.refTable}:${r.refId}`));
  return searchReferenceCandidates(query, { exclude });
}

/** Attach an existing library item to the video. */
export async function attachReference(
  videoId: string,
  ref: { refTable: string; refId: string; citationLocator?: string; note?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    if (!kindFor(ref.refTable)) return { ok: false, error: `Unknown reference type: ${ref.refTable}` };
    const existing = await listWhere("videoReferences", "videoId", videoId);
    if (existing.some((r) => r.refTable === ref.refTable && r.refId === ref.refId)) {
      return { ok: true }; // already attached — idempotent
    }
    const sortOrder = existing.reduce((m, r) => Math.max(m, (r.sortOrder ?? 0) + 1), 0);
    await createRow("videoReferences", {
      videoId,
      refTable: ref.refTable,
      refId: ref.refId,
      citationLocator: ref.citationLocator?.trim() || null,
      note: ref.note?.trim() || null,
      sortOrder,
    });
    revalidateVideo(videoId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Detach a reference (deletes the join row, never the library item). */
export async function detachReference(
  videoId: string,
  refRowId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await deleteRow("videoReferences", refRowId);
    revalidateVideo(videoId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Update a reference's citation locator / note in place. */
export async function updateReference(
  videoId: string,
  refRowId: string,
  patch: { citationLocator?: string; note?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    await updateRow("videoReferences", refRowId, {
      citationLocator: patch.citationLocator?.trim() || null,
      note: patch.note?.trim() || null,
    });
    revalidateVideo(videoId);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/**
 * "Add external link": create a Source (sourceType Website) in the library, then
 * attach it — so ad-hoc links land in the library, not a separate mechanism.
 */
export async function addExternalLink(
  videoId: string,
  link: { url: string; title?: string; note?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    const url = link.url.trim();
    if (!url) return { ok: false, error: "A URL is required." };
    const source = await createRow("sources", {
      title: link.title?.trim() || url,
      sourceType: "Website",
      locationOrUrl: url,
      reviewed: "No",
      acquired: "Yes",
    });
    return attachReference(videoId, { refTable: "sources", refId: source.id, note: link.note });
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Quick-add a video from the calendar / unscheduled rail. */
export async function createVideo(
  data: { title: string; format?: string; stage?: string; recordDate?: string | null; publishDate?: string | null; topicId?: string | null }
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const title = data.title.trim();
    if (!title) return { ok: false, error: "A title is required." };
    const row = await createRow("videos", {
      title,
      format: data.format || "Short",
      stage: data.stage || "Idea",
      recordDate: data.recordDate || null,
      publishDate: data.publishDate || null,
      topicId: data.topicId || null,
    });
    revalidateVideo(row.id);
    return { ok: true, id: row.id };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

/** Quick stage advance used by Today/card (e.g. Ready to Record → Recorded). */
export async function setVideoStage(
  id: string,
  stage: string
): Promise<{ ok: boolean; error?: string }> {
  return updateVideoFields(id, { stage });
}

/** Reschedule a video's record or publish date (calendar drag, date pickers). */
export async function setVideoDate(
  id: string,
  field: "recordDate" | "publishDate",
  value: string | null
): Promise<{ ok: boolean; error?: string }> {
  try {
    await getById("videos", id); // surface a clear error if the id is bad
    return updateVideoFields(id, { [field]: value || null });
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
