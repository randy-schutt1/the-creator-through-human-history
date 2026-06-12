/**
 * Shared content → `videos` mapping, used by BOTH the one-time migration
 * (`scripts/migrate-videos.ts`) and the workbook importer, so they produce
 * identical video rows. Pure functions — no DB access.
 *
 * Provenance & idempotency: a migrated/imported video records where it came
 * from in `migratedFrom`, with each source's **external id in parentheses** —
 * e.g. `short=<uuid>(V3-W001-S1);idea=<uuid>(V3I-W001-S1)` (migration) or
 * `short=(V3-W001-S1);idea=(V3I-W001-S1)` (importer). The parenthesised token is
 * the reconciliation key, so a re-import updates the existing video rather than
 * duplicating it — regardless of which writer created it.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

export const blank = (v: unknown) => v == null || String(v).trim() === "";
export const firstOf = (...vals: unknown[]) => vals.find((v) => !blank(v)) ?? null;
const lc = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** shorts.scriptStatus → Video Stage. */
export function shortStage(status: unknown, hasPublishDate: boolean): string {
  switch (lc(status)) {
    case "idea": return "Idea";
    case "researching": return "Researching";
    case "ready to script": return "Researching";
    case "scripted": return "Scripted";
    case "ready to record": return "Ready to Record";
    case "recorded": return "Recorded";
    case "editing": return "Editing";
    case "ready to publish": return hasPublishDate ? "Scheduled" : "Editing";
    case "published": return "Posted";
    case "repurpose": return "Posted";
    default: return "Idea";
  }
}

/** longform.outlineStatus → Video Stage. */
export function longformStage(status: unknown, hasPublishDate: boolean, hasUrl: boolean): string {
  switch (lc(status)) {
    case "seed":
    case "planned": return "Idea";
    case "researching":
    case "outline": return "Researching";
    case "script": return "Scripted";
    case "record": return "Ready to Record";
    case "edit":
    case "review": return "Editing";
    case "publish": return hasUrl ? "Posted" : hasPublishDate ? "Scheduled" : "Editing";
    case "repurpose": return "Posted";
    default: return "Idea";
  }
}

/** content_ideas.contentStatus (fallback researchStatus) → Video Stage. */
export function ideaStage(contentStatus: unknown, researchStatus: unknown): string {
  switch (lc(contentStatus)) {
    case "idea": return "Idea";
    case "researching": return "Researching";
    case "drafting": return "Scripted";
    case "recorded": return "Recorded";
    case "editing": return "Editing";
    case "scheduled": return "Scheduled";
    case "published": return "Posted";
    case "repurpose": return "Posted";
    case "archived": return "On Hold";
    default:
      return /research|progress|verification/i.test(lc(researchStatus)) ? "Researching" : "Idea";
  }
}

export const ideaFormat = (format: unknown) => (/long/i.test(lc(format)) ? "Long-Form" : "Short");

/** Merge non-empty note fragments into one block. */
export function mergeNotes(...parts: Array<[label: string, value: unknown]>): string | null {
  const out = parts
    .filter(([, v]) => !blank(v))
    .map(([label, v]) => (label ? `${label}: ${v}` : String(v)));
  return out.length ? out.join("\n\n") : null;
}

// ── Video content builders (no id/externalId/migratedFrom/timestamps) ──────────

/** A Short video from a short row, with its linked idea filling blanks. */
export function buildVideoFromShort(short: Row, idea?: Row | null): Row {
  return {
    title: firstOf(short.title, idea?.workingTitle),
    format: "Short",
    stage: shortStage(short.scriptStatus, !blank(short.publishDate)),
    topicId: firstOf(short.topicId, idea?.topicId),
    pillar: idea?.pillar ?? null,
    hook: idea?.hook ?? null,
    coreTakeaway: idea?.coreTakeaway ?? null,
    cta: idea?.callToAction ?? null,
    historicalSeedLevel: idea?.seedLevel ?? null,
    audienceLevel: idea?.audienceLevel ?? null,
    priority: idea?.priority ?? null,
    platform: short.platform ?? null,
    scholarReview: short.scholarReview ?? null,
    recordDate: short.recordDate ?? null,
    publishDate: short.publishDate ?? null,
    publishedUrl: short.publishedUrl ?? null,
    views: short.views ?? null,
    saves: short.saves ?? null,
    shares: short.shares ?? null,
    comments: short.comments ?? null,
    notes: mergeNotes(["", idea?.notes], ["", short.notes], ["Historical seed", idea?.historicalSeed]),
  };
}

/** A video from a standalone content idea (not linked from any short). */
export function buildVideoFromIdea(idea: Row): Row {
  return {
    title: idea.workingTitle ?? null,
    format: ideaFormat(idea.format),
    stage: ideaStage(idea.contentStatus, idea.researchStatus),
    topicId: idea.topicId ?? null,
    pillar: idea.pillar ?? null,
    hook: idea.hook ?? null,
    coreTakeaway: idea.coreTakeaway ?? null,
    cta: idea.callToAction ?? null,
    historicalSeedLevel: idea.seedLevel ?? null,
    audienceLevel: idea.audienceLevel ?? null,
    priority: idea.priority ?? null,
    notes: mergeNotes(["", idea.notes], ["Historical seed", idea.historicalSeed]),
  };
}

/** A Long-Form video from a longform row. `relatedVideoIds` is a pre-resolved JSON array string. */
export function buildVideoFromLongform(lf: Row, relatedVideoIds: string | null = null): Row {
  return {
    title: lf.workingTitle ?? null,
    format: "Long-Form",
    stage: longformStage(lf.outlineStatus, !blank(lf.publishDate), !blank(lf.publishedUrl)),
    topicId: lf.topicId ?? null,
    purpose: lf.purpose ?? null,
    targetLength: lf.targetLength ?? null,
    scholarReview: lf.scholarReview ?? null,
    publishDate: lf.publishDate ?? null,
    publishedUrl: lf.publishedUrl ?? null,
    relatedVideoIds,
    notes: mergeNotes(["", lf.notes], ["Primary sources", lf.primarySources]),
  };
}

// ── Provenance reconciliation ──────────────────────────────────────────────────

/** External-id tokens embedded as `(EXT)` in a video's migratedFrom. */
export function provenanceExtKeys(migratedFrom: unknown): string[] {
  const out: string[] = [];
  const re = /\(([^)]+)\)/g;
  let m: RegExpExecArray | null;
  const s = String(migratedFrom ?? "");
  while ((m = re.exec(s))) out.push(m[1]);
  return out;
}

/** Map every source external id → its existing video id, for upsert reconciliation. */
export function indexVideosBySourceExt(videos: Row[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const v of videos) for (const ext of provenanceExtKeys(v.migratedFrom)) map.set(ext, v.id as string);
  return map;
}

/** A `VID-####` external-id generator continuing past the existing maximum. */
export function vidSequencer(videos: Row[]): () => string {
  let max = 0;
  for (const v of videos) {
    const m = /^VID-(\d+)$/.exec(String(v.externalId ?? ""));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return () => `VID-${String(++max).padStart(4, "0")}`;
}

/** The importer's external-id-based provenance string (paren-extractable). */
export function importProvenance(parts: { short?: string | null; idea?: string | null; longform?: string | null }): string {
  const segs: string[] = [];
  if (parts.short) segs.push(`short=(${parts.short})`);
  if (parts.idea) segs.push(`idea=(${parts.idea})`);
  if (parts.longform) segs.push(`longform=(${parts.longform})`);
  return segs.join(";");
}
