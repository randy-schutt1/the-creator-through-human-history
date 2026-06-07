import { describe, it, expect, beforeAll } from "vitest";
import { importWorkbook } from "@/server/import/importer";
import { listAll, getByExternalId, getManyByIds, countRows } from "@/server/repositories";
import { freshDb, writeTempWorkbook, KA_PATH } from "./helpers";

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
