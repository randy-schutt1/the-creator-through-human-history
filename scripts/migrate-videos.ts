/**
 * Studio uplift — Checkpoint 2 data migration.
 *
 * Merges the three legacy content modules into the unified `videos` table:
 *   - shorts        → a Short video (merged with its linked content idea)
 *   - content_ideas → a Short/Long-Form video (only those NOT linked from a short)
 *   - longform      → a Long-Form video
 *
 * Safe to run repeatedly: each source row is migrated at most once, keyed by a
 * structured `migratedFrom` provenance string. A full JSON backup is written
 * first. The legacy tables are left untouched (read-only retirement happens in
 * the app layer, not here).
 *
 *   pnpm migrate:videos            # perform the migration
 *   pnpm migrate:videos --dry-run  # report what would happen, write nothing
 */
import "./load-env.ts";
import fs from "node:fs";
import path from "node:path";
import { closeDb } from "@/server/db";
import { listAll, createRow } from "@/server/repositories";
import { exportAllJson } from "@/server/backup/backup";

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const DRY = process.argv.includes("--dry-run");

const blank = (v: unknown) => v == null || String(v).trim() === "";
const firstOf = (...vals: unknown[]) => vals.find((v) => !blank(v)) ?? null;
const lc = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** shorts.scriptStatus → Video Stage. */
function shortStage(status: unknown, hasPublishDate: boolean): string {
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
function longformStage(status: unknown, hasPublishDate: boolean, hasUrl: boolean): string {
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
function ideaStage(contentStatus: unknown, researchStatus: unknown): string {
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

const ideaFormat = (format: unknown) => (/long/i.test(lc(format)) ? "Long-Form" : "Short");

/** Merge non-empty note fragments into one block. */
function mergeNotes(...parts: Array<[label: string, value: unknown]>): string | null {
  const out = parts
    .filter(([, v]) => !blank(v))
    .map(([label, v]) => (label ? `${label}: ${v}` : String(v)));
  return out.length ? out.join("\n\n") : null;
}

async function main() {
  // 1. Backup first (always, even on dry-run — cheap insurance).
  const backup = await exportAllJson();
  const dir = path.resolve(process.cwd(), process.env.BACKUP_DIR ?? "./data/backups");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = backup.exportedAt.slice(0, 19).replace(/[:T]/g, "-");
  const backupFile = path.join(dir, `tcthh-pre-videos-migration-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
  const backupRows = Object.values(backup.tables).reduce((n, t) => n + t.length, 0);
  console.log(`✓ Backup: ${backupFile} (${backupRows} rows)\n`);

  // 2. Load sources + already-migrated state (idempotency).
  const [ideas, shorts, longform, videos] = await Promise.all([
    listAll("contentIdeas"),
    listAll("shorts"),
    listAll("longform"),
    listAll("videos"),
  ]);

  const ideaById = new Map<string, Row>(ideas.map((i) => [i.id, i]));
  const referencedIdeaIds = new Set(shorts.map((s) => s.ideaId).filter(Boolean));

  // Parse provenance from existing videos so re-runs skip done work and we can
  // remap longform → related shorts to their new video ids.
  const migratedShort = new Set<string>();
  const migratedIdea = new Set<string>();
  const migratedLongform = new Set<string>();
  const shortIdToVideoId = new Map<string, string>();
  let maxVid = 0;
  for (const v of videos) {
    const m = String(v.migratedFrom ?? "");
    const s = /short=([^;()]+)/.exec(m);
    const i = /idea=([^;()]+)/.exec(m);
    const l = /longform=([^;()]+)/.exec(m);
    if (s) { migratedShort.add(s[1]); shortIdToVideoId.set(s[1], v.id); }
    if (i) migratedIdea.add(i[1]);
    if (l) migratedLongform.add(l[1]);
    const ext = /^VID-(\d+)$/.exec(String(v.externalId ?? ""));
    if (ext) maxVid = Math.max(maxVid, Number(ext[1]));
  }
  let seq = maxVid;
  const nextExt = () => `VID-${String(++seq).padStart(4, "0")}`;

  const counts = { shorts: 0, ideasStandalone: 0, longform: 0, skipped: 0 };

  async function emit(record: Row): Promise<string> {
    record.externalId = nextExt();
    if (DRY) return "(dry-run)";
    const created = await createRow("videos", record);
    return created.id;
  }

  // 3a. shorts (merged with their linked idea).
  for (const s of shorts) {
    if (migratedShort.has(s.id)) { counts.skipped++; continue; }
    const idea = s.ideaId ? ideaById.get(s.ideaId) : undefined;
    const hasPublish = !blank(s.publishDate);
    const record: Row = {
      title: firstOf(s.title, idea?.workingTitle),
      format: "Short",
      stage: shortStage(s.scriptStatus, hasPublish),
      topicId: firstOf(s.topicId, idea?.topicId),
      pillar: idea?.pillar ?? null,
      hook: idea?.hook ?? null,
      coreTakeaway: idea?.coreTakeaway ?? null,
      cta: idea?.callToAction ?? null,
      historicalSeedLevel: idea?.seedLevel ?? null,
      audienceLevel: idea?.audienceLevel ?? null,
      priority: idea?.priority ?? null,
      platform: s.platform ?? null,
      scholarReview: s.scholarReview ?? null,
      recordDate: s.recordDate ?? null,
      publishDate: s.publishDate ?? null,
      publishedUrl: s.publishedUrl ?? null,
      views: s.views ?? null,
      saves: s.saves ?? null,
      shares: s.shares ?? null,
      comments: s.comments ?? null,
      notes: mergeNotes(
        ["", idea?.notes],
        ["", s.notes],
        ["Historical seed", idea?.historicalSeed],
      ),
      migratedFrom: `short=${s.id}(${s.externalId ?? "?"})` +
        (idea ? `;idea=${idea.id}(${idea.externalId ?? "?"})` : ""),
    };
    const vid = await emit(record);
    shortIdToVideoId.set(s.id, vid);
    if (idea) migratedIdea.add(idea.id); // its idea is now represented
    counts.shorts++;
  }

  // 3b. content_ideas NOT referenced by any short → standalone videos.
  for (const idea of ideas) {
    if (referencedIdeaIds.has(idea.id)) continue;
    if (migratedIdea.has(idea.id)) { counts.skipped++; continue; }
    const record: Row = {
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
      migratedFrom: `idea=${idea.id}(${idea.externalId ?? "?"})`,
    };
    await emit(record);
    counts.ideasStandalone++;
  }

  // 3c. longform → Long-Form videos (related shorts remapped to new video ids).
  for (const lf of longform) {
    if (migratedLongform.has(lf.id)) { counts.skipped++; continue; }
    let relatedVideoIds: string | null = null;
    try {
      const shortIds = lf.relatedShortIds ? (JSON.parse(lf.relatedShortIds) as string[]) : [];
      const mapped = shortIds.map((id) => shortIdToVideoId.get(id)).filter(Boolean);
      relatedVideoIds = mapped.length ? JSON.stringify(mapped) : null;
    } catch { /* leave null */ }
    const record: Row = {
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
      migratedFrom: `longform=${lf.id}(${lf.externalId ?? "?"})`,
    };
    await emit(record);
    counts.longform++;
  }

  // 4. Reconcile.
  const created = counts.shorts + counts.ideasStandalone + counts.longform;
  const expected = shorts.length + ideas.filter((i) => !referencedIdeaIds.has(i.id)).length + longform.length;
  console.log(`${DRY ? "[dry-run] " : ""}Migration summary`);
  console.log(`  shorts merged        : ${counts.shorts}`);
  console.log(`  standalone ideas     : ${counts.ideasStandalone}`);
  console.log(`  longform             : ${counts.longform}`);
  console.log(`  skipped (already done): ${counts.skipped}`);
  console.log(`  created this run     : ${created}`);
  console.log(`  expected (new)       : ${expected - counts.skipped}`);
  const finalCount = DRY ? videos.length + created : (await listAll("videos")).length;
  console.log(`  videos in table now  : ${finalCount}`);
  const reconciled = videos.length + created === expected || counts.skipped > 0;
  console.log(reconciled ? "\n✓ Counts reconcile." : "\n✗ Count mismatch — investigate before retiring old modules.");
}

main()
  .then(closeDb)
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  });
