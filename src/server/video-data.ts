/**
 * Server-side read helpers for the Studio video card: the reference-kind
 * registry (what can be attached to a video), resolution of stored
 * `video_references` rows into display-ready items, and the scoped reference
 * search that powers the picker.
 *
 * Plain server-only module (NOT "use server") — imported by Server Components
 * and by the mutating actions in ./video-actions.
 */
import type { ModuleKey } from "@/server/schema";
import { listAll, getById, listWhere } from "@/server/repositories";
import { truncate } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

/** The five attachable libraries. `refTable` is the stable stored key. */
export type RefKind = {
  refTable: string;
  module: ModuleKey;
  label: string;
  route: string;
  titleField: string;
  subtitleField?: string;
  searchFields: string[];
};

export const REF_KINDS: RefKind[] = [
  { refTable: "sources", module: "sources", label: "Source", route: "/sources", titleField: "title", subtitleField: "authorOrCollection", searchFields: ["title", "authorOrCollection", "sourceType", "scope"] },
  { refTable: "source_notes", module: "sourceNotes", label: "Note", route: "/notes", titleField: "summary", subtitleField: "citationLocator", searchFields: ["summary", "quoteOrExtract", "interpretationOrApplication", "tags"] },
  { refTable: "quran_index", module: "quranIndex", label: "Qur'an", route: "/quran", titleField: "surah", subtitleField: "ayahRange", searchFields: ["surah", "ayahRange", "useCase", "pillar"] },
  { refTable: "hadith_index", module: "hadithIndex", label: "Hadith", route: "/hadith", titleField: "reference", subtitleField: "collection", searchFields: ["collection", "reference", "summary", "pillar"] },
  { refTable: "claims", module: "claims", label: "Claim", route: "/claims", titleField: "claim", subtitleField: "claimType", searchFields: ["claim", "allowedPublicWording", "claimType"] },
];

const KIND_BY_TABLE = new Map(REF_KINDS.map((k) => [k.refTable, k]));
export const kindFor = (refTable: string): RefKind | undefined => KIND_BY_TABLE.get(refTable);

const titleOf = (kind: RefKind, row: Row) =>
  String(row[kind.titleField] ?? row.externalId ?? "Untitled");

/** A reference resolved for display on the card. */
export type ResolvedReference = {
  id: string; // the video_references row id
  refTable: string;
  refId: string;
  label: string;
  route: string;
  title: string;
  subtitle: string;
  href: string;
  citationLocator: string | null;
  note: string | null;
  sortOrder: number;
  missing: boolean; // the referenced row no longer exists
  /** Claims only: the read-only "do not say" wording, surfaced as a guardrail. */
  doNotSay?: string | null;
  scholarReviewStatus?: string | null;
};

/** Resolve a video's attached references, ordered, into display items. */
export async function resolveVideoReferences(videoId: string): Promise<ResolvedReference[]> {
  const rows = await listWhere("videoReferences", "videoId", videoId);
  rows.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const out: ResolvedReference[] = [];
  for (const r of rows) {
    const kind = kindFor(r.refTable);
    if (!kind) continue;
    const target = await getById(kind.module, r.refId);
    out.push({
      id: r.id,
      refTable: r.refTable,
      refId: r.refId,
      label: kind.label,
      route: kind.route,
      title: target ? titleOf(kind, target) : "(deleted)",
      subtitle: target && kind.subtitleField ? String(target[kind.subtitleField] ?? "") : "",
      href: `${kind.route}/${r.refId}`,
      citationLocator: r.citationLocator ?? null,
      note: r.note ?? null,
      sortOrder: r.sortOrder ?? 0,
      missing: !target,
      doNotSay: kind.refTable === "claims" ? (target?.doNotSay ?? null) : null,
      scholarReviewStatus: kind.refTable === "claims" ? (target?.scholarReviewStatus ?? null) : null,
    });
  }
  return out;
}

/**
 * Gather the *text* of a video's attached references, for the AI draft prompt.
 * Only stored material is included — nothing is fetched from outside. Claims
 * contribute their allowed wording AND their "do not say" as an explicit
 * constraint the model must respect.
 */
export async function gatherReferenceText(videoId: string): Promise<{ text: string; count: number }> {
  const refs = await resolveVideoReferences(videoId);
  if (!refs.length) return { text: "", count: 0 };
  const blocks: string[] = [];

  for (const r of refs) {
    if (r.missing) continue;
    const target = await getById(kindFor(r.refTable)!.module, r.refId);
    if (!target) continue;
    const lines: string[] = [`[${r.label}] ${r.title}`];
    if (r.citationLocator) lines.push(`Locator: ${r.citationLocator}`);

    switch (r.refTable) {
      case "sources":
        if (target.scope) lines.push(`Scope: ${target.scope}`);
        if (target.reliabilityUse) lines.push(`Use: ${target.reliabilityUse}`);
        if (target.locationOrUrl) lines.push(`At: ${target.locationOrUrl}`);
        break;
      case "source_notes":
        if (target.summary) lines.push(`Summary: ${target.summary}`);
        if (target.quoteOrExtract) lines.push(`Extract: ${target.quoteOrExtract}`);
        if (target.interpretationOrApplication) lines.push(`Application: ${target.interpretationOrApplication}`);
        break;
      case "quran_index":
        lines[0] = `[Qur'an anchor] ${target.surah ?? ""} ${target.ayahRange ?? ""}`.trim();
        if (target.useCase) lines.push(`Use case: ${target.useCase}`);
        if (target.arabicOrTranslationNote) lines.push(`Note: ${target.arabicOrTranslationNote}`);
        lines.push("(Do not quote or translate the ayah unless the exact wording is given above.)");
        break;
      case "hadith_index":
        lines[0] = `[Hadith anchor] ${target.collection ?? ""} ${target.reference ?? ""}`.trim();
        if (target.summary) lines.push(`Summary: ${target.summary}`);
        if (target.gradingOrStatus) lines.push(`Grading (as recorded): ${target.gradingOrStatus}`);
        lines.push("(Do not assign or imply any grading beyond what is recorded above.)");
        break;
      case "claims":
        if (target.allowedPublicWording) lines.push(`Allowed wording: ${target.allowedPublicWording}`);
        if (target.doNotSay) lines.push(`DO NOT SAY: ${target.doNotSay}`);
        break;
    }
    if (r.note) lines.push(`Why attached: ${r.note}`);
    blocks.push(lines.join("\n"));
  }

  return { text: blocks.join("\n\n---\n\n"), count: blocks.length };
}

export type ReadinessItem = { label: string; state: "pass" | "warn" | "fail" };
export type Readiness = { items: ReadinessItem[]; blocked: boolean; ready: boolean; refCount: number };

/**
 * Lightweight per-video readiness for the Today view (spec §5): script present,
 * ≥1 reference attached, no blocked claims on the topic, scholar review where
 * the topic/claims are sensitive (Medium+).
 */
export async function videoReadiness(video: Row): Promise<Readiness> {
  const refs = await listWhere("videoReferences", "videoId", video.id);
  const hasScript = !!String(video.script ?? "").trim();
  let blocked = false;
  let scholarWarn = false;

  if (video.topicId) {
    const [topic, claims] = await Promise.all([
      getById("topics", video.topicId),
      listWhere("claims", "topicId", video.topicId),
    ]);
    blocked = claims.some((c) => /block/i.test(String(c.scholarReviewStatus ?? "")));
    const sensitive =
      /medium|high|requires scholar/i.test(String(topic?.sensitivity ?? "")) ||
      claims.some((c) => /high|requires scholar/i.test(String(c.sensitivity ?? "")));
    const reviewed = /approved|reviewed with notes/i.test(String(video.scholarReview ?? ""));
    scholarWarn = sensitive && !reviewed;
  }

  const items: ReadinessItem[] = [
    { label: "Script written", state: hasScript ? "pass" : "warn" },
    { label: "References attached", state: refs.length ? "pass" : "warn" },
    { label: "No blocked claims", state: blocked ? "fail" : "pass" },
    { label: "Scholar review where needed", state: scholarWarn ? "warn" : "pass" },
  ];
  return { items, blocked, ready: hasScript && refs.length > 0 && !blocked && !scholarWarn, refCount: refs.length };
}

export type RefCandidate = {
  refTable: string;
  refId: string;
  label: string;
  title: string;
  subtitle: string;
  snippet: string;
};

/**
 * Scoped search across the five attachable libraries (word-match, mirroring
 * searchAll). Excludes ids already attached to the video.
 */
export async function searchReferenceCandidates(
  query: string,
  opts: { exclude?: Set<string>; limit?: number } = {}
): Promise<RefCandidate[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const exclude = opts.exclude ?? new Set<string>();
  const limit = opts.limit ?? 40;
  const hits: RefCandidate[] = [];

  await Promise.all(
    REF_KINDS.map(async (kind) => {
      const rows = await listAll(kind.module);
      for (const r of rows) {
        const key = `${kind.refTable}:${r.id}`;
        if (exclude.has(key)) continue;
        const hay = kind.searchFields.map((f) => r[f]).filter(Boolean).join("  ");
        if (!hay.toLowerCase().includes(q)) continue;
        const at = hay.toLowerCase().indexOf(q);
        const start = Math.max(0, at - 30);
        const snippet = (start > 0 ? "…" : "") + hay.slice(start, start + 110);
        hits.push({
          refTable: kind.refTable,
          refId: r.id,
          label: kind.label,
          title: titleOf(kind, r),
          subtitle: kind.subtitleField ? String(r[kind.subtitleField] ?? "") : "",
          snippet: truncate(snippet, 130),
        });
      }
    })
  );

  return hits
    .sort((a, b) => {
      const at = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bt = b.title.toLowerCase().includes(q) ? 0 : 1;
      return at - bt;
    })
    .slice(0, limit);
}
/* eslint-enable @typescript-eslint/no-explicit-any */
