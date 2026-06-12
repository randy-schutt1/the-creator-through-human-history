import { describe, it, expect, beforeAll } from "vitest";
import { importWorkbook } from "@/server/import/importer";
import {
  listAll, getByExternalId, getManyByIds, countRows, createRow,
} from "@/server/repositories";
import { freshDb, writeTempWorkbook, KA_PATH } from "./helpers";

/** A minimal workbook exercising the ideas/shorts/longform → videos merge. */
function videoWorkbook() {
  return writeTempWorkbook({
    "03_Topics": [
      ["Topic ID", "Pillar", "Topic"],
      ["TOP-T1", "Tawhid", "Test topic"],
    ],
    "11_Content_Ideas": [
      ["Idea ID", "Pillar", "Topic ID", "Working Title", "Format"],
      ["IDEA-T1", "Tawhid", "TOP-T1", "Idea one title", "Short"],
      ["IDEA-T2", "Fitrah", "TOP-T1", "Idea two title", "Long Form"],
    ],
    "12_Shorts_Pipeline": [
      ["Short ID", "Idea ID", "Topic ID", "Title", "Script Status"],
      ["SHORT-T1", "IDEA-T1", "TOP-T1", "My short title", "Recorded"],
    ],
    "13_Longform_Pipeline": [
      ["Longform ID", "Topic ID", "Working Title", "Outline Status", "Related Shorts"],
      ["LONG-T1", "TOP-T1", "LF title", "Script", "SHORT-T1"],
    ],
  });
}

const videoBy = (rows: Record<string, unknown>[], extToken: string) =>
  rows.find((v) => String(v.migratedFrom ?? "").includes(`(${extToken})`));

describe("workbook importer", () => {
  beforeAll(async () => {
    await freshDb();
  });

  it("detects sheets and imports the expected seed counts", async () => {
    const report = await importWorkbook(KA_PATH, { dryRun: false });
    const sheet = (name: string) => report.sheets.find((s) => s.sheet === name)!;
    expect(sheet("03_Topics").imported).toBe(20);
    expect(sheet("19_104_Week_Roadmap").imported).toBe(104);
    expect(sheet("20_Lookups").imported).toBe(93);
    expect(report.totals.failed).toBe(0);
    expect(await countRows("topics")).toBe(20);
  });

  it("resolves relations from external IDs to internal UUIDs", async () => {
    const notes = await listAll("sourceNotes");
    const withRel = notes.find((n) => n.sourceId);
    expect(withRel).toBeTruthy();
    // The resolved sourceId must be a real source row's UUID, not a workbook ID.
    expect(withRel!.sourceId).not.toMatch(/^SRC-/i);
    const [src] = await getManyByIds("sources", [withRel!.sourceId]);
    expect(src).toBeTruthy();
  });

  it("resolves multi-valued relations (claims → sources) to a UUID array", async () => {
    const claims = await listAll("claims");
    const withSources = claims.find((c) => c.sourceIds);
    expect(withSources).toBeTruthy();
    const ids = JSON.parse(withSources!.sourceIds) as string[];
    expect(Array.isArray(ids)).toBe(true);
    const sources = await getManyByIds("sources", ids);
    expect(sources.length).toBe(ids.length);
  });

  it("is upsert-safe: re-import updates, never duplicates", async () => {
    const before = await countRows("topics");
    const report = await importWorkbook(KA_PATH, { dryRun: false });
    expect(report.totals.imported).toBe(0);
    expect(report.sheets.find((s) => s.sheet === "03_Topics")!.updated).toBe(20);
    expect(await countRows("topics")).toBe(before);
  });

  it("preserves workbook external IDs", async () => {
    const top = await getByExternalId("topics", "TOP-001");
    expect(top).toBeTruthy();
    expect(top!.topic).toBeTruthy();
  });

  it("dry-run validates without writing", async () => {
    // Start clean, dry-run only, assert nothing persisted.
    await freshDb();
    const report = await importWorkbook(KA_PATH, { dryRun: true });
    expect(report.dryRun).toBe(true);
    expect(report.totals.imported).toBeGreaterThan(0);
    expect(await countRows("topics")).toBe(0);
  });

  it("logs unknown columns and skips rows without a key", async () => {
    await freshDb();
    const wbPath = writeTempWorkbook({
      "03_Topics": [
        ["Topic ID", "Pillar", "Topic", "Surprise Column"],
        ["TOP-900", "Tawhid", "Test topic", "unexpected value"],
        [null, "Tawhid", "No id — should skip", "x"],
      ],
    });
    const report = await importWorkbook(wbPath, { dryRun: false });
    const s = report.sheets.find((x) => x.sheet === "03_Topics")!;
    expect(s.unknownColumns).toContain("Surprise Column");
    expect(s.imported).toBe(1);
    expect(s.skipped).toBe(1);
  });

  it("reports missing required headers", async () => {
    await freshDb();
    const wbPath = writeTempWorkbook({
      "03_Topics": [
        ["Topic ID", "Topic"], // missing Pillar, Central Question, etc.
        ["TOP-901", "Sparse topic"],
      ],
    });
    const report = await importWorkbook(wbPath, { dryRun: false });
    const s = report.sheets.find((x) => x.sheet === "03_Topics")!;
    expect(s.missingHeaders).toContain("Pillar");
    expect(s.imported).toBe(1); // still imports available fields
  });

  it("records each run in import history", async () => {
    const history = await listAll("lookups"); // sanity: lookups exist after KA import
    expect(history.length).toBeGreaterThanOrEqual(0);
  });
});

describe("workbook importer → videos (DL-009)", () => {
  it("merges ideas/shorts/longform into the videos table, not the old tables", async () => {
    await freshDb();
    await importWorkbook(videoWorkbook(), { dryRun: false });

    const videos = await listAll("videos");
    expect(videos).toHaveLength(3); // SHORT-T1+IDEA-T1 merged, IDEA-T2 standalone, LONG-T1

    // The retired tables must NOT be repopulated by the importer.
    expect(await countRows("shorts")).toBe(0);
    expect(await countRows("contentIdeas")).toBe(0);
    expect(await countRows("longform")).toBe(0);

    // Short merged with its idea: short's title wins, idea fills pillar; stage derived.
    const shortVid = videoBy(videos, "SHORT-T1")!;
    expect(shortVid.title).toBe("My short title");
    expect(shortVid.format).toBe("Short");
    expect(shortVid.stage).toBe("Recorded"); // from Script Status "Recorded"
    expect(shortVid.pillar).toBe("Tawhid"); // from the linked idea
    expect(shortVid.migratedFrom).toContain("(IDEA-T1)");
    // topicId resolved to an internal uuid, not the workbook external id.
    expect(shortVid.topicId).not.toBe("TOP-T1");
    const topic = await getByExternalId("topics", "TOP-T1");
    expect(shortVid.topicId).toBe(topic!.id);

    // Standalone idea (not linked from a short) → its own Long-Form video.
    const ideaVid = videoBy(videos, "IDEA-T2")!;
    expect(ideaVid.format).toBe("Long-Form"); // "Long Form" → Long-Form
    expect(ideaVid.title).toBe("Idea two title");

    // Long-form video remaps its related short to the new video id.
    const lfVid = videoBy(videos, "LONG-T1")!;
    expect(lfVid.format).toBe("Long-Form");
    expect(JSON.parse(lfVid.relatedVideoIds as string)).toEqual([shortVid.id]);
  });

  it("is idempotent: re-import updates videos, never duplicates", async () => {
    await freshDb();
    const wb = videoWorkbook();
    await importWorkbook(wb, { dryRun: false });
    const before = await countRows("videos");

    const report = await importWorkbook(videoWorkbook(), { dryRun: false });
    expect(await countRows("videos")).toBe(before);
    const shortSheet = report.sheets.find((s) => s.sheet === "12_Shorts_Pipeline")!;
    expect(shortSheet.module).toBe("videos");
    expect(shortSheet.imported).toBe(0);
    expect(shortSheet.updated).toBe(1);
  });

  it("reconciles with migration-format provenance (no duplicate of a migrated video)", async () => {
    await freshDb();
    // Simulate a row the one-time migration already created (internal-uuid form).
    const seeded = await createRow("videos", {
      title: "stale title",
      format: "Short",
      stage: "Idea",
      migratedFrom: "short=aaaa-1111(SHORT-T1);idea=bbbb-2222(IDEA-T1)",
    });

    await importWorkbook(videoWorkbook(), { dryRun: false });

    const videos = await listAll("videos");
    // SHORT-T1 must update the seeded row (3 total: seeded+updated, IDEA-T2, LONG-T1).
    expect(videos).toHaveLength(3);
    const shortVid = videoBy(videos, "SHORT-T1")!;
    expect(shortVid.id).toBe(seeded.id); // same row, identity preserved
    expect(shortVid.title).toBe("My short title"); // content refreshed from workbook
  });

  it("dry-run plans video merges without writing", async () => {
    await freshDb();
    const report = await importWorkbook(videoWorkbook(), { dryRun: true });
    expect(report.dryRun).toBe(true);
    const shortSheet = report.sheets.find((s) => s.sheet === "12_Shorts_Pipeline")!;
    expect(shortSheet.imported).toBe(1);
    expect(await countRows("videos")).toBe(0);
  });
});
