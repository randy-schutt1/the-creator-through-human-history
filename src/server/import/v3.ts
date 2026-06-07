/**
 * Version 3 Master Architecture importer (DL-004).
 *
 * Enriches the 104-week roadmap and pre-populates Content Ideas + Shorts from the
 * 7-titles-per-week plan. Seeded items enter at the "Idea" stage with EMPTY
 * evidence fields — they are research concepts, never verified content.
 *
 * Idempotent: stable external IDs (WK-###, V3I-W###-S#, V3-W###-S#) → re-runs upsert.
 */
import * as XLSX from "xlsx";
import fs from "node:fs";
import { eq } from "drizzle-orm";
import { getDb, newId, nowIso } from "@/server/db";
import {
  roadmap, contentIdeas, shorts, topics, importHistory,
} from "@/server/schema";
import type { ImportReport } from "@/server/import/importer";

const SHEET = "Version 3 Master Plan";

function s(v: unknown): string | null {
  if (v == null) return null;
  const t = String(v).trim();
  return t === "" ? null : t;
}

export async function importV3Workbook(
  filePath: string,
  opts: { dryRun?: boolean } = {}
): Promise<ImportReport> {
  const dryRun = !!opts.dryRun;
  const db = getDb();
  const wb = XLSX.read(fs.readFileSync(filePath), { type: "buffer" });
  const fileName = filePath.split("/").pop() ?? filePath;
  const ws = wb.Sheets[SHEET];

  const report: ImportReport = {
    fileName,
    importedAt: nowIso(),
    dryRun,
    totals: { imported: 0, updated: 0, skipped: 0, failed: 0 },
    sheets: [],
    unrecognizedSheets: wb.SheetNames.filter((n) => n !== SHEET),
  };
  const sr = {
    sheet: SHEET, module: "roadmap" as const,
    imported: 0, updated: 0, skipped: 0, failed: 0,
    missingHeaders: [] as string[], unknownColumns: [] as string[],
    unresolvedRefs: [] as string[], notes: [] as string[],
  };
  if (!ws) {
    sr.notes.push("Version 3 sheet not found.");
    report.sheets.push(sr);
    return report;
  }

  const grid: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1, blankrows: false, defval: null, raw: false,
  });
  const headers = (grid[0] ?? []).map((c) => (c == null ? "" : String(c).trim()));
  const idx = (h: string) => headers.indexOf(h);
  const cWeek = idx("Week"), cPillar = idx("Pillar"), cTopic = idx("Weekly Topic"),
    cTitles = idx("7 Video Titles"), cQuran = idx("Quran Study"), cHadith = idx("Hadith Study"),
    cHist = idx("Historical Thread"), cComp = idx("Comparative Lens"),
    cLong = idx("Long Form Video"), cBook = idx("Future Book Chapter"), cCourse = idx("Course Module");

  // topic name → id (best-effort link).
  const topicRows = await db.select().from(topics);
  const topicByName = new Map<string, string>();
  for (const t of topicRows) if (t.topic) topicByName.set(t.topic.trim().toLowerCase(), t.id);

  // existing external ids for upsert detection.
  const exRoadmap = new Map<string, string>();
  for (const r of await db.select().from(roadmap)) if (r.externalId) exRoadmap.set(r.externalId, r.id);
  const exIdeas = new Map<string, string>();
  for (const r of await db.select().from(contentIdeas)) if (r.externalId) exIdeas.set(r.externalId, r.id);
  const exShorts = new Map<string, string>();
  for (const r of await db.select().from(shorts)) if (r.externalId) exShorts.set(r.externalId, r.id);

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const upsert = async (
    table: any, ex: Map<string, string>, externalId: string, record: Record<string, unknown>
  ) => {
    const existingId = ex.get(externalId);
    const id = existingId ?? newId();
    const full = { id, externalId, updatedAt: nowIso(), ...record };
    if (!existingId) (full as Record<string, unknown>).createdAt = nowIso();
    if (!dryRun) {
      if (existingId) await db.update(table).set(full as any).where(eq(table.id, id));
      else await db.insert(table).values(full as any);
    }
    ex.set(externalId, id);
    if (existingId) sr.updated++; else sr.imported++;
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  for (let i = 1; i < grid.length; i++) {
    const row = grid[i];
    if (!row || row.every((c) => c == null || String(c).trim() === "")) continue;
    const weekStr = s(row[cWeek]);
    if (!weekStr) { sr.skipped++; continue; }
    const week = Number(String(weekStr).replace(/[^0-9]/g, ""));
    if (!Number.isFinite(week) || week <= 0) { sr.skipped++; continue; }
    const w3 = String(week).padStart(3, "0");
    const pillar = s(row[cPillar]);
    const weeklyTopic = s(row[cTopic]);
    const titlesRaw = s(row[cTitles]) ?? "";
    const titles = titlesRaw.split(/\r?\n/).map((t) => t.trim()).filter(Boolean);
    const topicId = weeklyTopic ? topicByName.get(weeklyTopic.toLowerCase()) ?? null : null;
    if (weeklyTopic && !topicId) sr.unresolvedRefs.push(`topic:${weeklyTopic}`);

    try {
      // Enrich / create the roadmap week.
      await upsert(roadmap, exRoadmap, `WK-${w3}`, {
        week,
        primaryPillar: pillar,
        weeklyTopic,
        longformSeed: s(row[cLong]),
        historicalSeed: s(row[cHist]),
        comparativeLens: s(row[cComp]),
        futureBookChapter: s(row[cBook]),
        courseModule: s(row[cCourse]),
        videoTitles: titles.length ? JSON.stringify(titles) : null,
        shortsTarget: titles.length ? String(titles.length) : null,
        phase: week <= 52 ? "Year 1 — Foundations" : "Year 2 — Expansion",
      });

      // Seed one Content Idea + one Short per video title (Idea stage, empty evidence).
      for (let k = 0; k < titles.length; k++) {
        const title = titles[k];
        const ideaExt = `V3I-W${w3}-S${k + 1}`;
        await upsert(contentIdeas, exIdeas, ideaExt, {
          pillar,
          topicId,
          workingTitle: title,
          hook: null,
          coreTakeaway: null,
          historicalSeed: s(row[cHist]),
          seedLevel: "Light",
          format: "Short",
          audienceLevel: "Foundational",
          priority: "P2 - Medium",
          researchStatus: "Inbox",
          contentStatus: "Idea",
          callToAction: null,
          notes: `Seeded from Version 3 Master Plan (Week ${week}). Qur'an: ${s(row[cQuran]) ?? "—"}; Hadith: ${s(row[cHadith]) ?? "—"}.`,
        });
        const shortExt = `V3-W${w3}-S${k + 1}`;
        await upsert(shorts, exShorts, shortExt, {
          ideaId: exIdeas.get(ideaExt) ?? null,
          topicId,
          title,
          platform: null,
          scriptStatus: "Idea",
          researchStatus: "Inbox",
          scholarReview: "Not reviewed",
          notes: `Seeded from Version 3 Master Plan (Week ${week}, title ${k + 1}/${titles.length}).`,
        });
      }
    } catch (e) {
      sr.failed++;
      sr.notes.push(`Week ${week}: ${(e as Error).message}`);
    }
  }

  report.sheets.push(sr);
  report.totals = {
    imported: sr.imported, updated: sr.updated, skipped: sr.skipped, failed: sr.failed,
  };

  await db.insert(importHistory).values({
    id: newId(),
    fileName,
    importedAt: report.importedAt,
    dryRun: dryRun ? 1 : 0,
    importedCount: sr.imported,
    updatedCount: sr.updated,
    skippedCount: sr.skipped,
    errorCount: sr.failed,
    reportJson: JSON.stringify(report),
  });

  return report;
}
